# OHS Ventures website

This repository is public, and so is everything committed to it, on every branch. Never commit client
files, statements, contracts, drafts of private strategy or credentials.

- `main` is the live site at ohsventures.io. Work on a branch and open a pull request.
- Run `node scripts/check-site.mjs` before pushing. Fix the page, not the check.
- Shared styling lives in `styles.css`. Do not add inline styles.
- The header and footer are repeated in every page, so change them in all of them.
- Write plainly and specifically. No prices, no invented clients, numbers or testimonials.
- If a change adds a form, embed, font host or analytics, update the privacy and cookie pages with it.
- Keep `CNAME`. Deleting it disconnects the domain.
