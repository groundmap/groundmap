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
  return { title: t.name, description: `${plural(conceptsOf(t.id).length, 'concept')} in ${t.name}, each with what to learn first and a link to the official docs.` };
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
    <div className="wrap py-12 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1 className="text-h1">{t.name}</h1>
          <p className="mt-3 max-w-[52ch] text-lead text-ink-2">{t.summary}</p>
          <div className="mt-6"><SearchButton label={`Search ${t.name}`} variant="outline" /></div>
        </div>
        <dl className="grid grid-cols-2 overflow-clip rounded-xl border border-rule bg-paper">
          <div className="border-r border-b border-rule p-4">
            <dt className="text-sm text-ink-3">Concepts</dt>
            <dd className="num mt-1 text-[1.75rem] leading-none font-medium tracking-[-0.02em]">{items.length}</dd>
          </div>
          <div className="border-b border-rule p-4">
            <dt className="text-sm text-ink-3">Steps checked by a person</dt>
            <dd className="num mt-1 text-[1.75rem] leading-none font-medium tracking-[-0.02em]">{verified}<span className="text-ink-3"> of {requires.length}</span></dd>
          </div>
          {t.doc && (
            <div className="col-span-2 p-4">
              <dt className="text-sm text-ink-3">Official docs</dt>
              <dd className="mt-1 min-w-0">
                <a href={t.doc} className="inline-flex max-w-full items-center gap-1 font-mono text-sm text-ink transition-colors hover:text-target">
                  <span className="truncate">{shortUrl(t.doc)}</span>
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>

      {foundations.length > 0 && (
        <section aria-labelledby="foundations" className="mt-14">
          <h2 id="foundations" className="text-h3">Start here</h2>
          <p className="mt-1.5 max-w-[60ch] text-[0.9375rem] text-ink-3">Nothing to learn before these. Every other {t.name} concept builds on them.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {foundations.map(c => (
              <li key={c.id}>
                <Link href={hrefOf(c.id)} className="inline-flex h-9 items-center rounded-md border border-rule-2 bg-paper px-3 font-medium transition-colors hover:border-ink-3 hover:bg-paper-2 active:bg-paper-3">{c.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-14 grid gap-12">
        {bySkill.map(g => (
          <section key={g.skill.id} aria-labelledby={`k-${slugOf(g.skill.id)}`} className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-10">
            <div>
              <h2 id={`k-${slugOf(g.skill.id)}`} className="text-h3">
                <Link href={skillHref(g.skill.id)} className="rounded-sm hover:underline hover:decoration-target hover:underline-offset-4">{g.skill.name}</Link>
              </h2>
              <p className="mt-1.5 max-w-[32ch] text-[0.9375rem] text-ink-3">{g.skill.summary}</p>
            </div>
            <ConceptTable items={g.items} />
          </section>
        ))}
        {unskilled.length > 0 && (
          <section aria-labelledby="basics" className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-10">
            <div>
              <h2 id="basics" className="text-h3">{t.name} basics</h2>
              <p className="mt-1.5 max-w-[32ch] text-[0.9375rem] text-ink-3">Building blocks that are not part of a skill yet.</p>
            </div>
            <ConceptTable items={unskilled} />
          </section>
        )}
      </div>

      {goalIds.length > 0 && (
        <p className="mt-14 border-t border-rule pt-6 text-[0.9375rem] text-ink-2">
          {t.name} covers part of{' '}
          {goalIds.map((g, i) => (
            <span key={g}>{i > 0 && ', '}<Link href={`${goalHref(g)}?stack=${slugOf(t.id)}`} className="link font-medium">{node(g)?.name}</Link></span>
          ))}.
        </p>
      )}
    </div>
  );
}
