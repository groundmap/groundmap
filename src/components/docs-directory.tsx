'use client';
// The docs directory: every official doc set, filterable as you type, grouped by field.
// Each set links to its source; a set with a learning map says so, and nothing else repeats per row.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { REPO } from '@/lib/utils';
import { Segmented } from '@/components/ui/segmented';
import { catalog, conceptsOf, docCategories, plural, surveyedTechs, techFor, techHref, type DocSet } from '@/lib/data';

export function DocsDirectory() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return catalog.filter(d => (cat === 'all' || d.category === cat) && (!needle || `${d.name} ${d.category} ${d.url}`.toLowerCase().includes(needle)));
  }, [q, cat]);

  return (
    <>
      <div className="mt-10 grid grid-cols-1 gap-4">
        <label className="relative block max-w-xl">
          <span className="sr-only">Filter the docs</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Filter by name, for example postgres or react"
            className="h-11 w-full rounded-md border border-rule-2 bg-paper pr-4 pl-10 text-base text-ink transition-[border-color] duration-[var(--dur-micro)] placeholder:text-ink-3 hover:border-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </label>
        <Segmented
          label="Field"
          value={cat}
          onChange={setCat}
          options={[
            { value: 'all', label: <>All<span className="num text-ink-3">{catalog.length}</span></> },
            ...docCategories.map(c => ({ value: c, label: <>{c}<span className="num text-ink-3">{catalog.filter(d => d.category === c).length}</span></> })),
          ]}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-y border-rule py-3 text-sm">
        <p className="text-ink-3" aria-live="polite">{q || cat !== 'all' ? `${plural(shown.length, 'doc set')} shown` : plural(shown.length, 'doc set')}</p>
        <p className="text-ink-2">
          Learning maps so far: {surveyedTechs()}.{' '}
          <a href={`${REPO}/issues/new?template=add-source.yml`} className="link font-medium">Suggest the next one</a>
        </p>
      </div>

      <div className="mt-10 grid gap-12">
        {docCategories.filter(c => shown.some(d => d.category === c)).map(c => {
          const sets = shown.filter(d => d.category === c);
          return (
            <section key={c} aria-labelledby={`cat-${c}`}>
              <h2 id={`cat-${c}`} className="flex items-baseline gap-2.5 text-h3">
                {c}
                <span className="num text-sm font-normal text-ink-3">{sets.length}</span>
              </h2>
              <ul className="mt-3 grid grid-cols-1 gap-px overflow-clip rounded-xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
                {sets.map(d => <DocCell key={d.id} d={d} />)}
                {/* Fill the last row, so the grid never shows empty grey cells. */}
                {Array.from({ length: (3 - (sets.length % 3)) % 3 }, (_, i) => <li key={`f${i}`} aria-hidden="true" className="hidden bg-paper lg:block" />)}
                {sets.length % 2 === 1 && <li aria-hidden="true" className="hidden bg-paper sm:block lg:hidden" />}
              </ul>
            </section>
          );
        })}
        {!shown.length && (
          <div className="rounded-xl border border-dashed border-rule-2 p-8 text-center">
            <p className="font-medium">No doc set matches “{q}”.</p>
            <p className="mt-1 text-[0.9375rem] text-ink-2">
              <a className="link font-medium" href={`${REPO}/issues/new?template=add-source.yml&name=${encodeURIComponent(q)}`}>Suggest adding it</a>, or clear the filter.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

function DocCell({ d }: { d: DocSet }) {
  const tech = techFor(d.id);
  const mapped = tech ? conceptsOf(tech.id).length : 0;
  const u = new URL(d.url);
  return (
    <li className="relative flex min-h-20 flex-col justify-center gap-0.5 bg-paper px-4 py-3 transition-colors duration-[var(--dur-micro)] has-[a:hover]:bg-paper-2">
      <a href={d.url} target="_blank" rel="noopener" className="group inline-flex w-fit items-center gap-1.5 font-medium after:absolute after:inset-0">
        <span className="group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{d.name}</span>
        <ArrowUpRight className="size-3.5 shrink-0 text-ink-3" aria-hidden="true" />
        <span className="sr-only">, opens in a new tab</span>
      </a>
      <p className="truncate font-mono text-[0.8125rem] text-ink-3">{u.host + u.pathname.replace(/\/$/, '')}</p>
      {mapped > 0 && (
        <Link href={techHref(tech!.id)} className="relative z-10 mt-1.5 inline-flex h-6 w-fit items-center gap-1 rounded-sm border border-known/40 bg-known-soft px-1.5 text-[0.8125rem] font-medium text-known-ink transition-colors hover:border-known">
          Learning map, {plural(mapped, 'concept')}
        </Link>
      )}
    </li>
  );
}
