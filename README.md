# Pfadi Nünenen frontend

The website of Pfadi Nünenen, built with Nuxt 4. Content comes from Strapi, and the site is hosted on Vercel.

## Requirements

- Node 26 (see `.nvmrc`)
- npm 11

## Setup

```bash
npm install
```

Create a `.env` file with these variables:

- `STRAPI_URL`: Strapi API, for example `http://localhost:1337/api`
- `RECAPTCHA_SITE_KEY`: reCAPTCHA key for the contact form

## Scripts

| Script              | What it does                                               |
| ------------------- | ---------------------------------------------------------- |
| `npm run dev`       | Development server on `http://localhost:3000`              |
| `npm run generate`  | Static build; every page is prerendered from Strapi        |
| `npm run preview`   | Serves the static build on `http://localhost:3000`         |
| `npm run lint`      | ESLint and Prettier                                        |
| `npm run lint:fix`  | Fixes what ESLint and Prettier can fix                     |
| `npm run typecheck` | Type check with `vue-tsc`                                  |
| `npm test`          | Unit tests with Vitest                                     |
| `npm run test:e2e`  | Playwright tests against a build that uses the fixture CMS |

`npm run test:e2e` starts the fixture CMS in `test/fixtures` by itself and needs no `STRAPI_URL`. Install the browser once with `npx playwright install chromium`.

## Publishing

The site is static: Vercel serves only the files that `npm run generate` writes, and there is no server code. When content changes, the Strapi webhook calls the Vercel deploy hook, which starts a new build. If Strapi is unreachable or a link is broken, the build fails and the previous deployment stays online.
