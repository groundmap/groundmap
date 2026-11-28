'use client';
// A segmented control: a few mutually exclusive options as pressed buttons in one track.
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> { value: T; label: React.ReactNode }

export function Segmented<T extends string>({
  options, value, onChange, label, size = 'default', className,
}: { options: SegmentedOption<T>[]; value: T | null; onChange: (v: T) => void; label: string; size?: 'sm' | 'default'; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex max-w-full gap-0.5 overflow-x-auto rounded-md border border-rule bg-paper-2 p-0.5', className)}>
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-[5px] px-3 font-medium whitespace-nowrap text-ink-3 transition-[background-color,color,box-shadow] duration-[var(--dur-micro)] ease-out hover:text-ink active:bg-paper-3 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_1px_var(--rule-2)] [&_svg]:size-4 [&_svg]:shrink-0',
            size === 'sm' ? 'h-7 text-[0.8125rem]' : 'h-8 text-sm',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
