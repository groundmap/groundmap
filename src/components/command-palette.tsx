'use client';
// Search from anywhere (Ctrl K, ⌘K or /): every concept, doc set, technology, skill and page.
// Empty, it offers a short start (recent, starting points, pages); typed into, it ranks by name.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BookOpen, FileText, Flag, HandHelping, History, Home, Layers, Workflow } from 'lucide-react';
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from '@/components/ui/command';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { catalog, concepts, hrefOf, nameOf, node, skillHref, skills, skillsOf, stepsBefore, techFor, techHref, techOf, technologies } from '@/lib/data';
import { useRecent, useStack } from '@/lib/known';
import { rank } from '@/lib/search';
import { cn } from '@/lib/utils';

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const useCommandPalette = () => useContext(Ctx);

function isTyping(t: EventTarget | null) {
  return t instanceof HTMLElement && !!t.closest('input, textarea, select, [contenteditable="true"]');
}

/** The shortcut as this platform writes it: ⌘ K on Apple devices, Ctrl K elsewhere. */
export function SearchShortcut({ className, keyClassName }: { className?: string; keyClassName?: string }) {
  const [mod, setMod] = useState('Ctrl');
  useEffect(() => { if (/Mac|iPhone|iPad/.test(navigator.platform)) setMod('⌘'); }, []);
  return (
    <KbdGroup className={className}>
      <Kbd className={keyClassName}>{mod}</Kbd>
      <Kbd className={keyClassName}>K</Kbd>
    </KbdGroup>
  );
}

// Every row is the same grid: a 16px icon, the text (one or two lines), and right-aligned meta.
const ROW = 'grid! grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3! rounded-md! px-3! py-2! data-selected:bg-paper-3 [&>svg]:text-ink-3 data-selected:[&>svg]:text-ink';
const META = 'text-[0.8125rem] whitespace-nowrap text-ink-3';
const GROUP = 'px-2 pb-1 **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pt-3 **:[[cmdk-group-heading]]:pb-1.5';

const PAGES = [
  { href: '/docs', label: 'Docs directory', keywords: ['official docs', 'doc sets'], icon: FileText },
  { href: '/explore', label: 'All concepts', keywords: ['explore'], icon: Layers },
  { href: '/map', label: 'The whole map', keywords: ['graph'], icon: Workflow },
  { href: '/goals', label: 'Goals', keywords: [], icon: Flag },
  { href: '/contribute', label: 'Check a step', keywords: ['contribute'], icon: HandHelping },
  { href: '/', label: 'Home', keywords: ['groundmap'], icon: Home },
];

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [q, setQ] = useState('');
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
  // A fresh start each time it opens.
  useEffect(() => { if (!isOpen) setQ(''); }, [isOpen]);

  const stack = useStack();
  const recent = useRecent().filter(r => node(r.id)).slice(0, 3);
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
  const starts = useMemo(() => concepts.filter(c => stepsBefore(c.id) === 0).slice(0, 4), []);

  const go = (href: string) => { setOpen(false); router.push(href); };
  const openDocSet = (id: string, url: string) => {
    const t = techFor(id);
    if (t) go(techHref(t.id)); else { setOpen(false); window.open(url, '_blank', 'noopener'); }
  };

  const conceptRow = (id: string, value: string, keywords?: string[]) => (
    <CommandItem key={value} value={value} keywords={keywords} onSelect={() => go(hrefOf(id))} className={ROW}>
      <Workflow aria-hidden="true" />
      <span className="min-w-0">
        <span className="block truncate font-medium text-ink">{nameOf(id)}</span>
        <span className="block truncate text-[0.8125rem] text-ink-3">{node(id)?.summary}</span>
      </span>
      <span className={META}>{techOf(id)?.name}{stepsBefore(id) ? `, ${stepsBefore(id)} first` : ''}</span>
    </CommandItem>
  );

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <CommandDialog
        open={isOpen}
        onOpenChange={setOpen}
        title="Search"
        description="Search docs, concepts, skills and pages."
        className="gap-0 sm:max-w-[40rem]"
      >
        <Command filter={rank} className="p-0!">
          <CommandInput
            value={q}
            onValueChange={setQ}
            placeholder="Search docs, concepts and skills"
            trailing={<Kbd className="hidden sm:inline-flex">Esc</Kbd>}
          />
          <CommandList className="min-h-0 flex-1 max-h-[min(64dvh,30rem)]! py-1">
            <CommandEmpty>
              <span className="block font-medium text-ink">Nothing matches “{q}” yet.</span>
              <span className="mt-1 block">Try a technology name, like Postgres or React, or browse the docs directory.</span>
            </CommandEmpty>

            {q.trim() ? (
              <>
                {groups.map(([skill, items]) => (
                  <CommandGroup key={skill} heading={skill} className={GROUP}>
                    {/* Match on the name and its aliases only, so "go" does not match every go/ id. */}
                    {items.map(c => conceptRow(c.id, `${c.name}|${c.id}`, c.aliases))}
                  </CommandGroup>
                ))}
                <CommandGroup heading="Official docs" className={GROUP}>
                  {catalog.map(d => (
                    <CommandItem key={d.id} value={`${d.name}|doc ${d.id}`} keywords={[d.category]} onSelect={() => openDocSet(d.id, d.url)} className={ROW}>
                      {techFor(d.id) ? <Layers aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                      <span className="truncate font-medium text-ink">{d.name}</span>
                      <span className={META}>{techFor(d.id) ? 'Learning map' : d.category}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandGroup heading="Technologies and skills" className={GROUP}>
                  {technologies.map(t => (
                    <CommandItem key={t.id} value={`${t.name}|technology`} onSelect={() => go(techHref(t.id))} className={ROW}>
                      <Layers aria-hidden="true" /><span className="truncate font-medium text-ink">{t.name}</span><span className={META}>Technology</span>
                    </CommandItem>
                  ))}
                  {skills.map(s => (
                    <CommandItem key={s.id} value={`${s.name}|skill`} onSelect={() => go(skillHref(s.id))} className={ROW}>
                      <BookOpen aria-hidden="true" /><span className="truncate font-medium text-ink">{s.name}</span><span className={META}>Skill</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            ) : (
              <>
                {recent.length > 0 && (
                  <CommandGroup heading="Recent" className={GROUP}>
                    {recent.map(r => (
                      <CommandItem key={r.id} value={`${nameOf(r.id)}|recent ${r.id}`} onSelect={() => go(hrefOf(r.id))} className={ROW}>
                        <History aria-hidden="true" />
                        <span className="truncate font-medium text-ink">{nameOf(r.id)}</span>
                        <span className={META}>{techOf(r.id)?.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                <CommandGroup heading="Good places to start" className={GROUP}>
                  {starts.map(c => conceptRow(c.id, `${c.name}|start ${c.id}`))}
                </CommandGroup>
              </>
            )}

            <CommandGroup heading="Pages" className={cn(GROUP, 'pb-2')}>
              {PAGES.map(p => (
                <CommandItem key={p.href} value={`${p.label}|page`} keywords={p.keywords} onSelect={() => go(p.href)} className={ROW}>
                  <p.icon aria-hidden="true" /><span className="truncate font-medium text-ink">{p.label}</span><span />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          <div className="hidden items-center gap-5 border-t border-rule bg-paper-2 px-4 py-2.5 text-[0.8125rem] text-ink-3 sm:flex">
            <span className="flex items-center gap-1.5"><KbdGroup><Kbd>↑</Kbd><Kbd>↓</Kbd></KbdGroup>to move</span>
            <span className="flex items-center gap-1.5"><Kbd>Enter</Kbd>to open</span>
            <span className="ml-auto flex items-center gap-1.5"><SearchShortcut />to open from anywhere</span>
          </div>
        </Command>
      </CommandDialog>
    </Ctx.Provider>
  );
}
