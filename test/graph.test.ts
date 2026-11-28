import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, normalizeText, path, validate, type RawNode } from '../src/lib/graph.ts';

const ev = { url: 'https://example.com/doc#a', quote: 'a supporting quote' };
const concept = (id: string, ...requires: string[]): RawNode => ({
  id, type: 'concept', name: id, summary: `about ${id}`, doc: 'https://example.com/doc',
  edges: requires.map(target => ({ type: 'requires', target, evidence: ev })),
});

// functions <- closures <- goroutines <- channels, and functions <- methods
const sample = [
  concept('functions'), concept('closures', 'functions'), concept('methods', 'functions'),
  concept('goroutines', 'functions', 'closures'), concept('channels', 'goroutines'),
];

test('a valid graph has no errors', () => {
  assert.deepEqual(validate(sample), []);
});

test('rejects cycles, self-loops, missing targets and missing evidence', () => {
  const cyclic = [concept('a', 'b'), concept('b', 'a')];
  assert.match(validate(cyclic).join('\n'), /cycle: (a -> b -> a|b -> a -> b)/);
  assert.match(validate([concept('a', 'a')]).join('\n'), /cannot point to itself/);
  assert.match(validate([concept('a', 'ghost')]).join('\n'), /target does not exist/);
  const noEvidence: RawNode[] = [concept('a'), { ...concept('b'), edges: [{ type: 'requires', target: 'a' }] }];
  assert.match(validate(noEvidence).join('\n'), /need evidence/);
  assert.match(validate([concept('a'), concept('a')]).join('\n'), /duplicate id/);
});

test('closure table holds every transitive prerequisite, in a valid learning order', () => {
  const g = build(sample);
  assert.deepEqual(g.ancestors.channels, ['closures', 'functions', 'goroutines']);
  for (const e of g.edges) assert.ok(g.order[e.to] < g.order[e.from], `${e.to} must come before ${e.from}`);
});

test('path: knowing a concept implies knowing its prerequisites', () => {
  const g = build(sample);
  const steps = path(g, 'channels', ['closures']);
  assert.deepEqual(steps.map(s => [s.id, s.state, s.ready]), [
    ['functions', 'known', false],
    ['closures', 'known', false],
    ['goroutines', 'missing', true],
    ['channels', 'target', false],
  ]);
  // Unrelated or unknown ids in the known set are ignored.
  assert.equal(path(g, 'channels', ['methods', 'deleted-node']).filter(s => s.state === 'known').length, 1);
});

test('normalizeText matches quotes across HTML entities and inline-code spacing', () => {
  assert.equal(normalizeText('errors have type error , a simple &ldquo;built-in&rdquo;  interface .'),
    'errors have type error, a simple "built-in" interface.');
});
