import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rank } from '../src/lib/search.ts';

test('rank puts a name prefix above a word prefix, a substring and a keyword', () => {
  const prefix = rank('Channels|go/channels', 'chan');
  const word = rank('HTTP server and ServeMux|go/http-server', 'serve');
  const inside = rank('Embedding|go/embedding', 'bed');
  const keyword = rank('Embedding|go/embedding', 'struct', ['struct embedding']);
  assert.ok(prefix > word && word > inside && inside > keyword && keyword > 0);
});

test('rank is not fuzzy: scattered letters do not match', () => {
  assert.equal(rank('Embedding|go/embedding', 'chan'), 0);
  assert.equal(rank('PyTorch|doc pytorch', 'chan', ['Data and AI']), 0);
});

test('rank ignores the part after the separator and matches everything on an empty search', () => {
  assert.equal(rank('Goals|page', 'page'), 0);
  assert.equal(rank('Goals|page', '  '), 1);
});
