import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { ConceptTable } from '@/components/concept-table';
import { SearchButton } from '@/components/search-button';
import {
  conceptsOf, edgesTo, goalHref, goalsOf, graph, hrefOf, node, plural, shortUrl, skillHref, skills, skillsOf, slugOf, stepsBefore, technologies,
} from '@/lib/data';

type Params = { tech: string };

// One home per technology. Everything on it is computed from the graph, so a new technology gets this page for free.
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return technologies.map(t => ({ tech: slugOf(t.id) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const t = node(`tech/${(await params).tech}`);
  if (!t) return {};
  return { title: `${t.name}: the map`, description: `${plural(conceptsOf(t.id).length, 'concept')} in ${t.name}, each with what to learn first and a link to the official docs.` };
}

export default async function TechPage({ params }: { params: Promise<Params> }) {
  const t = node(`tech/${(await params).tech}`);
  if (!t || t.type !== 'technology') notFound();
  const items = conceptsOf(t.id);
  const ids = new Set(items.map(c => c.id));
  const foundations = items.filter(c => stepsBefore(c.id) === 0);
  const requires = graph.edges.filter(e => e.type === 'requires' && ids.has(e.from));
  const verified = requires.filter(e => e.status === 'verified').length;
  const bySkill = skills
    .map(s => ({ skill: s, items: edgesTo(s.id, 'implements').map(e => e.from).filter(id => ids.has(id)).map(id => node(id)!) }))
    .filter(g => g.items.length);
  const unskilled = items.filter(c => !skillsOf(c.id).length);
  const goalIds = [...new Set(bySkill.flatMap(g => goalsOf(g.skill.id)))];

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1 className="text-(length:--text-section) leading-(--text-section--line-height)">{t.name}</h1>
          <p className="mt-4 max-w-[44ch] text-lead text-ink-2">{t.summary}</p>
          <div className="mt-6"><SearchButton label={`Search ${t.name} concepts`} /></div>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-rule pt-6 text-[0.9375rem]">
          <div><dt className="text-ink-3">Concepts mapped</dt><dd className="num font-display text-[2rem] leading-tight font-semibold">{items.length}</dd></div>
          <div><dt className="text-ink-3">Prerequisites verified</dt><dd className="num font-display text-[2rem] leading-tight font-semibold">{verified} <span className="text-ink-3">of {requires.length}</span></dd></div>
          {t.doc && (
            <div className="col-span-2">
              <dt className="text-ink-3">Source</dt>
              <dd><a href={t.doc} className="inline-flex items-center gap-1 font-mono text-sm underline decoration-rule-2 underline-offset-4 hover:decoration-signal">{shortUrl(t.doc)}<ArrowUpRight className="size-3.5" aria-hidden="true" /></a></dd>
            </div>
          )}
        </dl>
      </div>

      {foundations.length > 0 && (
        <section aria-labelledby="foundations" className="mt-16">
          <h2 id="foundations" className="text-title leading-(--text-title--line-height)">Start from the ground</h2>
          <p className="mt-2 max-w-[52ch] text-[0.9375rem] text-ink-3">Nothing to learn before these. Every other {t.name} concept builds on them.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {foundations.map(c => (
              <li key={c.id}><Link href={hrefOf(c.id)} className="inline-flex min-h-10 items-center rounded-lg border border-rule-2 bg-paper px-3 font-medium hover:border-ink-3 active:bg-paper-3">{c.name}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-16 grid gap-14">
        {bySkill.map(g => (
          <section key={g.skill.id} aria-labelledby={`k-${slugOf(g.skill.id)}`} className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <h2 id={`k-${slugOf(g.skill.id)}`} className="text-title leading-(--text-title--line-height)">
                <Link href={skillHref(g.skill.id)} className="hover:underline hover:decoration-signal hover:underline-offset-4">{g.skill.name}</Link>
              </h2>
              <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-ink-3">{g.skill.summary}</p>
            </div>
            <ConceptTable items={g.items} />
          </section>
        ))}
        {unskilled.length > 0 && (
          <section aria-labelledby="basics" className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <h2 id="basics" className="text-title leading-(--text-title--line-height)">{t.name} basics</h2>
              <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-ink-3">Building blocks without a universal skill of their own yet.</p>
            </div>
            <ConceptTable items={unskilled} />
          </section>
        )}
      </div>

      {goalIds.length > 0 && (
        <p className="mt-16 text-[0.9375rem] text-ink-2">
          {t.name} covers part of{' '}
          {goalIds.map((g, i) => (
            <span key={g}>{i > 0 && ', '}<Link href={`${goalHref(g)}?stack=${slugOf(t.id)}`} className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">{node(g)?.name}</Link></span>
          ))}.
        </p>
      )}
    </div>
  );
}
