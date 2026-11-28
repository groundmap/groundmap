import { cn } from '@/lib/utils';

/** The Groundmap mark: three steps joined in order, ending on the concept you came for. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6 shrink-0', className)}>
      <rect x="0.5" y="0.5" width="23" height="23" rx="6" className="fill-ink" />
      <path d="M6.5 17.5 12 12l5.5-5.5" fill="none" strokeWidth="1.6" strokeLinecap="round" className="stroke-paper/45" />
      <circle cx="6.5" cy="17.5" r="2" className="fill-paper" />
      <circle cx="12" cy="12" r="2" className="fill-paper" />
      <circle cx="17.5" cy="6.5" r="2.6" className="fill-target" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <Mark />
      <span className="text-[1.0625rem] leading-none font-semibold tracking-[-0.02em] text-ink">Groundmap</span>
    </span>
  );
}
