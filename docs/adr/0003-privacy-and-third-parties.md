# 0003: Vercel Analytics only; reCAPTCHA only on Kontakt

Accepted, December 2026 (PRs #45, #46).

## Context

Google Analytics loaded before consent and sent page views to a placeholder ID. A 358 KB reCAPTCHA script loaded on every page.

## Decision

- Analytics: Vercel Web Analytics (`app/plugins/analytics.client.ts`) and Speed Insights (`app/layouts/default.vue`), both cookie-free. No cookie banner.
- reCAPTCHA v3 loads only when the contact form mounts (`app/composables/useRecaptcha.ts`). The site key is in `runtimeConfig.public`. The badge is hidden, and the form shows Google's required notice.
- `test/e2e/tracking.spec.ts` checks that no page requests Google Analytics, and that only Kontakt loads reCAPTCHA.

## Consequences

- The Datenschutz page in Strapi must name exactly these services.
- reCAPTCHA protects nothing unless the Strapi contact endpoint verifies the token and score server-side (see `../strapi-backend.md`).
- Adding any tracking or embed means updating this record, the CSP (0002) and the Datenschutz page.
