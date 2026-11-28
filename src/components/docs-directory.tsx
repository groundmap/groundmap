'use client';
// The docs directory: every official doc set, filterable as you type, with how much of each is mapped.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { REPO } from '@/components/site-header';
import { catalog, conceptsOf, docCategories, plural, techFor, techHref, type DocSet } from '@/lib/data';
import { cn } from '@/lib/utils';

export function DocsDirectory() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return catalog.filter(d => (!cat || d.category === cat) && (!needle || `${d.name} ${d.category} ${d.url}`.toLowerCase().includes(needle)));
  }, [q, cat]);

  return (
    <>
      <div className="mt-10 grid gap-4">
        <label className="relative block max-w-xl">
          <span className="sr-only">Filter doc sets</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Filter: postgres, react, kubernetes…"
            className="h-12 w-full rounded-lg border border-rule-2 bg-paper pr-4 pl-10 text-base text-ink placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Field">
          {[null, ...docCategories].map(c => (
            <button
              key={c ?? 'all'}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className="h-9 rounded-lg border border-rule-2 px-3 text-sm font-medium text-ink-2 hover:border-ink-3 active:bg-paper-3 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {c ?? 'All fields'}
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-3" aria-live="polite">{plural(shown.length, 'doc set')}</p>
      </div>

      <div className="mt-8 grid gap-14">
        {docCategories.filter(c => shown.some(d => d.category === c)).map(c => (
          <section key={c} aria-labelledby={`cat-${c}`} className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id={`cat-${c}`} className="text-title leading-(--text-title--line-height)">{c}</h2>
            <ul className="border-t border-rule">
              {shown.filter(d => d.category === c).map(d => <DocRow key={d.id} d={d} />)}
            </ul>
          </section>
        ))}
        {!shown.length && (
          <p className="text-ink-2">
            Not in the directory yet.{' '}
            <a className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal" href={`${REPO}/issues/new?template=add-source.yml&name=${encodeURIComponent(q)}`}>Propose it</a>
          </p>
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
    <li className="grid gap-x-6 gap-y-1 border-b border-rule py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <a href={d.url} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 font-display text-[1.375rem] leading-tight font-semibold">
          <span className="group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{d.name}</span>
          <ArrowUpRight className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
        </a>
        <p className="truncate font-mono text-xs text-ink-3">{u.host + u.pathname.replace(/\/$/, '')}</p>
      </div>
      <div className={cn('flex flex-wrap items-center gap-3 text-sm', mapped ? 'text-known-ink' : 'text-ink-3')}>
        {mapped ? (
          <Link href={techHref(tech!.id)} className="font-medium underline decoration-known underline-offset-4 hover:decoration-signal">
            {plural(mapped, 'concept')} mapped, open the map
          </Link>
        ) : (
          <>
            <span>Not mapped yet</span>
            <a
              href={`${REPO}/issues/new?template=add-source.yml&name=${encodeURIComponent(d.name)}&url=${encodeURIComponent(d.url)}`}
              className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal"
            >
              Help map it
            </a>
          </>
        )}
      </div>
    </li>
  );
}
