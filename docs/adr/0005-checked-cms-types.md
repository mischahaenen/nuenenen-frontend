# 0005: One checked types file and a typed zone map

Accepted, December 2026 (PRs #59, #60).

## Context

Nine `types/*.d.ts` files were never checked (`skipLibCheck`), and the page loader passed zones to components with `as any`.

## Decision

- All CMS types live in `app/types/strapi.ts` as normal exports. Nuxt auto-imports them, so no file imports them by path.
- Each zone type has a literal `__component` (`'pages.section'` … `'pages.quartalsprogramm'`), so `PageZoneItem` is a discriminated union.
- `app/pages/[...slug].vue` maps `Record<PageZoneItem['__component'], Component>` and the matching fragment map. No casts.
- Query results are typed per call (`Step & { logo: Image }`), not as an always-full shape.

## Consequences

- Adding a zone type means a type in `strapi.ts`, a component and both map entries. Typecheck fails (TS2741) until all exist.
- `npm run typecheck` (`vue-tsc -b`) checks `app/`, `modules/` and `test/`.
