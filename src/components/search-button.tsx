'use client';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchShortcut, useCommandPalette } from '@/components/command-palette';
import { cn } from '@/lib/utils';

/** Opens the search over every doc set and concept. Primary on the landing page, outline elsewhere. */
export function SearchButton({ label = 'Search docs and concepts', variant = 'default', className }: { label?: string; variant?: 'default' | 'outline'; className?: string }) {
  const { open } = useCommandPalette();
  return (
    <Button size="lg" variant={variant} onClick={open} className={cn('pr-3', className)}>
      <Search aria-hidden="true" />
      {label}
      <SearchShortcut className="ml-1.5 hidden sm:inline-flex" keyClassName={variant === 'default' ? 'border-paper/25! bg-transparent! text-paper/75!' : undefined} />
    </Button>
  );
}
