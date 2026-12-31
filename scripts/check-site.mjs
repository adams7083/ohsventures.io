#!/usr/bin/env node
// Pre-publish check for the site. No dependencies: `node scripts/check-site.mjs [folder]`
// Exits 1 on any problem, so a pull request shows a red X before the change goes live.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, extname, dirname, resolve } from 'node:path';

const root = resolve(process.argv[2] || '.');
const SKIP = new Set(['.git', '.github', '.claude', 'node_modules', 'scripts']);
const MAX_IMAGE_KB = 500;
// Documents that are meant to be public. Everything else of these types is refused.
const PUBLIC_DOCS = new Set([]);
const PRIVATE_TYPES = /\.(pdf|docx?|xlsx?|csv|pptx?|eml|msg|zip|env|pem|key)$/i;
// Private word list, one per comma. Kept in a repository secret because this repository is public.
const blocked = (process.env.BLOCKED_TERMS || '').split(',').map((s) => s.trim()).filter(Boolean);

const problems = [];
const add = (file, msg) => problems.push(`${relative(root, file)}: ${msg}`);

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    e.isDirectory() ? walk(p) : files.push(p);
  }
})(root);

const pages = files.filter((f) => extname(f) === '.html');
if (!pages.length) add(root, 'no HTML pages found');

const html = new Map(pages.map((f) => [f, readFileSync(f, 'utf8')]));
const idsOf = (t) => new Set([...t.matchAll(/\s(?:id|name)="([^"]+)"/g)].map((m) => m[1]));

// Finds the file a link points to, the way GitHub Pages does (/about works for about.html).
function target(from, path) {
  const base = path.startsWith('/') ? join(root, path) : resolve(dirname(from), path);
  return [base, `${base}.html`, join(base, 'index.html')].find((p) => existsSync(p) && statSync(p).isFile());
}

for (const f of files) {
  const rel = relative(root, f);
  if (PRIVATE_TYPES.test(f) && !PUBLIC_DOCS.has(rel)) add(f, 'document in a public repository. Remove it, or list it in PUBLIC_DOCS if visitors should have it');
  if (/\.(png|jpe?g|webp|avif|gif)$/i.test(f) && statSync(f).size > MAX_IMAGE_KB * 1024) add(f, `image is ${Math.round(statSync(f).size / 1024)} KB (limit ${MAX_IMAGE_KB})`);
}

for (const [f, raw] of html) {
  const live = raw.replace(/<!--[\s\S]*?-->/g, '');
  const markup = live.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  const text = markup.replace(/<[^>]+>/g, ' ');

  for (const m of new Set(text.match(/\[[A-Z][^\]]{2,}\]|\blorem ipsum\b|\bplaceholder\b|\bTODO\b/gi) || [])) add(f, `placeholder text "${m.slice(0, 50)}"`);
  if (/not legal advice|general-purpose template/i.test(text)) add(f, 'template disclaimer is still showing');
  for (const m of new Set(text.match(/\$\s?\d[\d,.]*/g) || [])) add(f, `price or dollar amount "${m}"`);
  for (const t of blocked) if (raw.toLowerCase().includes(t.toLowerCase())) add(f, 'contains a term from the private blocked list');
  const year = text.match(/(?:©|&copy;)\s*(\d{4})/)?.[1];
  if (year && +year < new Date().getFullYear()) add(f, `copyright year is ${year}`);

  if (!/<html[^>]*\slang=/i.test(markup)) add(f, 'missing page language');
  if (!/<title>[^<]+<\/title>/i.test(markup)) add(f, 'missing page title');
  if (!/<meta[^>]+name="description"/i.test(markup) && !/<meta[^>]+noindex/i.test(markup)) add(f, 'missing meta description');
  const h1 = (markup.match(/<h1[\s>]/gi) || []).length;
  if (h1 !== 1) add(f, `has ${h1} main headings, should have 1`);
  for (const [img] of markup.matchAll(/<img\b[^>]*>/gi)) if (!/\salt=/i.test(img)) add(f, `image without alt text: ${img.slice(0, 60)}`);

  for (const [, url] of markup.matchAll(/\s(?:href|src)="([^"]*)"/gi)) {
    if (/^(https?:|mailto:|tel:|data:|\/\/)/i.test(url)) continue;
    const [path, hash] = url.replace(/\?[^#]*/, '').split('#');
    const hit = path ? target(f, decodeURIComponent(path)) : f;
    if (!hit) add(f, `broken link "${url}"`);
    else if (hash && html.has(hit) && !idsOf(html.get(hit)).has(hash)) add(f, `link to a missing section "${url}"`);
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s) to fix:\n` + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log(`${pages.length} pages checked, no problems.`);
