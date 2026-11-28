'use client';
// Private notes per concept, local-first. They come back every time the concept does.
import { useSyncExternalStore } from 'react';

const KEY = 'groundmap:notes';
const EMPTY: Readonly<Record<string, string>> = Object.freeze({});
let cache: Record<string, string> | null = null;
const listeners = new Set<() => void>();

function read(): Readonly<Record<string, string>> {
  if (cache) return cache;
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    cache = v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).filter(([, t]) => typeof t === 'string')) as Record<string, string>
      : {};
  } catch { cache = {}; }
  return cache;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage); };
}

export function useNotes(): Readonly<Record<string, string>> {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function setNote(id: string, text: string) {
  const next = { ...read() };
  if (text.trim()) next[id] = text; else delete next[id];
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: notes last this visit only */ }
  listeners.forEach(l => l());
}

/** All notes as one Markdown document, for export. */
export function notesMarkdown(notes: Readonly<Record<string, string>>, nameOf: (id: string) => string): string {
  return Object.entries(notes).map(([id, t]) => `## ${nameOf(id)}\n\n${t.trim()}\n`).join('\n');
}
