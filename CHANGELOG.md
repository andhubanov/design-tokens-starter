# Changelog

## Unreleased

- [CONTRIBUTING.md](CONTRIBUTING.md): where things live, how to add a token, CLI rules, checks before a pull request
- **CLI**: `--check` prints the contrast table for a brand colour and exits 1 if any pair fails WCAG AA; writes nothing
- disabled state: `color.disabled.{bg,text,border}`, `button.disabled.*`, `input.disabled*`; demo shows a disabled button
- focus ring tokens: `--focus-ring-width`, `--focus-ring-offset`, `--focus-ring-color`; demos use them
- **CLI**: `--prefix <name>` writes `--<name>-color-…` style variables, to avoid clashes with existing CSS or frameworks
- **CLI**: `--only css,tailwind,json,md` writes just the chosen files; next-step hints follow what was written
- **CLI**: `--dry-run` shows the files, sizes and contrast result without writing anything
- `examples/multi-brand.html`: two brands side by side in both themes, using `examples/brand-ember.css` from `--scope`; CI checks the example matches CLI output
- **CLI**: `--scope <name>` writes `brand-<name>.css` with one brand's tokens scoped to `[data-brand="<name>"]`, for two brands on one page in light and dark
- `npm run check` also lints structure: light and dark themes have the same tokens, semantic tokens alias primitives, components alias semantic tokens or primitives
- component tokens for tooltip, toast and modal; `color.overlay` for backdrops (48% black light, 64% dark)
- contrast check covers inverse text on inverse background (tooltips, toasts)
- demo: tooltip, toasts and a modal on its overlay, in both themes
- **CLI**: `npx github:andhubanov/design-tokens-starter "#HEX"` writes tokens for any brand colour into your project, with a contrast check and an overwrite guard
- scripts split into reusable modules (`scale`, `outputs`, `a11y`); build output unchanged
- CI: smoke test for the CLI
- `build/tokens.md`: generated reference of every token with light and dark values
- README: theme toggle snippet that remembers the choice
- demo: theme switcher (both, light, dark)
- mark `build/` as generated so GitHub collapses it in diffs
- add `.editorconfig`

## v1.0.0 · 2026-11-21

- tokens in three levels: primitive, semantic (light and dark), component
- brand scale generator from one hex, default `#1A43FF`
- outputs: `build/tokens.css`, `build/tailwind.preset.cjs`, `build/tokens.json`
- WCAG AA contrast check for key colour pairs in both themes
- CI: builds tokens, fails if `build/` is stale or contrast drops below AA
- `apply-tokens` skill for Claude
- demo page, Figma variables and SF Pro text styles
