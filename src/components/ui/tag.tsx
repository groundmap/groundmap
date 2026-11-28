import { cn } from '@/lib/utils';

const TONE = {
  neutral: 'border-rule-2 bg-paper-2 text-ink-2',
  draft: 'border-dashed border-rule-2 bg-paper text-ink-2',
  known: 'border-known/40 bg-known-soft text-known-ink',
  learn: 'border-learn/50 bg-learn-soft text-learn-ink',
  target: 'border-target/40 bg-target-soft text-target',
} as const;

/** A small status label. It carries state only, never decoration. */
export function Tag({ tone = 'neutral', className, children }: { tone?: keyof typeof TONE; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex h-6 shrink-0 items-center gap-1 rounded-sm border px-1.5 text-[0.8125rem] leading-none font-medium whitespace-nowrap', TONE[tone], className)}>
      {children}
    </span>
  );
}
