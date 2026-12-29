# 0002: Content Security Policy generated at build time

Accepted, December 2026 (PRs #53, #54).

## Context

A static site has no server to add per-request nonces, and no endpoint to receive CSP reports.

## Decision

- `nuxt-security` (devDependency, it runs only at build time) hashes every inline script while prerendering. The CSP is in a `<meta>` of each page, including `404.html`, and in the `vercel-static` headers.
- Allowed hosts (`nuxt.config.ts`, `security.headers.contentSecurityPolicy`): `'self'`; the S3 image bucket (`img-src`); the CMS origin from `STRAPI_URL` (`connect-src`); `https://pfadiheime.ch` (`frame-src`); Google reCAPTCHA as Google documents it.
- `style-src 'unsafe-inline'`. `script-src-attr 'unsafe-hashes'` plus the hash of the `onerror` that `@nuxt/image` puts on every `<img>`.
- Enforced from the start, without a report-only phase. Every e2e test fails on any `securitypolicyviolation` (`test/e2e/fixtures.ts`).
- The CSP is off in `nuxt dev` (`$development`), because hashes exist only after prerendering. The other headers stay on.
- `corsHandler: false`; `Permissions-Policy` is also set in `routeRules['/**']`, so unknown URLs get it.

## Consequences

- A new third party (script, iframe, image host, API) needs a CSP change and a passing e2e run.
- If editors move the reservation calendar off `pfadiheime.ch` or images off the S3 bucket, those embeds are blocked until `nuxt.config.ts` changes.
- An inline event handler added later needs its own `script-src-attr` hash; inline `<script>` is hashed automatically.
- `nuxt-security` upgrades must be checked against SSG hashing and the `vercel-static` export (`errors.spec.ts`, `security.spec.ts`).
