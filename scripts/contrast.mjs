// Check token structure, then WCAG contrast of key colour pairs in both themes. Exits with 1 on any problem.
import { load } from './tokens.mjs';
import { checkContrast } from './a11y.mjs';
import { lintTokens } from './lint.mjs';

const maps = load();
const problems = lintTokens(maps);
console.log(problems.length ? `structure: ${problems.length} problem(s)` : 'structure: light and dark match, all references point the right way');
for (const p of problems) console.log(`  FAIL  ${p}`);

const rows = checkContrast(maps);
let theme;
for (const r of rows) {
  if (r.theme !== theme) console.log(`\n${(theme = r.theme)}`);
  console.log(`  ${r.ok ? 'pass' : 'FAIL'}  ${r.ratio.toFixed(2).padStart(5)} (min ${r.min})  ${r.fg.replace('color.', '')} on ${r.bg.replace('color.', '')}  ${r.a} / ${r.b}`);
}
const failed = rows.filter((r) => !r.ok).length + problems.length;
console.log(failed ? `\n${failed} problem(s) found` : '\nall checks pass');
process.exit(failed ? 1 : 0);
