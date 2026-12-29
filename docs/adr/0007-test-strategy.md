# 0007: Fixture CMS, e2e against the static build

Accepted, December 2026 (PRs #42, #56, #62).

## Context

Unit tests mostly tested their own mocks, and e2e needed the live CMS and skipped itself without posts.

## Decision

- `test/fixtures/strapi.mjs` is a small Strapi stand-in (`fields`, pagination, `populate[…][on]`, `FIXTURE_FAIL`) with content in `content.mjs`. CI needs no `STRAPI_URL`.
- Playwright (`test/e2e`) runs against the generated site, served by `test/fixtures/static-site.mjs` (`npm run preview`). It covers every page type, menu, blog filter, gallery, contact form, colour mode with and without JavaScript, the CSP, and that built pages make no CMS request.
- Vitest has two projects (`vitest.config.ts`): `unit` (`test/unit`, Node) for pure logic and `nuxt` (`test/nuxt`, real Nuxt via `@nuxt/test-utils`) for components. No global mocks.
- Known bugs are tests marked with the PR that fixes them: `test.fails('PR 20: …')` in Vitest, `test.fixme('PR n: …')` in Playwright. The fixing PR turns them into normal tests.
- A new test must fail on the old code before it counts.

## Consequences

- A CMS shape change needs the fixture to change too, otherwise tests pass on outdated data.
- E2E runs Chromium only. WebKit against the local preview fails on the CSP's `upgrade-insecure-requests`.
