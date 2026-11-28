'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { useCommandPalette } from '@/components/command-palette';
import { Kbd } from '@/components/ui/kbd';
import { cn } from '@/lib/utils';

export const REPO = 'https://github.com/groundmap/groundmap';

const LINKS = [
  { href: '/docs', label: 'Docs' },
  { href: '/map', label: 'Map' },
  { href: '/explore', label: 'Explore' },
  { href: '/goals', label: 'Goals' },
  { href: '/contribute', label: 'Contribute' },
];

export function SiteHeader({ className }: { className?: string }) {
  const { open } = useCommandPalette();
  const path = usePathname();
  return (
    <header className={cn('sticky top-0 z-[300] border-b border-rule bg-paper', className)}>
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="Groundmap home" className="-ml-1.5 rounded-lg px-1.5 py-1 hover:bg-paper-2 active:bg-paper-3">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={path.startsWith(l.href) ? 'page' : undefined}
              className="rounded-md px-3 py-2 text-[0.9375rem] text-ink-2 hover:bg-paper-2 hover:text-ink active:bg-paper-3 aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-signal aria-[current=page]:underline-offset-[6px]"
            >
              {l.label}
            </Link>
          ))}
          <a href={REPO} className="rounded-md px-3 py-2 text-[0.9375rem] text-ink-2 hover:bg-paper-2 hover:text-ink active:bg-paper-3">
            GitHub
          </a>
        </nav>
        <button
          type="button"
          onClick={open}
          className="ml-auto flex h-10 w-full max-w-72 items-center gap-2.5 rounded-lg border border-rule-2 bg-paper-2 px-3 text-left text-[0.9375rem] text-ink-3 transition-[border-color,background-color] duration-150 hover:border-ink-3 hover:bg-paper active:bg-paper-3 sm:w-72"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Search concepts</span>
          <Kbd className="ml-auto hidden sm:inline-flex">/</Kbd>
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}
