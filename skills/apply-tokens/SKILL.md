---
name: apply-tokens
description: Wire design-tokens-starter into a web project and replace hard-coded colours, spacing, radii and fonts with tokens. Use when asked to apply, install or set up design tokens, add light and dark themes, change the brand colour, or clean up hard-coded styles in a React, Next.js, Vue, Svelte, Tailwind or plain CSS project.
---

# Apply design tokens

Bring the project onto the tokens from [design-tokens-starter](https://github.com/andhubanov/design-tokens-starter) so every colour, size and radius comes from one place and light and dark themes work.

## 1. Look before changing anything

- Find the styling approach: Tailwind (look for `tailwind.config.*`), CSS Modules, plain CSS, CSS-in-JS, or a component library.
- Find the global stylesheet and where it is imported (`app/globals.css`, `src/index.css`, `main.tsx`, `_app.tsx`, `App.vue`).
- Check for existing tokens or CSS variables. If the project already has a token system, map onto it instead of adding a second one, and say so.
- Ask for the brand colour if the user has not given one. Default: `#1A43FF`.

## 2. Add the tokens

1. Copy `build/tokens.css` into the project, next to the global stylesheet, as `tokens.css`.
2. Import it once, before any other styles.
3. If the brand colour is not `#1A43FF`, generate a new scale first in the starter repo: `npm run brand -- "#HEX"`, then `npm run build` and `npm run check`. Copy the fresh `build/tokens.css`.
4. Tailwind: copy `build/tailwind.preset.cjs` and add it to the config:

   ```js
   // tailwind.config.js
   module.exports = {
     presets: [require('./tailwind.preset.cjs')],
     darkMode: ['selector', '[data-theme="dark"]'],
   };
   ```

5. Set the base on `body`:

   ```css
   body {
     background: var(--color-bg-default);
     color: var(--color-text-primary);
     font-family: var(--font-family-sans);
     font-size: var(--font-size-md);
     line-height: var(--font-line-height-normal);
   }
   ```

## 3. Replace hard-coded values

Work file by file through the components. Use semantic tokens in components, never primitives, so the dark theme works.

| Hard-coded | Token |
| --- | --- |
| page background, `#fff` | `--color-bg-default` |
| section or sidebar background | `--color-bg-subtle` |
| cards, popovers | `--color-surface-raised` |
| body text, headings | `--color-text-primary` |
| secondary and helper text | `--color-text-secondary`, `--color-text-muted` |
| brand buttons and links | `--color-accent-default`, `--color-text-accent` |
| text on brand buttons | `--color-text-on-accent` |
| dividers, input borders | `--color-border-default`, `--color-border-strong` |
| focus rings | `outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: var(--focus-ring-offset)` |
| modal backdrop, scrims | `--color-overlay` |
| success, warning, error | `--color-success-*`, `--color-warning-*`, `--color-danger-*` |
| margins, paddings, gaps | `--space-*` (4px steps) |
| corner radius | `--radius-*` |
| font sizes | `--font-size-*` |

Rules:

- Round odd values to the nearest token (13px to 12px or 14px, 18px padding to 16px or 20px). List every rounding that changes the look visibly.
- For buttons, inputs, cards, badges, tooltips, toasts and modals use the component tokens (`--button-*`, `--input-*`, `--card-*`, `--badge-*`, `--tooltip-*`, `--toast-*`, `--modal-*`).
- Do not touch third-party CSS, images or brand logos.
- Keep each change small enough to review.

## 4. Dark theme

- The theme follows the system setting by default.
- To force a theme, set `data-theme="light"` or `data-theme="dark"` on `<html>`.
- If the user wants a toggle, add one that sets the attribute and stores the choice in `localStorage` (wrapped in try/catch).

## 5. Check and report

- Run the project and look at the main screens in both themes.
- Search the codebase for leftover hex colours and `px` values in component styles, and list what is left on purpose.
- Report: files changed, values rounded, anything that could not be mapped, and how to change the brand colour later.
