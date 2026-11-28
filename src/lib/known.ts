'use client';
// The learner's progress, local-first: knowledge levels, recently visited paths, and what they went off to read.
// Every component reads it through these hooks, so a change anywhere updates everywhere.
import { useMemo, useSyncExternalStore } from 'react';
import { graph } from '@/lib/data';
import { KNOWN_AT, knownFrom, parseLevels, type Level, type Levels } from '@/lib/learn';

const LEVELS_KEY = 'groundmap:levels';
const LEGACY_KEY = 'groundmap:known';
const RECENT_KEY = 'groundmap:recent';
const CALIBRATED_KEY = 'groundmap:calibrated';
const READING_KEY = 'groundmap:reading';

type Recent = { id: string; at: number }[];
const EMPTY_LEVELS: Levels = Object.freeze({});
const EMPTY_RECENT: Recent = [];

let levelsCache: Levels | null = null;
let recentCache: Recent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

function readLevels(): Levels {
  if (levelsCache) return levelsCache;
  try { levelsCache = parseLevels(localStorage.getItem(LEVELS_KEY), localStorage.getItem(LEGACY_KEY)); }
  catch { levelsCache = {}; }
  return levelsCache;
}

function readRecent(): Recent {
  if (recentCache) return recentCache;
  try {
    const v: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    recentCache = Array.isArray(v) ? v.filter(r => typeof r?.id === 'string' && typeof r?.at === 'number').slice(0, 8) : [];
  } catch { recentCache = []; }
  return recentCache;
}

function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: progress lasts this visit only */ }
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LEVELS_KEY) levelsCache = null;
    if (e.key === RECENT_KEY) recentCache = null;
    if (e.key === 'groundmap:stack') stackCache = null;
    l();
  };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage); };
}

// ---------- Levels ----------
export function useLevels(): Levels {
  return useSyncExternalStore(subscribe, readLevels, () => EMPTY_LEVELS);
}

/** Concepts at "can explain it" or above. */
export function useKnown(): ReadonlySet<string> {
  const levels = useLevels();
  return useMemo(() => knownFrom(levels), [levels]);
}

/** Sets a level and returns the previous one, so the caller can offer Undo. */
export function setLevel(id: string, level: Level): Level {
  const current = readLevels();
  const previous = (current[id] ?? 0) as Level;
  const next: Record<string, Level> = { ...current };
  if (level === 0) delete next[id]; else next[id] = level;
  levelsCache = next;
  save(LEVELS_KEY, next);
  emit();
  return previous;
}

/** K on the keyboard: known if not, back to "new to me" if it was marked known. */
export function toggleKnown(id: string): Level {
  const level = readLevels()[id] ?? 0;
  return setLevel(id, level >= KNOWN_AT ? 0 : KNOWN_AT);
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

// ---------- Recently visited paths ----------
export function useRecent(): Recent {
  return useSyncExternalStore(subscribe, readRecent, () => EMPTY_RECENT);
}

export function recordVisit(id: string) {
  const next = [{ id, at: Date.now() }, ...readRecent().filter(r => r.id !== id)].slice(0, 8);
  recentCache = next;
  save(RECENT_KEY, next);
  emit();
}

// ---------- First-visit calibration ----------
export function isCalibrated(): boolean {
  try { return localStorage.getItem(CALIBRATED_KEY) === '1' || Object.keys(readLevels()).length > 0; } catch { return true; }
}
export function markCalibrated() {
  try { localStorage.setItem(CALIBRATED_KEY, '1'); } catch { /* ignore */ }
}

// ---------- Read and return ----------
/** Remembers which concept the learner went off to read, for the "back from X?" prompt. */
export function markReading(id: string) {
  try { sessionStorage.setItem(READING_KEY, JSON.stringify({ id, at: Date.now() })); } catch { /* ignore */ }
}

/** Returns and clears the concept being read, if they were away long enough to have read something. */
export function takeReading(minAwayMs = 6000): string | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(READING_KEY) ?? 'null') as { id?: string; at?: number } | null;
    if (!v?.id || typeof v.at !== 'number') return null;
    if (Date.now() - v.at < minAwayMs) return null;
    sessionStorage.removeItem(READING_KEY);
    return v.id;
  } catch { return null; }
}

// ---------- Your stack: the technologies you work with, ranked first everywhere ----------
const STACK_KEY = 'groundmap:stack';
const EMPTY_STACK: readonly string[] = [];
let stackCache: readonly string[] | null = null;

function readStack(): readonly string[] {
  if (stackCache) return stackCache;
  try {
    const v: unknown = JSON.parse(localStorage.getItem(STACK_KEY) ?? '[]');
    stackCache = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch { stackCache = []; }
  return stackCache;
}

export function useStack(): readonly string[] {
  return useSyncExternalStore(subscribe, readStack, () => EMPTY_STACK);
}

export function setStack(techIds: string[]) {
  stackCache = [...new Set(techIds)];
  save(STACK_KEY, stackCache);
  emit();
}
