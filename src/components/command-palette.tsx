'use client';
// The ⌘K / "/" search: every concept (grouped by skill), every doc set, technology, skill and page.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BookOpen, FileText, Flag, HandHelping, Home, Layers, Workflow } from 'lucide-react';
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from '@/components/ui/command';
import { Kbd } from '@/components/ui/kbd';
import { catalog, concepts, hrefOf, nameOf, skillHref, skills, skillsOf, stepsBefore, techFor, techHref, techOf, technologies } from '@/lib/data';
import { useStack } from '@/lib/known';
import { rank } from '@/lib/search';

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const useCommandPalette = () => useContext(Ctx);

function isTyping(t: EventTarget | null) {
  return t instanceof HTMLElement && !!t.closest('input, textarea, select, [contenteditable="true"]');
}

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const open = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setOpen(o => !o); }
      else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(e.target)) { e.preventDefault(); setOpen(true); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const stack = useStack();
  const groups = useMemo(() => {
    const m = new Map<string, typeof concepts>();
    // Your stack first, then everything else.
    const ranked = [...concepts].sort((a, b) => Number(stack.includes(techOf(b.id)?.id ?? '')) - Number(stack.includes(techOf(a.id)?.id ?? '')));
    for (const c of ranked) {
      const skill = skillsOf(c.id)[0]?.name ?? 'Basics';
      m.set(skill, [...(m.get(skill) ?? []), c]);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [stack]);

  const go = (href: string) => { setOpen(false); router.push(href); };

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <CommandDialog
        open={isOpen}
        onOpenChange={setOpen}
        title="Search"
        description="Search docs, concepts, skills and pages."
        className="gap-0 sm:max-w-2xl"
      >
        <Command filter={rank}>
          <CommandInput placeholder="Search docs, concepts and skills" />
          <CommandList className="border-t border-rule">
            <CommandEmpty>Nothing matches yet. Browse the docs directory, or suggest it on GitHub.</CommandEmpty>
            {groups.map(([skill, items]) => (
              <CommandGroup key={skill} heading={skill}>
                {items.map(c => (
                  <CommandItem key={c.id} value={`${c.name}|${c.id}`} keywords={[...(c.aliases ?? []), c.id]} onSelect={() => go(hrefOf(c.id))} className="gap-3">
                    <span className="shrink-0 font-medium text-ink">{nameOf(c.id)}</span>
                    <span className="hidden min-w-0 truncate text-sm text-ink-3 sm:inline">{c.summary}</span>
                    <span className="num ml-auto shrink-0 text-[0.8125rem] text-ink-3">
                      {techOf(c.id)?.name}{stepsBefore(c.id) ? `, ${stepsBefore(c.id)} first` : ''}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
            <CommandSeparator />
            <CommandGroup heading="Official docs">
              {catalog.map(d => (
                <CommandItem
                  key={d.id}
                  value={`${d.name}|doc ${d.id}`}
                  keywords={[d.category]}
                  onSelect={() => { const t = techFor(d.id); if (t) go(techHref(t.id)); else { setOpen(false); window.open(d.url, '_blank', 'noopener'); } }}
                >
                  {techFor(d.id) ? <Layers aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                  {d.name}
                  <span className="ml-auto text-[0.8125rem] text-ink-3">{techFor(d.id) ? 'On the map' : d.category}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Technologies">
              {technologies.map(t => <CommandItem key={t.id} value={`${t.name}|technology`} keywords={['technology']} onSelect={() => go(techHref(t.id))}><Layers aria-hidden="true" />{t.name}</CommandItem>)}
            </CommandGroup>
            <CommandGroup heading="Skills">
              {skills.map(s => <CommandItem key={s.id} value={`${s.name}|skill`} keywords={['skill']} onSelect={() => go(skillHref(s.id))}><BookOpen aria-hidden="true" />{s.name}</CommandItem>)}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Pages">
              <CommandItem value="Docs directory|page" keywords={['official docs', 'doc sets']} onSelect={() => go('/docs')}><FileText aria-hidden="true" />Docs directory</CommandItem>
              <CommandItem value="The whole map|page" keywords={['graph']} onSelect={() => go('/map')}><Workflow aria-hidden="true" />The whole map</CommandItem>
              <CommandItem value="All concepts|page" keywords={['explore']} onSelect={() => go('/explore')}><Layers aria-hidden="true" />All concepts</CommandItem>
              <CommandItem value="Goals|page" onSelect={() => go('/goals')}><Flag aria-hidden="true" />Goals</CommandItem>
              <CommandItem value="Check a step|page" keywords={['contribute']} onSelect={() => go('/contribute')}><HandHelping aria-hidden="true" />Check a step</CommandItem>
              <CommandItem value="Home|page" keywords={['groundmap']} onSelect={() => go('/')}><Home aria-hidden="true" />Home</CommandItem>
            </CommandGroup>
          </CommandList>
          <div className="hidden items-center gap-4 border-t border-rule bg-paper-2 px-4 py-2.5 text-[0.8125rem] text-ink-3 sm:flex">
            <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd>to move</span>
            <span className="flex items-center gap-1.5"><Kbd>Enter</Kbd>to open</span>
            <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd>to close</span>
          </div>
        </Command>
      </CommandDialog>
    </Ctx.Provider>
  );
}
