import { cn } from '@/lib/utils';

/** The Groundmap mark: three contour lines of one hill, seen from above, and the summit you are climbing to. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-7 shrink-0', className)}>
      <g fill="none" strokeWidth="1.7" strokeLinejoin="round" className="stroke-contour-strong">
        <path d="M3.5 21.5C3.5 13.5 10 6 18 5.5c7-.5 11 4 10.5 11-.5 7-6.5 11.5-14 11.5-7 0-11-2-11-6.5Z" />
        <path d="M8.6 20.6c0-5.5 4-10 9.4-10.3 4.5-.3 6.5 2.5 6.2 6.5-.3 4.2-4.2 7-9 7-4 0-6.6-.8-6.6-3.2Z" />
        <path d="M13.4 19.2c0-2.8 2.1-4.8 4.8-4.8 2.2 0 3 1.4 2.7 3.2-.3 2-1.9 3.2-4 3.2-2 0-3.5-.3-3.5-1.6Z" />
      </g>
      <circle cx="17.4" cy="17.7" r="1.75" className="fill-signal" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <Mark />
      <span className="font-display text-[1.375rem] leading-none font-bold tracking-[-0.01em] text-ink">Groundmap</span>
    </span>
  );
}
