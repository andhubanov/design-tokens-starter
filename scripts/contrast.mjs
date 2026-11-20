// Check WCAG contrast of key colour pairs in both themes. Exits with 1 if any pair fails.
import { load, resolve } from './tokens.mjs';
import { contrast } from './color.mjs';

const { primitive, light, dark, component } = load();
const pairs = [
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
  ['color.border.focus', 'color.bg.default', 3],
  ['color.border.strong', 'color.bg.default', 1.3],
];

let failed = 0;
for (const [name, theme] of [['light', light], ['dark', dark]]) {
  console.log(`\n${name}`);
  const maps = [primitive, theme, component];
  for (const [fg, bg, min] of pairs) {
    const a = resolve(`{${fg}}`, maps);
    const b = resolve(`{${bg}}`, maps);
    const r = contrast(a, b);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)} (min ${min})  ${fg.replace('color.', '')} on ${bg.replace('color.', '')}  ${a} / ${b}`);
  }
}
console.log(failed ? `\n${failed} pair(s) below the minimum` : '\nall pairs pass');
process.exit(failed ? 1 : 0);
