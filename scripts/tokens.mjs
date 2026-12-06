// Load DTCG token files, flatten them and resolve {references}.
import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL(`../tokens/${name}.json`, import.meta.url), 'utf8'));

export function flatten(obj, prefix = [], type, out = new Map()) {
  const t = obj.$type ?? type;
  if ('$value' in obj) {
    out.set(prefix.join('.'), { value: obj.$value, type: t });
    return out;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$')) continue;
    flatten(v, [...prefix, k], t, out);
  }
  return out;
}

export const isRef = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v);
export const refPath = (v) => v.slice(1, -1);

// Raw DTCG JSON for every token file.
export function readRaw() {
  return {
    primitive: read('primitive'),
    light: read('semantic.light'),
    dark: read('semantic.dark'),
    component: read('component'),
  };
}

// Flattened token maps. Pass raw JSON (e.g. with a different brand) or read from tokens/.
export function load(raw = readRaw()) {
  return {
    primitive: flatten(raw.primitive),
    light: flatten(raw.light),
    dark: flatten(raw.dark),
    component: flatten(raw.component),
  };
}

// Resolve a value to its final literal, following references through the given maps.
export function resolve(value, maps, seen = new Set()) {
  if (!isRef(value)) return value;
  const path = refPath(value);
  if (seen.has(path)) throw new Error(`Circular reference: ${[...seen, path].join(' -> ')}`);
  for (const m of maps) {
    if (m.has(path)) return resolve(m.get(path).value, maps, new Set([...seen, path]));
  }
  throw new Error(`Unknown reference {${path}}`);
}

export const cssName = (path) =>
  '--' + path.replace(/\./g, '-').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export function cssValue(value, type) {
  if (isRef(value)) return `var(${cssName(refPath(value))})`;
  if (type === 'fontFamily' && Array.isArray(value))
    return value.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
  return String(value);
}
