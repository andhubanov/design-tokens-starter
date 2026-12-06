// WCAG contrast of key colour pairs, in both themes.
import { resolve } from './tokens.mjs';
import { contrast } from './color.mjs';

export const pairs = [
  // [foreground, background, minimum]
  ['color.text.primary', 'color.bg.default', 4.5],
  ['color.text.primary', 'color.bg.subtle', 4.5],
  ['color.text.secondary', 'color.bg.default', 4.5],
  ['color.text.secondary', 'color.bg.subtle', 4.5],
  ['color.text.muted', 'color.bg.default', 4.5],
  ['color.text.muted', 'color.surface.raised', 4.5],
  ['color.text.accent', 'color.bg.default', 4.5],
  ['color.text.onAccent', 'color.accent.default', 4.5],
  ['color.text.onAccent', 'color.accent.hover', 4.5],
  ['color.text.primary', 'color.accent.subtle', 4.5],
  ['color.success.text', 'color.success.subtle', 4.5],
  ['color.warning.text', 'color.warning.subtle', 4.5],
  ['color.danger.text', 'color.danger.subtle', 4.5],
  ['color.text.inverse', 'color.bg.inverse', 4.5],
  ['color.border.focus', 'color.bg.default', 3],
  ['color.border.strong', 'color.bg.default', 1.3],
];

// Returns one row per pair and theme: { theme, fg, bg, min, ratio, ok, a, b }.
export function checkContrast({ primitive, light, dark, component }) {
  const rows = [];
  for (const [theme, map] of [['light', light], ['dark', dark]]) {
    const maps = [primitive, map, component];
    for (const [fg, bg, min] of pairs) {
      const a = resolve(`{${fg}}`, maps);
      const b = resolve(`{${bg}}`, maps);
      const ratio = contrast(a, b);
      rows.push({ theme, fg, bg, min, ratio, ok: ratio >= min, a, b });
    }
  }
  return rows;
}
