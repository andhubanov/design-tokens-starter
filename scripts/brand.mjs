// Generate the brand scale (50–950) from one base colour and write it into tokens/primitive.json.
// Usage: node scripts/brand.mjs "#1A43FF"
import { readFileSync, writeFileSync } from 'node:fs';
import { hexToRgb, rgbToOklch, oklchToHex } from './color.mjs';

const base = (process.argv[2] || '').trim();
if (!/^#?[0-9a-f]{6}$/i.test(base)) {
  console.error('Usage: node scripts/brand.mjs "#1A43FF"');
  process.exit(1);
}
const hex = ('#' + base.replace('#', '')).toUpperCase();
const [L0, C0, H] = rgbToOklch(hexToRgb(hex));

// Target lightness for each step. The base colour keeps its exact value at the closest step.
const steps = { 50: 0.975, 100: 0.945, 200: 0.89, 300: 0.81, 400: 0.71, 500: 0.6, 600: 0.52, 700: 0.45, 800: 0.38, 900: 0.31, 950: 0.24 };
const anchor = Object.entries(steps).reduce((best, [k, l]) => (Math.abs(l - L0) < Math.abs(steps[best] - L0) ? k : best), '500');

// Chroma peaks around the base and fades towards white and black.
const chromaAt = (L) => C0 * Math.max(0.12, 1 - Math.abs(L - L0) / (L > L0 ? 1 - L0 + 0.08 : L0 + 0.15)) ** 0.8;

const scale = {};
for (const [k, L] of Object.entries(steps)) {
  scale[k] = { $value: k === anchor ? hex : oklchToHex([L, chromaAt(L), H]) };
}

const file = new URL('../tokens/primitive.json', import.meta.url);
const tokens = JSON.parse(readFileSync(file, 'utf8'));
tokens.color.brand = { $type: 'color', $description: `Generated from ${hex} (anchored at ${anchor})`, ...scale };
writeFileSync(file, JSON.stringify(tokens, null, 2) + '\n');
console.log(`brand scale from ${hex}, anchored at ${anchor}:`);
for (const [k, v] of Object.entries(scale)) console.log(`  ${k.padStart(3)}  ${v.$value}`);
