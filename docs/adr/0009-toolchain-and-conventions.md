# 0009: Toolchain and code conventions

Accepted, December 2026 (PRs #54, #55, #56).

## Decision

- **Runtime:** Node 26 everywhere (`.nvmrc`, CI, `engines`, Vercel's default). `devEngines.runtime` stops npm under any other Node (`nvm use 26`).
- **npm:** 11.21.3 in CI; `devEngines.packageManager` only warns, so Vercel's own npm still installs. No dependency install scripts are needed.
- **Nuxt 4** with app code in `app/`, build-time modules in `modules/`.
- **Lint:** `@nuxt/eslint` flat config plus `eslint-config-prettier` (`eslint.config.mjs`), Prettier 3 with defaults, both reading `.gitignore`. Husky 9 pre-commit hook runs lint-staged. No commitlint.
- **Types:** TypeScript 5.9 until `vue-tsc` supports TypeScript 7. `npm run typecheck` is `nuxt prepare && vue-tsc -b --noEmit`.
- **Audit:** the CI `audit` job runs `audit-ci` on production packages and fails on high or critical. `audit-ci.jsonc` allowlists only `tar` (build time only, via nitropack). Remove it once nitropack ships `tar` ≥ 8.0.2.
- **Dependencies:** every package in `package.json` is imported, configured or run by a script. Build-time-only modules are devDependencies.
- **Conventions:** no code comments; names and small functions carry the meaning, and the why goes in the commit message or an ADR. UI text is German, code is English. One topic per PR.

## Consequences

- A clone gets the Git hook only after `npm install` or `npm ci` (Husky sets `core.hooksPath`).
- Upgrading Node or npm means changing `.nvmrc`, CI, `engines` and `devEngines` together.
