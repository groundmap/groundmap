'use client';
// The docs directory: every official doc set, filterable as you type, with how much of each is on the map.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { REPO } from '@/lib/utils';
import { Segmented } from '@/components/ui/segmented';
import { Tag } from '@/components/ui/tag';
import { catalog, conceptsOf, docCategories, plural, techFor, techHref, type DocSet } from '@/lib/data';

export function DocsDirectory() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return catalog.filter(d => (cat === 'all' || d.category === cat) && (!needle || `${d.name} ${d.category} ${d.url}`.toLowerCase().includes(needle)));
  }, [q, cat]);

  return (
    <>
      <div className="mt-10 grid gap-4 border-b border-rule pb-6">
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
        <Segmented label="Field" value={cat} onChange={setCat} options={[{ value: 'all', label: 'All fields' }, ...docCategories.map(c => ({ value: c, label: c }))]} />
        <p className="text-sm text-ink-3" aria-live="polite">{plural(shown.length, 'doc set')}</p>
      </div>

      <div className="mt-10 grid gap-12">
        {docCategories.filter(c => shown.some(d => d.category === c)).map(c => (
          <section key={c} aria-labelledby={`cat-${c}`} className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-10">
            <h2 id={`cat-${c}`} className="text-h3 lg:pt-3">{c}</h2>
            <ul className="overflow-clip rounded-xl border border-rule bg-paper">
              {shown.filter(d => d.category === c).map(d => <DocRow key={d.id} d={d} />)}
            </ul>
          </section>
        ))}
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

function DocRow({ d }: { d: DocSet }) {
  const tech = techFor(d.id);
  const mapped = tech ? conceptsOf(tech.id).length : 0;
  const u = new URL(d.url);
  return (
    <li className="grid gap-x-6 gap-y-2 border-b border-rule px-4 py-3.5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <a href={d.url} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 font-medium">
          <span className="group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{d.name}</span>
          <ArrowUpRight className="size-3.5 shrink-0 text-ink-3" aria-hidden="true" />
        </a>
        <p className="truncate font-mono text-[0.8125rem] text-ink-3">{u.host + u.pathname.replace(/\/$/, '')}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {mapped ? (
          <Link href={techHref(tech!.id)} className="inline-flex items-center gap-2 rounded-sm">
            <Tag tone="known">{plural(mapped, 'concept')} mapped</Tag>
            <span className="link font-medium">Open</span>
          </Link>
        ) : (
          <>
            <span className="text-ink-3">Not mapped yet</span>
            <a
              href={`${REPO}/issues/new?template=add-source.yml&name=${encodeURIComponent(d.name)}&url=${encodeURIComponent(d.url)}`}
              className="link font-medium"
            >
              Help map it
            </a>
          </>
        )}
      </div>
    </li>
  );
}
