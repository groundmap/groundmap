import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchButton } from '@/components/search-button';
import { ConceptTable } from '@/components/concept-table';
import { YourPaths } from '@/components/learn/progress';
import {
  conceptsOf, graph, implementationsOf, listOf, plural, skillHref, skills, slugOf, stats, surveyedTechs, techHref, technologies,
} from '@/lib/data';

export const metadata: Metadata = {
  title: 'Explore the map',
  description: `Every technology, universal skill and concept on the map, each with what to learn first and a link to the official docs.`,
};

export default function ExplorePage() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h1 className="text-(length:--text-section) leading-(--text-section--line-height)">Explore the map</h1>
        <div>
          <p className="max-w-[44ch] text-lead text-ink-2">
            {plural(stats.concepts, 'concept')} across {technologies.length === 1 ? '1 technology' : `${technologies.length} technologies`}, joined by {plural(stats.skills, 'universal skill')}.
          </p>
          <div className="mt-5"><SearchButton /></div>
        </div>
      </div>

      <div className="mt-12"><YourPaths /></div>

      <div className="mt-16 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="techs">
          <h2 id="techs" className="text-title leading-(--text-title--line-height)">Technologies</h2>
          <ul className="mt-4 border-t border-rule">
            {technologies.map(t => (
              <li key={t.id} className="border-b border-rule">
                <Link href={techHref(t.id)} className="group flex min-h-16 items-center gap-4 py-3">
                  <span className="font-display text-[1.375rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{t.name}</span>
                  <span className="num ml-auto text-sm text-ink-3">{plural(conceptsOf(t.id).length, 'concept')}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-ink-3">
            Surveyed so far: {surveyedTechs()}. <Link href="/contribute#add-a-technology" className="text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">Add a technology</Link>
          </p>
        </section>
        <section aria-labelledby="skills">
          <h2 id="skills" className="text-title leading-(--text-title--line-height)">Universal skills</h2>
          <ul className="mt-4 border-t border-rule">
            {skills.map(s => {
              const impl = implementationsOf(s.id);
              return (
                <li key={s.id} className="border-b border-rule">
                  <Link href={skillHref(s.id)} className="group flex min-h-16 items-center gap-4 py-3">
                    <span className="font-display text-[1.375rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{s.name}</span>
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
          <section key={t.id} aria-labelledby={`all-${slugOf(t.id)}`} className="mt-20 grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <h2 id={`all-${slugOf(t.id)}`} className="text-title leading-(--text-title--line-height)">Every {t.name} concept</h2>
              <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-ink-3">In learning order, foundations first.</p>
              <Link href={techHref(t.id)} className="mt-3 inline-block text-[0.9375rem] font-medium underline decoration-rule-2 underline-offset-4 hover:decoration-signal">Open the {t.name} map</Link>
            </div>
            <ConceptTable items={items} />
          </section>
        );
      })}
    </div>
  );
}
