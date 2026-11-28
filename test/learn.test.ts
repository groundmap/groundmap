import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeKnown, encodeKnown, knownFrom, parseLevels, textFragmentUrl } from '../src/lib/learn.ts';
import { validate, type RawNode } from '../src/lib/graph.ts';

test('levels: v2 map is read, zero and junk dropped', () => {
  assert.deepEqual(parseLevels('{"go/a":2,"go/b":0,"go/c":7,"go/d":1}', null), { 'go/a': 2, 'go/d': 1 });
});

test('levels: the v1 known list migrates to "can explain it"', () => {
  assert.deepEqual(parseLevels(null, '["go/a","go/b"]'), { 'go/a': 2, 'go/b': 2 });
  assert.deepEqual(parseLevels('not json', 'also not json'), {});
});

test('only "can explain it" and above count as known', () => {
  assert.deepEqual([...knownFrom({ 'go/a': 1, 'go/b': 2, 'go/c': 3 })].sort(), ['go/b', 'go/c']);
});

test('text fragment links keep the anchor and escape the delimiters', () => {
  assert.equal(textFragmentUrl('https://go.dev/ref/spec#Function_literals', 'A method is a function-like thing.'),
    'https://go.dev/ref/spec#Function_literals:~:text=A%20method%20is%20a%20function%2Dlike%20thing');
  const long = textFragmentUrl('https://example.com/doc', 'one two three four five six seven eight nine ten eleven twelve');
  assert.equal(long, 'https://example.com/doc#:~:text=one%20two%20three%20four%20five,eight%20nine%20ten%20eleven%20twelve');
});

test('share links round-trip and reject anything that is not an id', () => {
  assert.deepEqual(decodeKnown(encodeKnown(['go/b', 'go/a'])), ['go/a', 'go/b']);
  assert.deepEqual(decodeKnown('go/a,<script>,,go/b '), ['go/a', 'go/b']);
});

test('why is validated as one short sentence on requires edges', () => {
  const base: RawNode = { id: 'a', type: 'concept', name: 'a', summary: 'a', doc: 'https://example.com' };
  const withWhy = (why: string): RawNode[] => [base, {
    ...base, id: 'b', edges: [{ type: 'requires', target: 'a', why, evidence: { url: 'https://example.com', quote: 'a quote here' } }],
  }];
  assert.deepEqual(validate(withWhy('Because b is built on a.')), []);
  assert.match(validate(withWhy('short')).join('\n'), /why must be one sentence/);
});

test('reviewer credit: a GitHub handle, and only on verified edges', () => {
  const base: RawNode = { id: 'a', type: 'concept', name: 'a', summary: 'a', doc: 'https://example.com' };
  const edge = (status: 'draft' | 'verified', reviewer: string): RawNode[] => [base, {
    ...base, id: 'b', edges: [{ type: 'requires', target: 'a', status, reviewer, evidence: { url: 'https://example.com', quote: 'a quote here' } }],
  }];
  assert.deepEqual(validate(edge('verified', 'octo-cat')), []);
  assert.match(validate(edge('verified', 'not a handle!')).join('\n'), /GitHub handle/);
  assert.match(validate(edge('draft', 'octo-cat')).join('\n'), /only a verified edge/);
});
