'use client';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { useCommandPalette } from '@/components/command-palette';

/** The page's one primary action: open the concept search. */
export function SearchButton({ label = 'Search a concept' }: { label?: string }) {
  const { open } = useCommandPalette();
  return (
    <Button size="lg" onClick={open} className="pr-3">
      <Search aria-hidden="true" />
      {label}
      <Kbd className="ml-2 border-signal-ink/30 bg-signal-edge text-signal-ink">/</Kbd>
    </Button>
  );
}
