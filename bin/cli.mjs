#!/usr/bin/env node
// npx design-tokens-starter "#FF5A1F" [--out design-tokens] [--force]
// Generates tokens.css, tailwind.preset.cjs, tokens.json and tokens.md for your brand colour.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve as resolvePath, relative } from 'node:path';
import { readRaw, load } from '../scripts/tokens.mjs';
import { renderOutputs, renderScoped, prefixVariables } from '../scripts/outputs.mjs';
import { checkContrast } from '../scripts/a11y.mjs';
import { brandScale, isHex } from '../scripts/scale.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const DEFAULT_BRAND = '#1A43FF';
const DEFAULT_OUT = 'design-tokens';
// --only names -> output files
const OUTPUTS = { css: 'tokens.css', tailwind: 'tailwind.preset.cjs', json: 'tokens.json', md: 'tokens.md' };

const help = `design-tokens-starter ${pkg.version}

One brand colour in, light and dark themes out.

Usage
  npx design-tokens-starter [brand] [options]

Arguments
  brand            Brand colour as hex, e.g. "#FF5A1F" (default ${DEFAULT_BRAND})

Options
  -o, --out <dir>  Output folder (default ./${DEFAULT_OUT})
  -s, --scope <name>
                   Write only brand-<name>.css: this brand's tokens scoped to
                   [data-brand="<name>"], for a second brand on the same page
  -f, --force      Overwrite files that already exist
  -n, --dry-run    Show what would be written, change nothing
  -c, --check      Only check contrast for this brand colour; exit 1 if
                   any pair fails WCAG AA (for CI). Writes nothing
      --prefix <name>
                   Prefix every variable, e.g. --prefix ds gives
                   --ds-color-bg-default; avoids clashes with other CSS
      --only <list>  Write only some files: css, tailwind, json, md
                   (comma-separated, e.g. --only css,tailwind)
  -h, --help       Show this help
  -v, --version    Show the version

Writes
  tokens.css           CSS variables, light and dark themes
  tailwind.preset.cjs  Tailwind v3 preset pointing at the CSS variables
  tokens.json          Resolved values for both themes
  tokens.md            Reference table of every token
`;

function parseArgs(argv) {
  const opts = { brand: DEFAULT_BRAND, out: DEFAULT_OUT, force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '-v' || a === '--version') opts.version = true;
    else if (a === '-f' || a === '--force') opts.force = true;
    else if (a === '-n' || a === '--dry-run') opts.dryRun = true;
    else if (a === '-c' || a === '--check') opts.check = true;
    else if (a === '-o' || a === '--out') {
      if (!argv[i + 1]) throw new Error(`${a} needs a folder name`);
      opts.out = argv[++i];
    } else if (a.startsWith('--out=')) opts.out = a.slice(6);
    else if (a === '--prefix' || a.startsWith('--prefix=')) {
      opts.prefix = a === '--prefix' ? argv[++i] : a.slice(9);
      if (!opts.prefix || !/^[a-z][a-z0-9-]*[a-z0-9]$|^[a-z]$/.test(opts.prefix))
        throw new Error('--prefix needs lowercase letters, digits and dashes, starting with a letter, e.g. --prefix ds');
    } else if (a === '--only' || a.startsWith('--only=')) {
      const v = a === '--only' ? argv[++i] : a.slice(7);
      if (!v) throw new Error('--only needs a list, e.g. --only css,tailwind');
      opts.only = v.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
      const bad = opts.only.filter((x) => !OUTPUTS[x]);
      if (bad.length) throw new Error(`--only: unknown ${bad.join(', ')}. Use any of: ${Object.keys(OUTPUTS).join(', ')}.`);
    } else if (a === '-s' || a === '--scope') {
      if (!argv[i + 1]) throw new Error(`${a} needs a brand name`);
      opts.scope = argv[++i];
    } else if (a.startsWith('--scope=')) opts.scope = a.slice(8);
    else if (a.startsWith('-')) throw new Error(`Unknown option ${a}`);
    else if (isHex(a)) opts.brand = a;
    else throw new Error(`"${a}" is not a hex colour. Use six digits, e.g. "#FF5A1F".`);
  }
  if (opts.scope !== undefined && !/^[a-z0-9][a-z0-9-]*$/.test(opts.scope))
    throw new Error(`--scope "${opts.scope}" must be lowercase letters, digits and dashes, e.g. "ember".`);
  if (opts.scope !== undefined && opts.only) throw new Error('--only cannot be combined with --scope, which already writes a single file.');
  return opts;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`error: ${e.message}\n\nRun with --help for usage.`);
    return 1;
  }
  if (opts.help) return console.log(help), 0;
  if (opts.version) return console.log(pkg.version), 0;

  // Swap the brand scale in memory; the package's own token files stay untouched.
  const raw = readRaw();
  const { hex, anchor, group } = brandScale(opts.brand);
  raw.primitive.color.brand = group;
  const maps = load(raw);

  if (opts.check) {
    const rows = checkContrast(maps);
    console.log(`\ncontrast for ${hex} (anchored at ${anchor}), WCAG AA\n`);
    let theme;
    for (const r of rows) {
      if (r.theme !== theme) console.log(`${(theme = r.theme)}`);
      console.log(`  ${r.ok ? 'pass' : 'FAIL'}  ${r.ratio.toFixed(2).padStart(5)} / ${r.min}  ${r.fg.replace('color.', '')} on ${r.bg.replace('color.', '')}`);
    }
    const failed = rows.filter((r) => !r.ok).length;
    console.log(failed ? `\n${failed} pair(s) below WCAG AA` : '\nall pairs pass');
    return failed ? 1 : 0;
  }

  const regenerate = `npx design-tokens-starter "${hex}"`;
  let files = opts.scope
    ? {
        [`brand-${opts.scope}.css`]: renderScoped(
          maps,
          opts.scope,
          `Generated by design-tokens-starter ${pkg.version} from ${hex}. Regenerate with: ${regenerate} --scope ${opts.scope}`,
        ),
      }
    : renderOutputs(maps, {
        css: `Generated by design-tokens-starter ${pkg.version} from ${hex}. Regenerate with: ${regenerate}`,
        tailwind: `Generated by design-tokens-starter ${pkg.version} from ${hex}. Import tokens.css once in your app.`,
        md: `Generated by design-tokens-starter ${pkg.version} from ${hex}. Do not edit.`,
      });

  if (opts.prefix) files = prefixVariables(files, maps, opts.prefix);

  if (opts.only) {
    const keep = new Set(opts.only.map((x) => OUTPUTS[x]));
    for (const name of Object.keys(files)) if (!keep.has(name)) delete files[name];
  }

  const outDir = resolvePath(process.cwd(), opts.out);
  const shown = relative(process.cwd(), outDir) || '.';
  const existing = Object.keys(files).filter((f) => existsSync(resolvePath(outDir, f)));
  const fails = checkContrast(maps).filter((r) => !r.ok);

  if (opts.dryRun) {
    console.log(`\ndry run: nothing written\n\nbrand ${hex} (anchored at ${anchor})`);
    console.log(`\nwould write ${shown}/`);
    for (const [name, content] of Object.entries(files)) {
      const note = existing.includes(name) ? (opts.force ? '  overwrite' : '  exists, needs --force') : '';
      console.log(`  ${name.padEnd(22)} ${(Buffer.byteLength(content) / 1024).toFixed(1).padStart(5)} KB${note}`);
    }
    console.log(fails.length ? `\ncontrast: ${fails.length} pair(s) below WCAG AA` : '\ncontrast: all key pairs pass WCAG AA in light and dark');
    return existing.length && !opts.force ? 1 : 0;
  }

  if (existing.length && !opts.force) {
    console.error(`error: ${shown}/ already has ${existing.join(', ')}.\nUse --force to overwrite, or --out to pick another folder.`);
    return 1;
  }
  mkdirSync(outDir, { recursive: true });
  for (const [name, content] of Object.entries(files)) writeFileSync(resolvePath(outDir, name), content);

  console.log(`\nbrand ${hex} (anchored at ${anchor})`);
  console.log('  ' + Object.entries(group).filter(([k]) => !k.startsWith('$')).map(([k, v]) => `${k} ${v.$value}`).join('  '));
  console.log(`\nwrote ${shown}/`);
  for (const name of Object.keys(files)) console.log(`  ${name}`);

  if (fails.length) {
    console.log(`\nwarning: ${fails.length} colour pair(s) below WCAG AA with this brand colour:`);
    for (const r of fails)
      console.log(`  ${r.theme.padEnd(5)}  ${r.ratio.toFixed(2)} < ${r.min}  ${r.fg.replace('color.', '')} on ${r.bg.replace('color.', '')}`);
    console.log('  Try a darker or more saturated brand colour, or adjust the mapping in tokens/semantic.*.json.');
  } else {
    console.log('\ncontrast: all key pairs pass WCAG AA in light and dark');
  }

  if (opts.scope) {
    console.log(`\nnext
  1. import ${shown}/brand-${opts.scope}.css after your main tokens.css
  2. wrap the section: <div data-brand="${opts.scope}">...</div>
  3. it follows the page theme; or set data-theme on the wrapper itself
`);
    return 0;
  }

  const steps = [];
  if (files['tokens.css']) steps.push(`import ${shown}/tokens.css once, before your other styles`);
  if (files['tailwind.preset.cjs']) steps.push(`Tailwind v3: presets: [require('./${shown}/tailwind.preset.cjs')] (needs tokens.css loaded)`);
  if (files['tokens.css']) steps.push('dark theme follows the system; force it with <html data-theme="dark">');
  if (steps.length) console.log(`\nnext\n${steps.map((t, i) => `  ${i + 1}. ${t}`).join('\n')}\n`);
  return 0;
}

process.exitCode = main();
