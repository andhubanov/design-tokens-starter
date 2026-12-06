// Check WCAG contrast of key colour pairs in both themes. Exits with 1 if any pair fails.
import { load } from './tokens.mjs';
import { checkContrast } from './a11y.mjs';

const rows = checkContrast(load());
let theme;
for (const r of rows) {
  if (r.theme !== theme) console.log(`\n${(theme = r.theme)}`);
  console.log(`  ${r.ok ? 'pass' : 'FAIL'}  ${r.ratio.toFixed(2).padStart(5)} (min ${r.min})  ${r.fg.replace('color.', '')} on ${r.bg.replace('color.', '')}  ${r.a} / ${r.b}`);
}
const failed = rows.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} pair(s) below the minimum` : '\nall pairs pass');
process.exit(failed ? 1 : 0);
