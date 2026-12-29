# Architecture decision records

Each record states one decision that still holds, why it was made, and what it costs. A record that no longer holds is not edited away: mark it `Superseded by NNNN` and write a new one.

| #                                         | Decision                                             | Status   |
| ----------------------------------------- | ---------------------------------------------------- | -------- |
| [0001](0001-static-site-on-vercel.md)     | Fully static site on Vercel                          | Accepted |
| [0002](0002-csp-at-build-time.md)         | Content Security Policy generated at build time      | Accepted |
| [0003](0003-privacy-and-third-parties.md) | Vercel Analytics only; reCAPTCHA only on Kontakt     | Accepted |
| [0004](0004-one-strapi-client.md)         | One Strapi client, and the build fails on CMS errors | Accepted |
| [0005](0005-checked-cms-types.md)         | One checked types file and a typed zone map          | Accepted |
| [0006](0006-cms-images.md)                | CMS images through Vercel Image Optimization         | Accepted |
| [0007](0007-test-strategy.md)             | Fixture CMS, e2e against the static build            | Accepted |
| [0008](0008-plain-css.md)                 | Plain CSS with `light-dark()` colours                | Accepted |
| [0009](0009-toolchain-and-conventions.md) | Toolchain and code conventions                       | Accepted |

What the frontend expects from the CMS is in [`../strapi-backend.md`](../strapi-backend.md).
