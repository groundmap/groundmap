'use client';
// A 20-second first visit: tick the foundations you already use, so the first path is already personal.
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { concepts, stepsBefore } from '@/lib/data';
import { isCalibrated, markCalibrated, setLevel } from '@/lib/known';
import { cn } from '@/lib/utils';

const FOUNDATIONS = concepts.filter(c => stepsBefore(c.id) === 0);

export function Calibration() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  useEffect(() => { if (!isCalibrated()) setOpen(true); }, []);

  const close = (save: boolean) => {
    if (save) picked.forEach(id => setLevel(id, 3));
    markCalibrated();
    setOpen(false);
  };
  const toggle = (id: string) => setPicked(p => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) close(false); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-[1.75rem] leading-tight">Which of these do you already use?</DialogTitle>
          <DialogDescription className="text-[0.9375rem] text-ink-2">
            Tick the foundations you have written real code with. Every path skips them from now on. You can change this on any step.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-wrap gap-2 py-2">
          {FOUNDATIONS.map(c => {
            const on = picked.has(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(c.id)}
                  className={cn(
                    'inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-[0.9375rem] font-medium transition-[background-color,border-color,color] duration-150',
                    on ? 'border-known bg-known text-paper' : 'border-rule-2 bg-paper text-ink hover:border-ink-3 active:bg-paper-3',
                  )}
                >
                  {on && <Check className="size-4" aria-hidden="true" />}
                  {c.name}
                </button>
              </li>
            );
          })}
        </ul>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="ghost" onClick={() => close(false)}>Skip, start from zero</Button>
          <Button onClick={() => close(true)} disabled={!picked.size}>
            {picked.size ? `Save ${picked.size} as used` : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
