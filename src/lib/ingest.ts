// Turns one section of an official doc page into safe, attributed reader content.
// Pure: given the page HTML it returns sanitized HTML. Used by scripts/ingest.ts and the tests.
import sanitizeHtml from 'sanitize-html';

/** Cuts the section that starts at `#anchor` and runs to the next heading that has an id. */
export function extractSection(html: string, anchor: string): string | null {
  const at = html.search(new RegExp(`\\sid="${anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  if (at < 0) return null;
  const open = html.lastIndexOf('<', at);
  const startTag = html.slice(open, html.indexOf('>', at) + 1);
  const tag = /^<([a-z0-9]+)/i.exec(startTag)?.[1]?.toLowerCase() ?? '';
  // The anchored element itself is our title, so the body starts after it closes.
  let from = open + startTag.length;
  if (/^h[1-6]$/.test(tag)) from = html.indexOf(`</${tag}>`, from) + tag.length + 3;
  const next = /<h[1-6][^>]*\sid="/gi;
  next.lastIndex = from;
  const end = next.exec(html)?.index ?? Math.min(html.length, from + 60000);
  return html.slice(from, end);
}

/**
 * Keeps prose, lists, code and tables; drops scripts, styles, forms, images and every attribute but links.
 * Links resolve against the page; links to a concept we map point into the in-app reader instead.
 */
export function sanitizeSection(fragment: string, pageUrl: string, conceptByDocUrl: Map<string, string>): string {
  return sanitizeHtml(fragment, {
    allowedTags: ['p', 'pre', 'code', 'ul', 'ol', 'li', 'a', 'em', 'strong', 'b', 'i', 'h3', 'h4', 'h5', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'dl', 'dt', 'dd'],
    allowedAttributes: { a: ['href', 'data-concept', 'rel'] },
    allowedSchemes: ['https', 'http'],
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h3', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h5', h6: 'h5',
      a: (_tag, attribs): sanitizeHtml.Tag => {
        let href: string;
        try { href = new URL(attribs.href ?? '', pageUrl).toString(); } catch { return { tagName: 'span', attribs: {} }; }
        const concept = conceptByDocUrl.get(href);
        return concept
          ? { tagName: 'a', attribs: { href: `/read/${concept}`, 'data-concept': concept } }
          : { tagName: 'a', attribs: { href, rel: 'noopener' } };
      },
    },
    // Permalink markers ("¶") and empty wrappers add nothing to reading.
    exclusiveFilter: frame => (frame.tag === 'a' && frame.text.trim() === '¶') || (['p', 'li'].includes(frame.tag) && !frame.text.trim()),
  }).trim();
}

export const wordCount = (html: string) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
