'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { useCommandPalette } from '@/components/command-palette';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn, REPO } from '@/lib/utils';


const LINKS = [
  { href: '/docs', label: 'Docs' },
  { href: '/map', label: 'Map' },
  { href: '/explore', label: 'Concepts' },
  { href: '/goals', label: 'Goals' },
  { href: '/contribute', label: 'Contribute' },
];

const item = 'rounded-md px-3 py-1.5 text-[0.9375rem] text-ink-2 transition-colors duration-[var(--dur-micro)] hover:bg-paper-3 hover:text-ink active:bg-rule aria-[current=page]:bg-paper-3 aria-[current=page]:text-ink';

export function SiteHeader({ className }: { className?: string }) {
  const { open } = useCommandPalette();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? 'page' : undefined);
  return (
    <header className={cn('sticky top-0 z-40 border-b border-rule bg-paper', className)}>
      <div className="wrap flex h-14 items-center gap-2 lg:gap-6">
        <Link href="/" aria-label="Groundmap home" className="-ml-1 rounded-md px-1 py-1 transition-colors hover:bg-paper-3">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-0.5 md:flex">
          {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={current(l.href)} className={item}>{l.label}</Link>)}
          <a href={REPO} className={item}>GitHub</a>
        </nav>
        <button
          type="button"
          onClick={open}
          aria-label="Search docs and concepts"
          className="ml-auto flex h-9 items-center gap-2 rounded-md border border-rule-2 bg-paper-2 px-2.5 text-left text-[0.9375rem] text-ink-3 transition-[border-color,background-color] duration-[var(--dur-micro)] hover:border-ink-3 hover:text-ink-2 active:bg-paper-3 sm:w-56 lg:w-64"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="hidden truncate sm:inline">Search</span>
          <Kbd className="ml-auto hidden sm:inline-flex">/</Kbd>
        </button>
        <ThemeToggle />
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open the menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <Menu />
        </Button>
      </div>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="right" className="w-72 gap-0">
          <SheetHeader className="border-b border-rule px-5 py-4">
            <SheetTitle className="text-base font-medium">Menu</SheetTitle>
          </SheetHeader>
          <nav aria-label="Main" className="grid gap-0.5 p-3">
            {LINKS.map(l => (
              <Link key={l.href} href={l.href} aria-current={current(l.href)} onClick={() => setMenu(false)} className={cn(item, 'flex min-h-11 items-center text-base')}>
                {l.label}
              </Link>
            ))}
            <a href={REPO} className={cn(item, 'flex min-h-11 items-center text-base')}>GitHub</a>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
