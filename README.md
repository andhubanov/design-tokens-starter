# design-tokens-starter

[![check](https://github.com/andhubanov/design-tokens-starter/actions/workflows/check.yml/badge.svg)](https://github.com/andhubanov/design-tokens-starter/actions/workflows/check.yml)

![design-tokens-starter: one brand colour in, light and dark themes out](assets/cover.png)

Design tokens for startups. Pick one brand colour and get a full palette, light and dark themes, type, spacing, radii and shadows, ready as CSS variables, a Tailwind preset and Figma variables. Every text colour pair is checked against WCAG AA.

![Demo page in light and dark themes](assets/preview.png)

## Quick start

Generate tokens for your brand colour straight into your project. Node 18+, no install, no dependencies:

```bash
npx github:andhubanov/design-tokens-starter "#FF5A1F"
```

This writes `design-tokens/` with `tokens.css`, `tailwind.preset.cjs`, `tokens.json` and `tokens.md`, and checks contrast for your colour in both themes. Options: `--out <dir>` to pick the folder, `--dry-run` to preview without writing, `--check` to test a brand colour's contrast (exits 1 on failure, handy in CI), `--only css,tailwind` to write just some files, `--prefix ds` to name variables `--ds-…` so they never clash with other CSS, `--force` to overwrite, `--help` for the rest.

## What's inside

- **3 levels of tokens**: primitive (raw values), semantic (roles like `text/primary`, `accent/default`), component (button, input, card, badge, tooltip, toast, modal)
- **light and dark themes**, switched by the system setting or `data-theme`
- **brand scale generator**: one hex in, eleven steps out (50–950)
- **contrast check** for every key text and background pair, in both themes
- **outputs**: `build/tokens.css`, `build/tailwind.preset.cjs`, `build/tokens.json`
- **Figma variables**: the same tokens as Figma variables, light and dark, plus SF Pro text styles and a specimen page (Community link coming soon)
- **`apply-tokens` skill** for Claude that wires the tokens into your project

## Use

**Plain CSS, React, Vue, anything:**

1. Copy `build/tokens.css` into your project and import it once.
2. Use the variables:

```css
body { background: var(--color-bg-default); color: var(--color-text-primary); font-family: var(--font-family-sans); }
.button { background: var(--button-primary-bg); color: var(--button-primary-text); border-radius: var(--button-radius); }
```

**Tailwind (v3):**

```js
// tailwind.config.js
module.exports = {
  presets: [require('./tailwind.preset.cjs')],
  darkMode: ['selector', '[data-theme="dark"]'],
};
```

Then `bg-bg`, `text-text-primary`, `bg-accent`, `p-4`, `rounded-md` all come from the tokens.

**Dark theme:** follows the system by default. Force it with `<html data-theme="dark">` or `data-theme="light"`.

**Theme toggle that remembers the choice:**

```html
<!-- in <head>, before the stylesheet, so the page never flashes the wrong theme -->
<script>
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
  } catch {}
</script>
```

```js
// theme: 'light' | 'dark' | 'system'
function setTheme(theme) {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', theme);
  } catch {}
}
```

**Two brands on one page** (a partner section, a white-label widget):

```bash
npx github:andhubanov/design-tokens-starter "#FF5A1F" --scope ember
```

This writes only `design-tokens/brand-ember.css`: the brand scale, the accent tokens and the component tokens, scoped to `[data-brand="ember"]`. Load it after `tokens.css` and wrap the section:

```html
<link rel="stylesheet" href="design-tokens/tokens.css">
<link rel="stylesheet" href="design-tokens/brand-ember.css">

<section data-brand="ember">
  <button class="button">Uses the ember buttons, links and focus rings</button>
</section>
```

It follows the page theme (system or `<html data-theme>`), or set `data-theme` on the wrapper itself. See it live in [examples/multi-brand.html](examples/multi-brand.html): default and ember brands, light and dark.

## Change the brand colour

Requires Node 18+. No dependencies.

```bash
npm run brand -- "#FF5A1F"   # new brand scale
npm run build                # regenerate build/
npm run check                # structure lint + contrast check, fails on any problem
```

Open `examples/demo.html` to see the result in both themes.

## Check your brand in CI

Keep your brand colour accessible as the design changes. This step fails the build if any key text and background pair drops below WCAG AA in either theme:

```yaml
# .github/workflows/brand.yml
name: brand
on: [push, pull_request]
jobs:
  contrast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npx --yes github:andhubanov/design-tokens-starter "#FF5A1F" --check
```

Swap in your own hex. The command writes nothing; it only prints the contrast table and sets the exit code.

## Tokens

| Group | Examples |
| --- | --- |
| colour, primitive | `--color-brand-600`, `--color-neutral-200` |
| colour, semantic | `--color-bg-default`, `--color-text-secondary`, `--color-accent-hover`, `--color-danger-subtle`, `--color-overlay`, `--color-disabled-*` |
| type | `--font-family-sans` (SF Pro Text on Apple devices, Inter elsewhere), `--font-size-md`, `--font-weight-semibold` |
| space | `--space-1` … `--space-20` (4px steps) |
| radius | `--radius-sm` … `--radius-full` |
| shadow, motion | `--shadow-md`, `--duration-fast` |
| components | `--button-*`, `--input-*`, `--card-*`, `--badge-*`, `--tooltip-*`, `--toast-*`, `--modal-*`, `--focus-ring-*` |

Full list with light and dark values: [build/tokens.md](build/tokens.md).

Source files live in `tokens/` in the [W3C Design Tokens](https://www.designtokens.org/) format, so they also work with Tokens Studio. Edit those, never `build/`.

About the font: SF Pro is licensed by Apple for Apple platforms only, so it is not bundled. The stack uses the system font on Apple devices and falls back to Inter.

## Apply with Claude

The `apply-tokens` skill installs the tokens into an existing project and replaces hard-coded colours, spacing and radii.

```bash
cp -r skills/apply-tokens ~/.claude/skills/
```

Then ask: "apply design tokens to this project".

## Contributing

How to add a token, change the CLI and run the checks: [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT

---

made by [@AndriiDsgn](https://x.com/AndriiDsgn) · [hubanov.space](https://hubanov.space/)
