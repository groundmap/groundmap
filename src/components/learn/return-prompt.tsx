'use client';
// Read and return, everywhere: when the learner comes back from an official doc, ask how it went,
// and turn the step's "why" into a question they can check themselves against.
import { useEffect } from 'react';
import { toast } from 'sonner';
import { changeLevel } from '@/components/learn/actions';
import { graph, nameOf, node } from '@/lib/data';
import { KNOWN_AT } from '@/lib/learn';
import { takeReading } from '@/lib/known';

/** A retrieval question from the first "why" that uses this concept. */
export function checkQuestion(id: string): string | undefined {
  const e = graph.edges.find(x => x.type === 'requires' && x.to === id && x.why);
  return e ? `Could you explain this to a friend? ${e.why}` : undefined;
}

export function ReturnPrompt() {
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState !== 'visible') return;
      const id = takeReading();
      if (!id || !node(id)) return;
      toast(`Back from ${nameOf(id)}. How did it go?`, {
        id: `return-${id}`,
        description: checkQuestion(id),
        duration: 30000,
        action: { label: 'I can explain it', onClick: () => changeLevel(id, KNOWN_AT) },
        cancel: { label: 'Read it, not sure', onClick: () => changeLevel(id, 1) },
      });
    };
    document.addEventListener('visibilitychange', onReturn);
    window.addEventListener('focus', onReturn);
    return () => { document.removeEventListener('visibilitychange', onReturn); window.removeEventListener('focus', onReturn); };
  }, []);
  return null;
}
