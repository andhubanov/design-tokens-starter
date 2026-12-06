// Build CSS variables, a Tailwind preset, resolved JSON and a Markdown reference from tokens/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { load } from './tokens.mjs';
import { renderOutputs } from './outputs.mjs';

const maps = load();
const out = new URL('../build/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, content] of Object.entries(renderOutputs(maps))) writeFileSync(new URL(name, out), content);

const { primitive, light, dark, component } = maps;
console.log(`built ${primitive.size + light.size + component.size} tokens (+${dark.size} dark) -> build/`);
