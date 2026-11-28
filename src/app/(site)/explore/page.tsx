import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchButton } from '@/components/search-button';
import { ConceptTable } from '@/components/concept-table';
import { YourPaths } from '@/components/learn/progress';
import {
  conceptsOf, graph, implementationsOf, listOf, plural, skillHref, skills, slugOf, stats, surveyedTechs, techHref, technologies,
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
            {plural(stats.concepts, 'concept')} in {technologies.length === 1 ? '1 technology' : `${technologies.length} technologies`}, grouped into {plural(stats.skills, 'skill')}.
          </p>
        </div>
        <SearchButton label="Search concepts" variant="outline" />
      </div>

      <div className="mt-12"><YourPaths /></div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="techs">
          <h2 id="techs" className="text-h3">Technologies</h2>
          <ul className="mt-3 overflow-clip rounded-xl border border-rule bg-paper">
            {technologies.map(t => (
              <li key={t.id} className="border-b border-rule last:border-b-0">
                <Link href={techHref(t.id)} className="group flex min-h-14 items-center gap-4 px-4 transition-colors hover:bg-paper-2 active:bg-paper-3">
                  <span className="font-medium group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{t.name}</span>
                  <span className="num ml-auto text-sm text-ink-3">{plural(conceptsOf(t.id).length, 'concept')}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-ink-3">
            On the map so far: {surveyedTechs()}. <Link href="/contribute#add-a-technology" className="link font-medium">Add a technology</Link>
          </p>
        </section>
        <section aria-labelledby="skills">
          <h2 id="skills" className="text-h3">Skills</h2>
          <ul className="mt-3 overflow-clip rounded-xl border border-rule bg-paper">
            {skills.map(s => {
              const impl = implementationsOf(s.id);
              return (
                <li key={s.id} className="border-b border-rule last:border-b-0">
                  <Link href={skillHref(s.id)} className="group flex min-h-14 items-center gap-4 px-4 transition-colors hover:bg-paper-2 active:bg-paper-3">
                    <span className="font-medium group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{s.name}</span>
                    <span className="ml-auto text-right text-sm text-ink-3">{impl.length ? `In ${listOf(impl.map(g => g.tech.name))}` : 'Not mapped yet'}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {technologies.map(t => {
        const items = [...conceptsOf(t.id)].sort((a, b) => graph.order[a.id] - graph.order[b.id]);
        if (!items.length) return null;
        return (
          <section key={t.id} aria-labelledby={`all-${slugOf(t.id)}`} className="mt-16 grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-10">
            <div>
              <h2 id={`all-${slugOf(t.id)}`} className="text-h3">Every {t.name} concept</h2>
              <p className="mt-1.5 max-w-[32ch] text-[0.9375rem] text-ink-3">In learning order, basics first.</p>
              <Link href={techHref(t.id)} className="link mt-3 inline-block text-[0.9375rem] font-medium">Open {t.name}</Link>
            </div>
            <ConceptTable items={items} />
          </section>
        );
      })}
    </div>
  );
}
