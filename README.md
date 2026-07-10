# OHS Ventures — Website

Static site, no build step required. Every page is plain HTML + one shared stylesheet.

## File structure

```
index.html       Homepage
approach.html     Services/programs (Growth Audit + 4 core disciplines)
courses.html      Course Library (in development — waitlist only)
about.html        Founder bio
contact.html      Contact (mailto-based, no backend)
privacy.html       Privacy Policy (template — needs legal review before relying on it)
terms.html         Terms of Service (template — needs legal review before relying on it)
styles.css        Shared design system — colors, fonts, layout for every page
favicon.svg       Browser tab icon
CNAME             Tells GitHub Pages which custom domain to serve this site on
docs/             Course Library source content (workbooks, not yet linked from the live site)
```

## Known placeholders — replace before/soon after launch

| Placeholder | Found in | Replace with |
|---|---|---|
| `[Your Name]` | index.html, about.html | Your real name |
| Photo placeholder box | index.html, about.html | An actual `<img src="...">` tag once you have a headshot |
| `hello@ohsventures.com` | contact.html, courses.html | Your real email address |
| `[DATE]`, `[CONTACT EMAIL]` | privacy.html, terms.html | Real date and email |
| Commented Calendly block | contact.html | Uncomment and add your real scheduling link when ready |
| "15+ years" stat | index.html | Confirm this is your true combined total |

## How to edit

Every file is plain HTML/CSS — open in any text editor, or use GitHub's built-in editor (click the pencil icon on any file in the GitHub web UI). No build step, no dependencies, no command line required for basic edits.

To change site-wide colors, fonts, or spacing: edit `styles.css` only — every page pulls from it.

## Deploying updates

**If using GitHub Pages (recommended):** any change pushed to the main branch goes live automatically within a minute or two. No separate "deploy" step.

**If still on GoDaddy hosting:** re-upload changed files via cPanel File Manager, replacing the old versions.

## Custom domain (GitHub Pages)

The `CNAME` file in this repo tells GitHub Pages which domain to serve. Open it and replace `yourdomain.com` with your real domain before enabling Pages. Then, at your DNS provider (GoDaddy), add:

- Four A records (host `@`) → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- One CNAME record (host `www`) → `yourusername.github.io`
