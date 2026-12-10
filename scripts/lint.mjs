// Structural checks on the token files. Returns a list of problems; empty means all good.
import { isRef, refPath } from './tokens.mjs';

export function lintTokens({ primitive, light, dark, component }) {
  const problems = [];

  // Every semantic token must exist in both themes, with the same type.
  for (const [a, b, name] of [[light, dark, 'dark'], [dark, light, 'light']]) {
    for (const [path, t] of a) {
      if (!b.has(path)) problems.push(`${path} is missing in the ${name} theme`);
      else if (name === 'dark' && b.get(path).type !== t.type) problems.push(`${path} has type ${t.type} in light but ${b.get(path).type} in dark`);
    }
  }

  // Semantic tokens point at primitives; components point at semantic tokens or primitives.
  const check = (map, label, allowed) => {
    for (const [path, t] of map) {
      if (!isRef(t.value)) continue;
      const target = refPath(t.value);
      if (!allowed.some((m) => m.has(target))) problems.push(`${label} ${path} points at {${target}}, which is not ${label === 'semantic' ? 'a primitive' : 'a semantic token or primitive'}`);
    }
  };
  check(light, 'semantic', [primitive]);
  check(dark, 'semantic', [primitive]);
  check(component, 'component', [light, primitive]);

  // Semantic tokens should not repeat raw values that belong in primitives.
  for (const [name, map] of [['light', light], ['dark', dark]])
    for (const [path, t] of map) if (!isRef(t.value)) problems.push(`${path} (${name}) is a raw value; alias a primitive instead`);

  return problems;
}
