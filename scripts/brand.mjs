// Write a new brand scale (50–950) into tokens/primitive.json.
// Usage: node scripts/brand.mjs "#1A43FF"
import { readFileSync, writeFileSync } from 'node:fs';
import { brandScale, isHex } from './scale.mjs';

const base = process.argv[2];
if (!isHex(base)) {
  console.error('Usage: node scripts/brand.mjs "#1A43FF"');
  process.exit(1);
}
const { hex, anchor, group } = brandScale(base);
const file = new URL('../tokens/primitive.json', import.meta.url);
const tokens = JSON.parse(readFileSync(file, 'utf8'));
tokens.color.brand = group;
writeFileSync(file, JSON.stringify(tokens, null, 2) + '\n');
console.log(`brand scale from ${hex}, anchored at ${anchor}:`);
for (const [k, v] of Object.entries(group)) if (!k.startsWith('$')) console.log(`  ${k.padStart(3)}  ${v.$value}`);
