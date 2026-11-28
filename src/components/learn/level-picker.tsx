'use client';
// Four honest levels instead of a checkbox. A radio group: arrow keys move, the choice is announced.
import { useRef } from 'react';
import { LEVELS, type Level } from '@/lib/learn';
import { cn } from '@/lib/utils';

export function LevelPicker({
  value, onChange, label, compact = false, disabled = false, className,
}: { value: Level; onChange: (l: Level) => void; label: string; compact?: boolean; disabled?: boolean; className?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (from: number, dir: number) => {
    const i = (from + dir + LEVELS.length) % LEVELS.length;
    refs.current[i]?.focus();
    onChange(LEVELS[i].value);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn('grid gap-0.5 rounded-lg border border-rule-2 bg-paper-2 p-0.5', compact ? 'w-fit grid-cols-4' : 'grid-cols-2', className)}
    >
      {LEVELS.map((l, i) => {
        const checked = l.value === value;
        return (
          <button
            key={l.value}
            ref={el => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            disabled={disabled}
            title={l.hint}
            onClick={() => onChange(l.value)}
            onKeyDown={e => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(i, 1); }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(i, -1); }
            }}
            className={cn(
              'rounded-md px-2 text-center font-medium whitespace-nowrap text-ink-3 transition-[background-color,color] duration-150 hover:bg-paper hover:text-ink active:bg-paper-3 disabled:cursor-not-allowed disabled:opacity-55',
              compact ? 'h-8 text-xs' : 'h-10 text-sm',
              checked && l.value >= 2 && 'bg-known text-paper hover:bg-known hover:text-paper',
              checked && l.value === 1 && 'bg-known-wash text-known-ink ring-1 ring-known ring-inset hover:bg-known-wash',
              checked && l.value === 0 && 'bg-paper text-ink shadow-[0_1px_2px_var(--rule-2)] hover:bg-paper',
            )}
          >
            {compact ? ['New', 'Read', 'Explain', 'Used'][i] : l.label}
          </button>
        );
      })}
    </div>
  );
}
