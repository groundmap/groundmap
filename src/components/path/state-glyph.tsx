import { cn } from '@/lib/utils';
import type { NodeState } from '@/lib/graph';

/** Shape carries the state, so colour is never the only signal: a filled tick, an open ring, a ringed point. */
export function StateGlyph({ state, className }: { state: NodeState; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn('size-4 shrink-0', className)}>
      {state === 'known' && (
        <>
          <circle cx="8" cy="8" r="7" className="fill-known" />
          <path d="M4.8 8.2l2.1 2.2 4.3-4.6" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="stroke-paper" />
        </>
      )}
      {state === 'missing' && <circle cx="8" cy="8" r="6.2" fill="none" strokeWidth="1.8" className="stroke-missing" />}
      {state === 'target' && (
        <>
          <circle cx="8" cy="8" r="6.2" fill="none" strokeWidth="1.8" className="stroke-current" />
          <circle cx="8" cy="8" r="2.6" className="fill-current" />
        </>
      )}
    </svg>
  );
}
