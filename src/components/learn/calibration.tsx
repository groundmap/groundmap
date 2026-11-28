'use client';
// A short first visit: which technologies you work with, then which of their foundations you already use.
// Every path, goal and search ranks your stack first from then on.
import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { conceptsOf, stepsBefore, technologies } from '@/lib/data';
import { isCalibrated, markCalibrated, setLevel, setStack } from '@/lib/known';
import { cn } from '@/lib/utils';

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-[0.9375rem] font-medium transition-[background-color,border-color,color] duration-150',
        on ? 'border-known bg-known text-paper' : 'border-rule-2 bg-paper text-ink hover:border-ink-3 active:bg-paper-3',
      )}
    >
      {on && <Check className="size-4" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Calibration({ defaultTech }: { defaultTech?: string }) {
  const [open, setOpen] = useState(false);
  // With one technology on the map there is nothing to choose, so the stack step is skipped.
  const askStack = technologies.length > 1;
  const [step, setStep] = useState<'stack' | 'foundations'>(askStack ? 'stack' : 'foundations');
  const [stack, setStackPick] = useState<Set<string>>(new Set(defaultTech ? [defaultTech] : technologies.length === 1 ? [technologies[0].id] : []));
  const [picked, setPicked] = useState<Set<string>>(new Set());
  useEffect(() => { if (!isCalibrated()) setOpen(true); }, []);

  const foundations = useMemo(
    () => [...stack].flatMap(t => conceptsOf(t).filter(c => stepsBefore(c.id) === 0).map(c => ({ c, tech: t }))),
    [stack],
  );
  const toggle = (set: Set<string>, id: string) => { const n = new Set(set); if (n.has(id)) n.delete(id); else n.add(id); return n; };

  const close = (save: boolean) => {
    if (save) { setStack([...stack]); picked.forEach(id => setLevel(id, 3)); }
    markCalibrated();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) close(false); }}>
      <DialogContent className="sm:max-w-lg">
        {step === 'stack' ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-[1.75rem] leading-tight">What do you work with?</DialogTitle>
              <DialogDescription className="text-[0.9375rem] text-ink-2">
                Pick every technology you use. Paths, goals and search put them first.
              </DialogDescription>
            </DialogHeader>
            <ul className="flex flex-wrap gap-2 py-2">
              {technologies.map(t => (
                <li key={t.id}><Chip on={stack.has(t.id)} onClick={() => setStackPick(s => toggle(s, t.id))}>{t.name}</Chip></li>
              ))}
            </ul>
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="ghost" onClick={() => close(false)}>Skip for now</Button>
              <Button onClick={() => setStep('foundations')} disabled={!stack.size}>Next</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-[1.75rem] leading-tight">Which of these do you already use?</DialogTitle>
              <DialogDescription className="text-[0.9375rem] text-ink-2">
                Tick the foundations you have written real code with. Every path skips them from now on. You can change this on any step.
              </DialogDescription>
            </DialogHeader>
            <ul className="flex flex-wrap gap-2 py-2">
              {foundations.map(({ c, tech }) => (
                <li key={c.id}>
                  <Chip on={picked.has(c.id)} onClick={() => setPicked(p => toggle(p, c.id))}>
                    {c.name}
                    {stack.size > 1 && <span className="text-xs font-normal opacity-75">{technologies.find(t => t.id === tech)?.name}</span>}
                  </Chip>
                </li>
              ))}
            </ul>
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="ghost" onClick={() => close(true)}>Skip, start from zero</Button>
              <Button onClick={() => close(true)} disabled={!picked.size}>
                {picked.size ? `Save ${picked.size} as used` : 'Save'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
