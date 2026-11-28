'use client';
// Learning actions with feedback: every level change says what happened and offers Undo.
import { toast } from 'sonner';
import { LEVELS, type Level } from '@/lib/learn';
import { nameOf } from '@/lib/data';
import { markReading, setLevel, toggleKnown } from '@/lib/known';

export function changeLevel(id: string, level: Level) {
  const previous = setLevel(id, level);
  if (previous === level) return;
  toast(`${nameOf(id)}: ${LEVELS[level].label.toLowerCase()}`, {
    id: `level-${id}`,
    action: { label: 'Undo', onClick: () => setLevel(id, previous) },
  });
}

export function toggleKnownWithUndo(id: string) {
  const previous = toggleKnown(id);
  toast(`${nameOf(id)}: ${previous >= 2 ? 'marked new to me' : 'marked as known'}`, {
    id: `level-${id}`,
    action: { label: 'Undo', onClick: () => setLevel(id, previous) },
  });
}

/** Opens an official doc in a new tab and remembers it, so returning can ask how it went. */
export function openDoc(id: string, url: string) {
  markReading(id);
  window.open(url, '_blank', 'noopener');
}
