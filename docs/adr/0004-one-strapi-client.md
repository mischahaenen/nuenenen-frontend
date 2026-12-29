# 0004: One Strapi client, and the build fails on CMS errors

Accepted, December 2026 (PRs #58, #63).

## Context

Seven API files with `qs`, a cache that was rebuilt on every call, English error messages shown to visitors, and only some calls failing the build when the CMS was down. That could publish a site without a menu.

## Decision

- `app/composables/useStrapi.ts` is the only CMS client. `strapiFetch` wraps `$fetch` (`${strapiUrl}/api`, 2 retries, 7 s timeout); `useStrapi(endpoint, query, transform?)` wraps `useAsyncData` and throws a fatal `503 CMS unavailable: <endpoint>` on any error.
- Queries are plain objects in Strapi bracket notation, without `qs`.
- The page query populates zones with fragments (`populate[pageZone][on][<component>]…`, `app/pages/[...slug].vue`), so leader images and Stufe logos come with the page.
- CI has two "Build must fail" steps: no CMS at all, and one failing endpoint inside a zone (`FIXTURE_FAIL=contact-distribution-lists`).

## Consequences

- With `on` fragments, Strapi **drops every zone type that is not named**. A new zone type needs an entry in the fragment map; typecheck enforces it (0005).
- The `useAsyncData` key is `endpoint:JSON(query)`. Two calls with the same query but different transforms would share one result, so keep transforms on unique queries.
- `STRAPI_URL` is the bare origin, without `/api`.
