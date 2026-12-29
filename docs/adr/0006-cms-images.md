# 0006: CMS images through Vercel Image Optimization

Accepted, 28 December 2026 (PR #61).

## Context

Lighthouse mobile on `/home`: performance 73, LCP 23.9 s, 21.9 MB. The `strapi` provider of `@nuxt/image` only prefixes the URL, so every `srcset` entry was the 2–4 MB S3 original.

## Decision

- `app/components/StrapiImage.vue` passes `url`, `width`, `height` and alt text to `NuxtImg` with the default provider: `/_vercel/image` on Vercel, prerendered `/_ipx/` locally and in e2e.
- Not the `strapi` provider, and not Strapi's own `formats` for `srcset`. Only `og:image` uses `formats.large ?? formats.medium ?? url`.
- `image.domains` lists the S3 bucket and the CMS host; `image.vercel.minimumCacheTTL` is 31 days.
- `sizes` uses only the `bp:size` form (`xs:100vw md:768px`); `@nuxt/image` collapses media-query strings.
- The banner illustration loads first (`eager`, `fetchpriority="high"`); links prefetch on interaction, not on visibility.

## Consequences

- Image transformations count against the Vercel plan. Widths round up to `image.screens`.
- CMS images must stay on the hosts in `image.domains` (and in the CSP, 0002).
- Animated GIFs pass through unoptimised.
