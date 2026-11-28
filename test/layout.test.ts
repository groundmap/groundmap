import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layered } from '../src/lib/layout.ts';

const req: Record<string, string[]> = { a: [], b: ['a'], c: ['a'], d: ['b', 'c'], e: ['outside'] };
const requires = (id: string) => req[id] ?? [];

test('every prerequisite sits in a column left of what depends on it', () => {
  const { placed } = layered(['a', 'b', 'c', 'd'], requires);
  for (const [id, ps] of Object.entries(req)) for (const p of ps) {
    if (placed.has(id) && placed.has(p)) assert.ok(placed.get(p)!.x < placed.get(id)!.x, `${p} left of ${id}`);
  }
  assert.equal(placed.get('d')!.layer, 2);
});

test('layout is deterministic and ignores prerequisites outside the set', () => {
  const one = layered(['a', 'b', 'c', 'd', 'e'], requires);
  const two = layered(['a', 'b', 'c', 'd', 'e'], requires);
  assert.deepEqual([...one.placed.values()], [...two.placed.values()]);
  assert.equal(one.placed.get('e')!.layer, 0);
});
