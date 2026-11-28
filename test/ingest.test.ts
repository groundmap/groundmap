import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractSection, sanitizeSection, wordCount } from '../src/lib/ingest.ts';

const page = `<html><body>
<h2 id="intro">Intro</h2><p>Before.</p>
<h2 id="channels">Channels <a href="#channels">¶</a></h2>
<p>Like <a href="/doc/effective_go#maps">maps</a>, channels are made with <code>make</code>.</p>
<script>alert(1)</script><img src="x" onerror="alert(1)">
<pre>ch := make(chan int)</pre>
<p onclick="steal()">See <a href="https://example.com/other">elsewhere</a> and <a href="javascript:alert(1)">this</a>.</p>
<h3 id="next">Next</h3><p>After.</p>
</body></html>`;

test('extracts exactly one section, without its own heading', () => {
  const s = extractSection(page, 'channels')!;
  assert.match(s, /Like <a/);
  assert.doesNotMatch(s, /Before\.|After\.|<h2/);
  assert.equal(extractSection(page, 'missing'), null);
});

test('sanitizes to a strict allowlist and routes concept links into the reader', () => {
  const concepts = new Map([['https://go.dev/doc/effective_go#maps', 'go/maps']]);
  const html = sanitizeSection(extractSection(page, 'channels')!, 'https://go.dev/doc/effective_go', concepts);
  assert.doesNotMatch(html, /script|onerror|onclick|<img|javascript:/);
  assert.match(html, /<a href="\/read\/go\/maps" data-concept="go\/maps">maps<\/a>/);
  assert.match(html, /<a href="https:\/\/example.com\/other" rel="noopener">elsewhere<\/a>/);
  assert.match(html, /<pre>ch := make\(chan int\)<\/pre>/);
  assert.ok(wordCount(html) > 5);
});
