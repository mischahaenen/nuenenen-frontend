# 0001: Fully static site on Vercel

Accepted, December 2026 (PRs #51, #52).

## Context

The site was server-rendered on Vercel and queried Strapi on every request. Cold starts returned 504s, and unknown URLs returned an empty page with status 200. A CMS outage took the site down, and a webhook route in `server/` was the only server code.

## Decision

- `npm run generate` (`vercel.json`) prerenders every page. Vercel serves only static files; there is no `server/` and no runtime CMS request except the contact form POST.
- `modules/cms-routes.ts` reads every `pages.url`, `steps.Slug` and `blogs.slug` from Strapi. Crawling from `/home` runs as well, as a check for broken links (`nitro.prerender.failOnError`).
- Payloads are extracted (`_payload.json`), so client navigation reads prebuilt data. Shared data (navigation, footer, recipients by name) is part of the build.
- `modules/not-found-page.ts` prerenders a real `404.html` through `[...slug].vue`. No `200.html` SPA shell is written.
- `/` redirects to `/home` through a route rule.
- Publishing: the Strapi webhook calls the Vercel deploy hook (a secret URL).

## Consequences

- A CMS error or a broken internal link fails the build, and the previous deployment stays online. Vercel's failed-deployment notification is the alarm.
- Content changes appear only after a build (a few minutes).
- Anything that needs request-time logic (auth, per-user content) would need a new decision.
- Rollback: promote the previous deployment in Vercel.
