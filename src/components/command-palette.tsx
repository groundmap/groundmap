'use client';
// The ⌘K / "/" search: every concept, grouped by the universal skill it implements.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Compass, HandHelping } from 'lucide-react';
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from '@/components/ui/command';
import { catalog, concepts, hrefOf, techFor, nameOf, plural, skillHref, skills, skillsOf, stepsBefore, techHref, techOf, technologies } from '@/lib/data';
import { useStack } from '@/lib/known';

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
      const skill = skillsOf(c.id)[0]?.name ?? 'Language basics';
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
        title="Search concepts"
        description="Find a concept and see what to learn before it."
        className="sm:max-w-xl"
      >
        <Command>
        <CommandInput placeholder="Search a concept, e.g. goroutines" />
        <CommandList>
          <CommandEmpty>No concept by that name yet. The map grows one verified edge at a time.</CommandEmpty>
          {groups.map(([skill, items]) => (
            <CommandGroup key={skill} heading={skill}>
              {items.map(c => (
                <CommandItem
                  key={c.id}
                  value={`${c.name} ${c.id}`}
                  keywords={c.aliases}
                  onSelect={() => go(hrefOf(c.id))}
                  className="gap-3 py-2"
                >
                  <span className="font-medium text-ink">{nameOf(c.id)}</span>
                  <span className="shrink-0 text-xs text-ink-3">{techOf(c.id)?.name}</span>
                  <span className="truncate text-ink-3">{c.summary}</span>
                  <span className="num ml-auto shrink-0 text-xs text-ink-3">{plural(stepsBefore(c.id), 'step')} first</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          <CommandSeparator />
          <CommandGroup heading="Doc sets">
            {catalog.map(d => (
              <CommandItem key={d.id} value={`docs ${d.name} ${d.category}`} onSelect={() => { const t = techFor(d.id); if (t) go(techHref(t.id)); else { setOpen(false); window.open(d.url, '_blank', 'noopener'); } }}>
                {d.name}
                <span className="ml-auto text-xs text-ink-3">{techFor(d.id) ? 'Mapped' : d.category}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Technologies">
            {technologies.map(t => <CommandItem key={t.id} value={`technology ${t.name}`} onSelect={() => go(techHref(t.id))}>{t.name}</CommandItem>)}
          </CommandGroup>
          <CommandGroup heading="Universal skills">
            {skills.map(s => <CommandItem key={s.id} value={`skill ${s.name}`} onSelect={() => go(skillHref(s.id))}>{s.name}</CommandItem>)}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Pages">
            <CommandItem value="docs directory every doc set" onSelect={() => go('/docs')}><Compass />Every doc set</CommandItem>
            <CommandItem value="whole map graph" onSelect={() => go('/map')}><Compass />The whole map</CommandItem>
            <CommandItem value="explore all concepts" onSelect={() => go('/explore')}><Compass />Explore every concept</CommandItem>
            <CommandItem value="contribute verify an edge" onSelect={() => go('/contribute')}><HandHelping />Verify an edge</CommandItem>
            <CommandItem value="home about groundmap" onSelect={() => go('/')}><BookOpen />About Groundmap</CommandItem>
          </CommandGroup>
        </CommandList>
        </Command>
      </CommandDialog>
    </Ctx.Provider>
  );
}
