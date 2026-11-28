import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PathFigure } from '@/components/path/path-figure';
import { StateGlyph } from '@/components/path/state-glyph';
import { SearchButton } from '@/components/search-button';
import { ContinueLink } from '@/components/learn/progress';
import { REPO } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import {
  catalog, concepts, docCategories, graph, hrefOf, nameOf, plural, shortUrl, skillsOf, stats, stepsBefore, surveyedTechs, techOf,
} from '@/lib/data';

const HERO_TARGET = 'go/database-sql';
const HERO_KNOWN = ['go/closures'];
const EVIDENCE_EDGE = graph.edges.find(e => e.from === 'go/goroutines' && e.to === 'go/closures')!;
const INDEX = ['go/channels', 'go/http-server', 'go/database-sql', 'go/generics', 'go/errors', 'go/context', 'go/interfaces', 'go/select'];

export default function Home() {
  const heroSteps = stepsBefore(HERO_TARGET);
  return (
    <>
      {/* Hero: what it is and the one action, over the product itself, a real path from the graph. */}
      <section aria-labelledby="hero-title" className="border-b border-rule">
        <div className="wrap grid gap-x-16 gap-y-6 pt-14 pb-10 sm:pt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <h1 id="hero-title" className="max-w-[13ch] text-display">Find the docs. Know what comes first.</h1>
          <div className="lg:pb-1.5">
            <p className="max-w-[40ch] text-lead text-ink-2">
              Official docs for every technology, and the order to learn any concept.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <SearchButton />
              <Link href="/docs" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Browse the docs</Link>
            </div>
            <ContinueLink fallbackId={HERO_TARGET} fallbackLabel={`See an example: what to learn before ${nameOf(HERO_TARGET)}`} className="link mt-4 inline-block text-sm text-ink-2" />
          </div>
        </div>
        <div className="wrap pb-14 sm:pb-20">
          <figure className="overflow-clip rounded-xl border border-rule bg-paper">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-3 sm:px-5">
              <p className="text-[0.9375rem]">
                <span className="font-medium">What to learn before {nameOf(HERO_TARGET)}</span>
                <span className="text-ink-3"> in {techOf(HERO_TARGET)?.name}, {plural(heroSteps, 'step')}</span>
              </p>
              <Link href={hrefOf(HERO_TARGET)} className="link text-sm font-medium">Open {nameOf(HERO_TARGET)}</Link>
            </div>
            <div className="bg-paper-2 bg-[radial-gradient(var(--rule-2)_1px,transparent_1px)] [background-size:20px_20px] px-2 py-4 sm:px-6 sm:py-8">
              <PathFigure target={HERO_TARGET} known={HERO_KNOWN} className="hidden sm:block" />
              <PathFigure target={HERO_TARGET} known={HERO_KNOWN} vertical className="mx-auto max-w-sm sm:hidden" />
            </div>
            <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-rule px-4 py-3 text-[0.8125rem] text-ink-3 sm:px-5">
              <span className="flex items-center gap-1.5"><StateGlyph state="known" className="size-3.5" />Known</span>
              <span className="flex items-center gap-1.5"><StateGlyph state="missing" className="size-3.5" />To learn</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border-[1.5px] border-learn bg-learn-soft" />Start here</span>
              <span className="flex items-center gap-1.5"><StateGlyph state="target" className="size-3.5" />The concept you picked</span>
              <span className="sm:ml-auto">On the page itself, each step opens its official doc.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* The directory: every field, cut from one surface. */}
      <section aria-labelledby="directory-title" className="border-b border-rule bg-paper-2">
        <div className="wrap py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id="directory-title" className="text-h2">Every official doc, in one place</h2>
              <p className="mt-3 max-w-[48ch] text-lead text-ink-2">
                {plural(catalog.length, 'doc set')} across {docCategories.length} fields, each linked straight to its source.
              </p>
            </div>
            <Link href="/docs" className={buttonVariants({ variant: 'outline' })}>Browse the directory</Link>
          </div>
          <ul className="mt-10 grid gap-px overflow-clip rounded-xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
            {docCategories.map(c => {
              const sets = catalog.filter(d => d.category === c);
              return (
                <li key={c} className="bg-paper p-5">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{c}</span>
                    <span className="num text-sm text-ink-3">{sets.length}</span>
                  </p>
                  <p className="mt-2 text-sm text-ink-2">{sets.slice(0, 4).map(d => d.name).join(', ')}{sets.length > 4 ? ', and more' : ''}</p>
                </li>
              );
            })}
            <li className="flex items-end bg-paper p-5">
              <Link href="/docs" className="link text-sm font-medium">Search all {catalog.length}</Link>
            </li>
          </ul>
        </div>
      </section>

      {/* The source: one real step and the sentence in the official docs that backs it. */}
      <section aria-labelledby="source-title" className="wrap grid gap-12 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:py-28">
        <div>
          <h2 id="source-title" className="text-h2">Every step links to its source</h2>
          <p className="mt-3 max-w-[42ch] text-lead text-ink-2">
            Each “learn this first” comes with a quote from the official docs. A person checks it against the source; until then it is marked Not yet checked.
          </p>
          <p className="num mt-6 text-[0.9375rem] text-ink-3">
            {plural(stats.quotes, 'quote')} from {plural(stats.pages, 'official page')}, checked against the live docs every week.
          </p>
        </div>
        <figure className="overflow-clip rounded-xl border border-rule bg-paper">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule px-5 py-3.5 text-[0.9375rem]">
            <span className="font-medium">{nameOf(EVIDENCE_EDGE.to)}</span>
            <span className="text-ink-3">before</span>
            <span className="font-medium">{nameOf(EVIDENCE_EDGE.from)}</span>
            <span className="ml-auto">{EVIDENCE_EDGE.status === 'verified' ? <Tag tone="known">Checked by a person</Tag> : <Tag tone="draft">Not yet checked</Tag>}</span>
          </div>
          <blockquote className="px-5 py-6 text-[clamp(1.25rem,1.05rem+0.7vw,1.625rem)] leading-snug tracking-[-0.015em] text-ink sm:px-6 sm:py-8">
            “{EVIDENCE_EDGE.evidence!.quote}”
          </blockquote>
          <figcaption className="grid gap-1 border-t border-rule bg-paper-2 px-5 py-3.5 text-sm sm:px-6">
            {EVIDENCE_EDGE.why && <span className="text-ink-2">{EVIDENCE_EDGE.why}</span>}
            <a href={EVIDENCE_EDGE.evidence!.url} className="inline-flex w-fit items-center gap-1 font-mono text-[0.8125rem] text-ink-3 transition-colors hover:text-ink">
              {shortUrl(EVIDENCE_EDGE.evidence!.url)}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </figcaption>
        </figure>
      </section>

      {/* An index of real concepts. */}
      <section aria-labelledby="index-title" className="wrap pb-20 lg:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="index-title" className="text-h2">Start from any concept</h2>
            <p className="mt-3 max-w-[56ch] text-[1.0625rem] text-ink-2">
              Each concept belongs to a skill, like concurrency, that is described once and linked to how every technology does it. On the map so far: {surveyedTechs()}.
            </p>
          </div>
          <span className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
            <Link href="/map" className="link font-medium">See the whole map</Link>
            <Link href="/explore" className="link font-medium">All {concepts.length} concepts</Link>
          </span>
        </div>
        <div className="mt-8 overflow-clip rounded-xl border border-rule">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-rule bg-paper-2 text-[0.8125rem] text-ink-3">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Concept</th>
                <th scope="col" className="hidden py-2.5 pr-4 font-medium md:table-cell">Skill</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-medium">Learn first</th>
              </tr>
            </thead>
            <tbody>
              {INDEX.map(id => (
                <tr key={id} className="group border-b border-rule transition-colors last:border-b-0 hover:bg-paper-2">
                  <td className="p-0">
                    <Link href={hrefOf(id)} className="flex min-h-14 items-center gap-3 px-4 font-medium">
                      <span className="group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{nameOf(id)}</span>
                      <span className="text-sm font-normal text-ink-3">{techOf(id)?.name}</span>
                    </Link>
                  </td>
                  <td className="hidden pr-4 text-ink-2 md:table-cell">{skillsOf(id)[0]?.name ?? 'Basics'}</td>
                  <td className="num pr-4 text-right text-ink-2">{stepsBefore(id) ? plural(stepsBefore(id), 'concept') : 'Nothing'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Open data: the real figures, set large, in one strip. */}
      <section aria-labelledby="open-title" className="border-t border-rule bg-paper-2">
        <div className="wrap py-20 lg:py-28">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <div>
              <h2 id="open-title" className="text-h2">Open data, reviewed in public</h2>
              <p className="mt-3 max-w-[46ch] text-lead text-ink-2">
                The whole map is a set of plain text files on GitHub. Anyone can check a step against the docs, and a merged pull request makes it count.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href="/contribute" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Check a step</Link>
              <a href={REPO} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>Source on GitHub</a>
            </div>
          </div>
          <dl className="mt-10 grid gap-px overflow-clip rounded-xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Concepts so far', String(concepts.length)],
              ['Steps checked by a person', `${stats.verified} of ${stats.requires}`],
              ['Code licence', 'AGPL-3.0'],
              ['Data licence', 'CC BY-SA 4.0'],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse gap-1 bg-paper p-5">
                <dt className="text-sm text-ink-3">{k}</dt>
                <dd className="num text-[1.75rem] leading-tight font-medium tracking-[-0.02em]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
