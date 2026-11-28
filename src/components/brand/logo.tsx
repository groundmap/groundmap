import { cn } from '@/lib/utils';

/**
 * The strata: two full layers of ground, and one block set on top of them, the next step up.
 * The ground is ink; the new block is clay (what you are working towards). `missing` draws the block
 * as a dashed outline: a layer not there yet.
 */
export function Strata({ missing = false, className }: { missing?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 18" aria-hidden="true" className={cn('shrink-0', className)}>
      <rect x="0" y="14" width="24" height="4" rx="1.25" className="fill-ink" />
      <rect x="0" y="8" width="24" height="4" rx="1.25" className="fill-ink" />
      {missing
        ? <rect x="12.6" y="2.6" width="10.8" height="2.8" rx="0.9" fill="none" strokeWidth="1.2" strokeDasharray="2 1.6" className="stroke-learn" />
        : <rect x="12" y="2" width="12" height="4" rx="1.25" className="fill-learn" />}
    </svg>
  );
}

/** The Groundmap mark. */
export function Mark({ className }: { className?: string }) {
  return <Strata className={cn('w-6', className)} />;
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Mark />
      <span className="font-display text-[1.3125rem] leading-none font-medium tracking-[-0.015em] text-ink">Groundmap</span>
    </span>
  );
}
