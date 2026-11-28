// Search ranking for the command palette. Pure, so it is tested in test/search.test.ts.

/**
 * Ranks on the item's name (the part of its value before "|"): a prefix match first, then the start of a word,
 * then anywhere in the name; keywords (aliases, ids, fields) count less. Never fuzzy, so "chan" finds Channels first.
 */
export function rank(value: string, search: string, keywords?: string[]): number {
  const q = search.trim().toLowerCase();
  if (!q) return 1;
  const name = value.split('|')[0].toLowerCase();
  if (name.startsWith(q)) return 1;
  if (name.split(/[\s/._()-]+/).some(w => w.startsWith(q))) return 0.8;
  if (name.includes(q)) return 0.6;
  if (keywords?.some(k => k.toLowerCase().includes(q))) return 0.4;
  return 0;
}
