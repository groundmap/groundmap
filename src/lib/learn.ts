// Pure learning-model helpers, shared by the browser store, the pages and the tests. No I/O.

/** How well a learner knows a concept. Only "can explain" and above count as known for a path. */
export type Level = 0 | 1 | 2 | 3;
export const LEVELS: readonly { value: Level; label: string; hint: string }[] = [
  { value: 0, label: 'New to me', hint: 'Not covered yet' },
  { value: 1, label: 'Read it', hint: 'Seen it, not sure yet' },
  { value: 2, label: 'Can explain it', hint: 'Could teach it to a friend' },
  { value: 3, label: 'Have used it', hint: 'Written real code with it' },
];
export const KNOWN_AT: Level = 2;
export type Levels = Readonly<Record<string, Level>>;

const isLevel = (v: unknown): v is Level => v === 0 || v === 1 || v === 2 || v === 3;

/**
 * Reads stored levels. Falls back to the v1 format, a plain list of known ids,
 * which maps to "can explain it" so nobody loses progress.
 */
export function parseLevels(levelsJson: string | null, legacyKnownJson: string | null): Record<string, Level> {
  try {
    const v: unknown = levelsJson ? JSON.parse(levelsJson) : null;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return Object.fromEntries(Object.entries(v).filter(([k, l]) => typeof k === 'string' && isLevel(l) && l > 0)) as Record<string, Level>;
    }
  } catch { /* fall through to the legacy list */ }
  try {
    const old: unknown = legacyKnownJson ? JSON.parse(legacyKnownJson) : null;
    if (Array.isArray(old)) return Object.fromEntries(old.filter(x => typeof x === 'string').map(id => [id, KNOWN_AT]));
  } catch { /* nothing stored */ }
  return {};
}

export function knownFrom(levels: Levels): Set<string> {
  return new Set(Object.entries(levels).filter(([, l]) => l >= KNOWN_AT).map(([id]) => id));
}

/**
 * A link that opens the doc scrolled to the quote and highlighted (URL text fragments).
 * Long quotes use a start and end phrase, which survives small wording changes better.
 */
export function textFragmentUrl(url: string, quote: string): string {
  const clean = quote.replace(/\s+/g, ' ').trim().replace(/[.,;:]+$/, '');
  const enc = (t: string) => encodeURIComponent(t).replace(/-/g, '%2D');
  const words = clean.split(' ');
  const directive = words.length > 10
    ? `${enc(words.slice(0, 5).join(' '))},${enc(words.slice(-5).join(' '))}`
    : enc(clean);
  return url.includes('#') ? `${url}:~:text=${directive}` : `${url}#:~:text=${directive}`;
}

/** Known ids in a share link: "go/closures,go/functions" stays readable in the address bar. */
export const encodeKnown = (ids: Iterable<string>) => [...ids].sort().join(',');
export const decodeKnown = (s: string | null | undefined): string[] =>
  (s ?? '').split(',').map(x => x.trim()).filter(x => /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(x));
