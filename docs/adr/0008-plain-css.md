# 0008: Plain CSS with light-dark() colours

Accepted, 29 December 2026 (PR #66).

## Context

Sass added a dependency for four mixins and nesting. Every colour was defined twice, with `.dark-mode` blocks in most files. Without JavaScript, `<html>` had no mode class, so buttons and links lost their colours.

## Decision

- Plain CSS: `app/assets/css/main.css` and scoped `<style>` blocks. Native nesting, lowered by Lightning CSS. No Sass.
- Colour variables on `:root` with `color-scheme: light dark`; each light/dark pair is one `light-dark()`. `.light-mode`/`.dark-mode` (from `@nuxtjs/color-mode`, `classSuffix: '-mode'`) only set `color-scheme`.
- Without JavaScript the page follows the system setting (`test/e2e/color-mode.spec.ts`).
- No stylelint (it had no rules). Add `stylelint-config-standard` if CSS linting is wanted.

## Consequences

- An undefined variable inside `light-dark()` invalidates both values, so the colour falls back to inherited.
- Unstyled form controls follow `color-scheme` and turn dark in dark mode; give them their own background.
- In scoped styles, nesting under `:deep()` or mixed selector lists can change specificity; write such rules flat.
