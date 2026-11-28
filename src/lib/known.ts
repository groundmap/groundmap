'use client';
// The learner's known set: local-first, in localStorage, shared by every component through one store.
import { useSyncExternalStore } from 'react';
import { graph } from '@/lib/data';

const KEY = 'groundmap:known';
const EMPTY: ReadonlySet<string> = new Set();
let cache: ReadonlySet<string> | null = null;
const listeners = new Set<() => void>();

function read(): ReadonlySet<string> {
  if (cache) return cache;
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    cache = new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    cache = new Set();
  }
  return cache;
}

function write(next: Set<string>) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify([...next])); } catch { /* private mode: progress lasts this visit only */ }
  listeners.forEach(l => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage); };
}

export function useKnown(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Known concepts plus everything they imply. */
export function closureOf(known: ReadonlySet<string>): Set<string> {
  const all = new Set<string>();
  for (const k of known) {
    if (!graph.ancestors[k]) continue;
    all.add(k);
    graph.ancestors[k].forEach(a => all.add(a));
  }
  return all;
}

/** Toggles a concept the learner marked. A concept known only through another stays known. */
export function toggleKnown(id: string) {
  const known = read();
  const next = new Set(known);
  if (next.has(id)) next.delete(id);
  else if (!closureOf(known).has(id)) next.add(id);
  else return;
  write(next);
}
