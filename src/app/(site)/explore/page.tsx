import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchButton } from '@/components/search-button';
import { ConceptTable } from '@/components/concept-table';
import { YourPaths } from '@/components/learn/progress';
import {
  conceptsOf, graph, implementationsOf, plural, skillHref, skills, slugOf, stats, surveyedTechs, techHref, technologies,
} from '@/lib/data';

export const metadata: Metadata = {
  title: 'All concepts',
  description: 'Every technology, skill and concept on the map, each with what to learn first and a link to the official docs.',
};

export default function ExplorePage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-h1">All concepts</h1>
          <p className="mt-3 max-w-[56ch] text-lead text-ink-2">
            {plural(stats.concepts, 'concept')} with a learning order, each linked to its official doc. On the map so far: {surveyedTechs()}.
          </p>
        </div>
        <SearchButton label="Search concepts" variant="outline" />
      </div>

      <div className="mt-12"><YourPaths /></div>

      {/* The concepts themselves lead; this page is for finding one. */}
      {technologies.map(t => {
        const items = [...conceptsOf(t.id)].sort((a, b) => graph.order[a.id] - graph.order[b.id]);
        if (!items.length) return null;
        return (
          <section key={t.id} aria-labelledby={`all-${slugOf(t.id)}`} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id={`all-${slugOf(t.id)}`} className="text-h2">{t.name}</h2>
              <Link href={techHref(t.id)} className="link text-[0.9375rem] font-medium">See {t.name}’s learning order</Link>
            </div>
            <p className="mt-1.5 text-[0.9375rem] text-ink-3">{plural(items.length, 'concept')}, basics first.</p>
            <div className="mt-4"><ConceptTable items={items} /></div>
          </section>
        );
      })}

      <section aria-labelledby="skills" className="mt-16 border-t border-rule pt-10">
        <h2 id="skills" className="text-h3">Browse by skill</h2>
        <p className="mt-1.5 max-w-[60ch] text-[0.9375rem] text-ink-3">Ideas that exist in every language, each linked to how a technology does it.</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {skills.map(s => (
            <li key={s.id}>
              <Link href={skillHref(s.id)} className="inline-flex h-9 items-center gap-2 rounded-md border border-rule-2 bg-paper px-3 font-medium transition-colors duration-[var(--dur-micro)] hover:border-ink-3 hover:bg-paper-2 active:bg-paper-3">
                {s.name}
                <span className="num text-sm font-normal text-ink-3">{implementationsOf(s.id).reduce((n, g) => n + g.concepts.length, 0)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-12 text-[0.9375rem] text-ink-2">
        Want a learning map for another technology? Any technology with official docs can have one.{' '}
        <Link href="/contribute#add-a-technology" className="link font-medium">Add the next one</Link>
      </p>
    </div>
  );
}
