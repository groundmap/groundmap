import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { StageBoard } from '@/components/learn/stage-board';
import { SearchButton } from '@/components/search-button';
import { buttonVariants } from '@/components/ui/button';
import {
  conceptsOf, edgesTo, goalHref, goalsOf, graph, hrefOf, node, plural, shortUrl, skillHref, skills, skillsOf, slugOf, technologies,
} from '@/lib/data';
import { cn } from '@/lib/utils';
import { directRequires } from '@/lib/graph';
import { layered } from '@/lib/layout';

type Params = { tech: string };

// Span for the last card, by its column in a 2- and 3-column grid.
const MD_FILL = ['md:col-span-2', 'md:col-span-1'];
const LG_FILL = ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-1'];

// One home per technology. Everything on it is computed from the graph, so a new technology gets this page for free.
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return technologies.map(t => ({ tech: slugOf(t.id) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const t = node(`tech/${(await params).tech}`);
  if (!t) return {};
  return { title: t.name, description: `${plural(conceptsOf(t.id).length, 'concept')} in ${t.name}, in the order to learn them, each linked to the official docs.` };
}

export default async function TechPage({ params }: { params: Promise<Params> }) {
  const t = node(`tech/${(await params).tech}`);
  if (!t || t.type !== 'technology') notFound();
  const items = conceptsOf(t.id);
  const ids = new Set(items.map(c => c.id));
  const requires = graph.edges.filter(e => e.type === 'requires' && ids.has(e.from));
  const verified = requires.filter(e => e.status === 'verified').length;
  const ordered = [...items].sort((a, b) => graph.order[a.id] - graph.order[b.id]).map(c => c.id);
  const stageCount = Math.max(0, ...[...layered(ordered, id => directRequires(graph, id)).placed.values()].map(p => p.layer + 1));
  const topics = [
    ...skills
      .map(s => ({ id: s.id, name: s.name, summary: s.summary, items: edgesTo(s.id, 'implements').map(e => e.from).filter(id => ids.has(id)) }))
      .filter(g => g.items.length),
    { id: '', name: `${t.name} basics`, summary: 'Building blocks that are not part of a shared skill yet.', items: items.filter(c => !skillsOf(c.id).length).map(c => c.id) },
  ].filter(g => g.items.length);
  const goalIds = [...new Set(topics.flatMap(g => (g.id ? goalsOf(g.id) : [])))];

  return (
    <div className="wrap py-12 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-1 text-sm text-ink-3">
              <li><Link href="/explore" className="rounded-sm transition-colors hover:text-ink">All concepts</Link></li>
              <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
              <li aria-current="page" className="text-ink-2">{t.name}</li>
            </ol>
          </nav>
          <h1 className="text-h1">{t.name}</h1>
          <p className="mt-3 max-w-[52ch] text-lead text-ink-2">{t.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <SearchButton label={`Search ${t.name}`} />
            {t.doc && (
              <a href={t.doc} target="_blank" rel="noopener" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                <ArrowUpRight aria-hidden="true" />
                Official docs
              </a>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-2 overflow-clip rounded-xl border border-rule bg-paper">
          <div className="border-r border-rule p-4">
            <dt className="text-sm text-ink-3">Concepts on the map</dt>
            <dd className="num mt-1 text-[1.75rem] leading-none font-medium tracking-[-0.02em]">{items.length}</dd>
          </div>
          <div className="p-4">
            <dt className="text-sm text-ink-3">Stages, basics first</dt>
            <dd className="num mt-1 text-[1.75rem] leading-none font-medium tracking-[-0.02em]">{stageCount}</dd>
          </div>
          {t.doc && <p className="col-span-2 truncate border-t border-rule px-4 py-2.5 font-mono text-[0.8125rem] text-ink-3">{shortUrl(t.doc)}</p>}
        </dl>
      </div>

      <section aria-labelledby="order" className="mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="order" className="text-h2">Learning order</h2>
          <p className="text-sm text-ink-3">
            {verified ? `${verified} of ${requires.length} steps checked by a person.` : 'Not yet checked by a person.'}{' '}
            <Link href="/contribute" className="link font-medium">Help check it</Link>
          </p>
        </div>
        <div className="mt-3">
          <StageBoard ids={items.map(c => c.id)} />
        </div>
      </section>

      <section aria-labelledby="topics" className="mt-16">
        <h2 id="topics" className="text-h2">By topic</h2>
        <ul className="mt-6 grid gap-px overflow-clip rounded-xl border border-rule bg-rule md:grid-cols-2 lg:grid-cols-3">
          {topics.map((g, i) => (
            // The last card fills what is left of its row, so the grid never shows empty grey cells.
            <li key={g.name} className={cn('bg-paper p-5', i === topics.length - 1 && `${MD_FILL[i % 2]} ${LG_FILL[i % 3]}`)}>
              <h3 className="text-[1.0625rem] font-medium tracking-[-0.01em]">
                {g.id ? <Link href={skillHref(g.id)} className="rounded-sm hover:underline hover:decoration-target hover:underline-offset-4">{g.name}</Link> : g.name}
              </h3>
              <p className="mt-1 text-sm text-ink-3">{g.summary}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {g.items.map(id => (
                  <li key={id}>
                    <Link href={hrefOf(id)} className="inline-flex h-7 items-center rounded-md border border-rule-2 bg-paper px-2 text-sm transition-colors hover:border-ink-3 hover:bg-paper-2 active:bg-paper-3">{node(id)?.name}</Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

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
