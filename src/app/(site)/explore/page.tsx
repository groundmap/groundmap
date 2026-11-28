import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchButton } from '@/components/search-button';
import { YourLevel, YourPaths } from '@/components/learn/progress';
import { concepts, edgesTo, hrefOf, plural, shortUrl, skills, skillsOf, stats, stepsBefore } from '@/lib/data';
import type { GraphNode } from '@/lib/graph';

export const metadata: Metadata = {
  title: 'Explore every concept',
  description: `All ${stats.concepts} concepts on the map, grouped by the universal skill they implement, each with what to learn first.`,
};

export default function ExplorePage() {
  const grouped = skills
    .map(s => ({ title: s.name, summary: s.summary, items: edgesTo(s.id, 'implements').map(e => concepts.find(c => c.id === e.from)!).filter(Boolean) }))
    .filter(g => g.items.length);
  const basics = concepts.filter(c => !skillsOf(c.id).length);
  if (basics.length) grouped.push({ title: 'Language basics', summary: 'Building blocks without a universal skill of their own yet.', items: basics });

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h1 className="text-(length:--text-section) leading-(--text-section--line-height)">Explore the map</h1>
        <div>
          <p className="max-w-[40ch] text-lead text-ink-2">
            {plural(stats.concepts, 'concept')} in Go so far, grouped by the universal skill each one implements.
          </p>
          <div className="mt-5"><SearchButton /></div>
        </div>
      </div>

      <div className="mt-12"><YourPaths /></div>

      <div className="mt-16 grid gap-16">
        {grouped.map(g => (
          <section key={g.title} aria-labelledby={`g-${g.title}`} className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <h2 id={`g-${g.title}`} className="text-title leading-(--text-title--line-height)">{g.title}</h2>
              <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-ink-3">{g.summary}</p>
            </div>
            <ConceptTable items={g.items} />
          </section>
        ))}
      </div>
    </div>
  );
}

function ConceptTable({ items }: { items: GraphNode[] }) {
  return (
    <table className="w-full border-collapse text-left">
      <thead className="sr-only">
        <tr><th scope="col">Concept</th><th scope="col">What it is</th><th scope="col">Learn first</th></tr>
      </thead>
      <tbody className="border-t border-rule">
        {items.map(c => (
          <tr key={c.id} className="group border-b border-rule align-baseline">
            <td className="w-[38%] py-4 pr-4">
              <Link href={hrefOf(c.id)} className="font-display text-[1.25rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">
                {c.name}
              </Link>
              {c.doc && <p className="mt-1 truncate font-mono text-xs text-ink-3">{shortUrl(c.doc)}</p>}
              <YourLevel id={c.id} className="mt-1 block" />
            </td>
            <td className="hidden py-4 pr-4 text-[0.9375rem] text-ink-2 sm:table-cell">{c.summary}</td>
            <td className="num py-4 text-right text-[0.9375rem] whitespace-nowrap text-ink-2">{plural(stepsBefore(c.id), 'step')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
