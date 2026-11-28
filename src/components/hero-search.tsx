'use client';
// The landing page's search: every official doc set, concept and skill, filtered as you type.
// It is the product on the first screen, so a visitor sees what Groundmap does by using it.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BookOpen, Layers, Search, Workflow } from 'lucide-react';
import { Command as CommandPrimitive } from 'cmdk';
import { catalog, concepts, hrefOf, nameOf, skillHref, skills, stepsBefore, techFor, techHref, techOf } from '@/lib/data';
import { rank } from '@/lib/search';

// Examples to try, not a popularity ranking: mapped concepts first, then a few doc sets from other fields.
const TRY_CONCEPTS = ['go/goroutines', 'go/channels', 'go/database-sql'];
const TRY_DOCS = ['react', 'postgresql', 'kubernetes'].flatMap(id => catalog.filter(d => d.id === id));

const item = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[0.9375rem] text-ink outline-none data-[selected=true]:bg-paper-3 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-3';
const heading = '**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pt-3 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-[0.8125rem] **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-ink-3';

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const openDocSet = (id: string, url: string) => {
    const t = techFor(id);
    if (t) router.push(techHref(t.id)); else window.open(url, '_blank', 'noopener');
  };

  return (
    <CommandPrimitive filter={rank} label="Search official docs and concepts" className="overflow-clip rounded-xl border border-rule bg-paper shadow-[var(--shadow-pop)]">
      <div className="flex items-center gap-3 border-b border-rule px-4">
        <Search className="size-5 shrink-0 text-ink-3" aria-hidden="true" />
        <CommandPrimitive.Input
          value={q}
          onValueChange={setQ}
          placeholder="What are you stuck on?"
          className="h-14 w-full bg-transparent text-[1.0625rem] text-ink outline-none placeholder:text-ink-3"
        />
      </div>
      {q.trim() ? (
        <CommandPrimitive.List className="max-h-80 overflow-y-auto p-1.5">
          <CommandPrimitive.Empty className="px-3 py-6 text-center text-[0.9375rem] text-ink-2">
            Not in the directory yet. Try a technology name, like Postgres or React.
          </CommandPrimitive.Empty>
          <CommandPrimitive.Group heading="Concepts" className={heading}>
            {concepts.map(c => (
              <CommandPrimitive.Item key={c.id} value={`${c.name}|${c.id}`} keywords={[...(c.aliases ?? []), c.id]} onSelect={() => router.push(hrefOf(c.id))} className={item}>
                <Workflow aria-hidden="true" />
                <span className="font-medium">{c.name}</span>
                <span className="ml-auto shrink-0 text-[0.8125rem] text-ink-3">
                  {techOf(c.id)?.name}{stepsBefore(c.id) ? `, ${stepsBefore(c.id)} to learn first` : ''}
                </span>
              </CommandPrimitive.Item>
            ))}
          </CommandPrimitive.Group>
          <CommandPrimitive.Group heading="Official docs" className={heading}>
            {catalog.map(d => (
              <CommandPrimitive.Item key={d.id} value={`${d.name}|doc ${d.id}`} keywords={[d.category]} onSelect={() => openDocSet(d.id, d.url)} className={item}>
                {techFor(d.id) ? <Layers aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                <span className="font-medium">{d.name}</span>
                <span className="ml-auto shrink-0 text-[0.8125rem] text-ink-3">{techFor(d.id) ? 'Has a learning map' : d.category}</span>
              </CommandPrimitive.Item>
            ))}
          </CommandPrimitive.Group>
          <CommandPrimitive.Group heading="Skills" className={heading}>
            {skills.map(s => (
              <CommandPrimitive.Item key={s.id} value={`${s.name}|skill`} onSelect={() => router.push(skillHref(s.id))} className={item}>
                <BookOpen aria-hidden="true" />
                <span className="font-medium">{s.name}</span>
              </CommandPrimitive.Item>
            ))}
          </CommandPrimitive.Group>
        </CommandPrimitive.List>
      ) : (
        <div className="p-1.5">
          <p className="px-3 pt-2 pb-1 text-[0.8125rem] font-medium text-ink-3">Try one</p>
          <ul>
            {TRY_CONCEPTS.map(id => (
              <li key={id}>
                <button type="button" onClick={() => router.push(hrefOf(id))} className={`${item} w-full text-left hover:bg-paper-3 active:bg-rule`}>
                  <Workflow aria-hidden="true" />
                  <span className="font-medium">{nameOf(id)}</span>
                  <span className="ml-auto shrink-0 text-[0.8125rem] text-ink-3">{techOf(id)?.name}, {stepsBefore(id)} to learn first</span>
                </button>
              </li>
            ))}
            {TRY_DOCS.map(d => (
              <li key={d.id}>
                <button type="button" onClick={() => openDocSet(d.id, d.url)} className={`${item} w-full text-left hover:bg-paper-3 active:bg-rule`}>
                  {techFor(d.id) ? <Layers aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                  <span className="font-medium">{d.name}</span>
                  {!techFor(d.id) && <span className="sr-only">, opens in a new tab</span>}
                  <span className="ml-auto shrink-0 text-[0.8125rem] text-ink-3">{d.category}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </CommandPrimitive>
  );
}
