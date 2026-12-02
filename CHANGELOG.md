# Changelog

## Unreleased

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
