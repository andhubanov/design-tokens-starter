# Changelog

## Unreleased

- README: GitHub Actions step to check a brand colour's contrast on every push
## v1.1.0 · 2026-12-27

The CLI release: generate tokens for any brand colour straight into your project.

### CLI
- `npx github:andhubanov/design-tokens-starter "#HEX"` writes `tokens.css`, `tailwind.preset.cjs`, `tokens.json` and `tokens.md` for any brand colour, with a contrast check and an overwrite guard
- `--scope <name>` writes `brand-<name>.css` for a second brand on the same page, scoped to `[data-brand="<name>"]`
- `--prefix <name>` writes `--<name>-color-…` variables, to avoid clashes with existing CSS or frameworks
- `--only css,tailwind,json,md` writes just the chosen files
- `--dry-run` shows files, sizes and the contrast result without writing anything
- `--check` prints the contrast table for a brand colour and exits 1 if any pair fails WCAG AA, for use in CI

### Tokens
- tooltip, toast and modal component tokens, and `color.overlay` for backdrops (48% black in light, 64% in dark)
- focus ring tokens: `--focus-ring-width`, `--focus-ring-offset`, `--focus-ring-color`
- disabled state: `color.disabled.*`, `button.disabled.*`, `input.disabled*`

### Checks
- `npm run check` lints structure: both themes have the same tokens, semantic tokens alias primitives, components alias semantic tokens or primitives
- contrast check covers inverse text on inverse background (tooltips, toasts)
- CI tests every CLI option and checks that the multi-brand example matches CLI output

### Docs and demos
- `build/tokens.md`: generated reference of every token with light and dark values
- demo: theme switcher, tooltip, toasts, modal and a disabled button, in both themes
- `examples/multi-brand.html`: two brands side by side in light and dark
- README: quick start, theme toggle snippet that remembers the choice
- [CONTRIBUTING.md](CONTRIBUTING.md)

### Internal
- scripts split into reusable modules (`scale`, `outputs`, `a11y`, `lint`); build output unchanged
- `build/` marked as generated so GitHub collapses it in diffs; `.editorconfig`

## v1.0.0 · 2026-11-21

- tokens in three levels: primitive, semantic (light and dark), component
- brand scale generator from one hex, default `#1A43FF`
- outputs: `build/tokens.css`, `build/tailwind.preset.cjs`, `build/tokens.json`
- WCAG AA contrast check for key colour pairs in both themes
- CI: builds tokens, fails if `build/` is stale or contrast drops below AA
- `apply-tokens` skill for Claude
- demo page, Figma variables and SF Pro text styles
