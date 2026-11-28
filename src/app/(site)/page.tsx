import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PathFigure } from '@/components/path/path-figure';
import { StateGlyph } from '@/components/path/state-glyph';
import { SearchButton } from '@/components/search-button';
import { ContinueLink } from '@/components/learn/progress';
import { REPO } from '@/components/site-header';
import { buttonVariants } from '@/components/ui/button';
import { concepts, edgesTo, graph, hrefOf, nameOf, plural, shortUrl, skillHref, skillsOf, stats, stepsBefore, surveyedTechs, techOf, technologies } from '@/lib/data';
import { cn } from '@/lib/utils';

const HERO_TARGET = 'go/database-sql';
const HERO_KNOWN = ['go/closures'];
const EVIDENCE_EDGE = graph.edges.find(e => e.from === 'go/goroutines' && e.to === 'go/closures')!;
const GAZETTEER = ['go/channels', 'go/http-server', 'go/database-sql', 'go/generics', 'go/errors', 'go/context', 'go/interfaces', 'go/select'];
const MATRIX_SKILLS = ['skill/concurrency', 'skill/http', 'skill/databases', 'skill/error-handling'];

const wrap = 'mx-auto w-full max-w-[1320px] px-4 sm:px-6';

export default function Home() {
  return (
    <>
      {/* Sheet 1: the map. The title sits in a cartouche, the way a survey sheet carries its title. */}
      <section aria-labelledby="hero-title" className="border-b border-rule bg-paper-2">
        <div className={cn(wrap, 'grid gap-x-12 gap-y-6 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end')}>
          <h1 id="hero-title" className="max-w-[13ch] text-(length:--text-display) leading-(--text-display--line-height)">
            Know the ground before you build.
          </h1>
          <div className="lg:pb-2">
            <p className="max-w-[34ch] text-lead text-ink-2">
              Every concept, its prerequisites in order, each linked to the official doc.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <SearchButton />
              <ContinueLink fallbackId={HERO_TARGET} fallbackLabel="Open the path to database/sql" />
            </div>
          </div>
        </div>
        <figure className="mx-auto max-w-[1600px]">
          <PathFigure target={HERO_TARGET} known={HERO_KNOWN} pad={70} className="hidden sm:block" />
          <PathFigure target={HERO_TARGET} known={HERO_KNOWN} pad={36} vertical className="mx-auto max-w-md px-2 sm:hidden" />
          <figcaption className={cn(wrap, 'pb-8 text-sm text-ink-3 sm:text-right')}>
            The path to database/sql for someone who already knows closures. Contours rise with prerequisite depth.
          </figcaption>
        </figure>
      </section>

      {/* Sheet 2: the legend, read like a map's. */}
      <section aria-labelledby="legend-title" className={cn(wrap, 'grid gap-12 py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-32')}>
        <div>
          <h2 id="legend-title" className="text-(length:--text-section) leading-(--text-section--line-height)">Read it like a map</h2>
          <p className="mt-5 max-w-[38ch] text-lead text-ink-2">
            Search a concept and the path draws itself. Every box opens its section of the official documentation.
          </p>
        </div>
        <dl className="grid border-t border-rule sm:grid-cols-2">
          <LegendRow symbol={<StateGlyph state="known" className="size-5" />} term="Known" text="What you marked, and everything it implies." />
          <LegendRow symbol={<StateGlyph state="missing" className="size-5" />} term="Missing" text="Ground not covered yet. Start where it says Start here." />
          <LegendRow symbol={<span className="text-signal"><StateGlyph state="target" className="size-5" /></span>} term="Target" text="The concept you searched for. One per path." />
          <LegendRow symbol={<span className="block w-7 border-t-2 border-contour" />} term="Contours" text="Elevation is prerequisite depth. The target is the summit." />
          <LegendRow symbol={<span className="block w-7 border-t-2 border-dashed border-ink-3" />} term="AI draft" text="A prerequisite a model proposed, quote attached, awaiting review." />
          <LegendRow symbol={<span className="block w-7 border-t-2 border-ink-3" />} term="Verified" text="Checked by a person against the official doc." />
        </dl>
      </section>

      {/* Sheet 3: the evidence. */}
      <section aria-labelledby="evidence-title" className="border-y border-rule bg-paper-2">
        <div className={cn(wrap, 'py-24 lg:py-32')}>
          <h2 id="evidence-title" className="max-w-[18ch] text-(length:--text-section) leading-(--text-section--line-height)">
            Every edge cites the docs
          </h2>
          <figure className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
            <PathFigure target={EVIDENCE_EDGE.from} pad={56} vertical className="mx-auto max-w-sm" />
            <div>
              <p className="text-[0.9375rem] text-ink-3">
                Why {nameOf(EVIDENCE_EDGE.to)} comes before {nameOf(EVIDENCE_EDGE.from)}, in the official {techOf(EVIDENCE_EDGE.from)?.name} docs:
              </p>
              <blockquote className="mt-4 font-display text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-[1.08] font-medium text-ink">
                “{EVIDENCE_EDGE.evidence!.quote}”
              </blockquote>
              <figcaption className="mt-6 max-w-[58ch] text-[0.9375rem] text-ink-2">
                <a href={EVIDENCE_EDGE.evidence!.url} className="font-mono text-sm text-ink-3 underline decoration-rule-2 underline-offset-4 hover:text-ink">
                  {shortUrl(EVIDENCE_EDGE.evidence!.url)}
                </a>
                <span className="mt-3 block">
                  {stats.quotes} quotes from {stats.pages} official pages, each checked against the live docs every week.
                </span>
              </figcaption>
            </div>
          </figure>
        </div>
      </section>

      {/* Sheet 4: the gazetteer, a map's index of places. */}
      <section aria-labelledby="gazetteer-title" className={cn(wrap, 'py-24 lg:py-32')}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="gazetteer-title" className="text-(length:--text-section) leading-(--text-section--line-height)">Start from any concept</h2>
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/docs" className="text-[0.9375rem] font-medium underline decoration-rule-2 underline-offset-4 hover:decoration-signal">Every doc set</Link>
            <Link href="/map" className="text-[0.9375rem] font-medium underline decoration-rule-2 underline-offset-4 hover:decoration-signal">The whole map</Link>
            <Link href="/explore" className="text-[0.9375rem] font-medium underline decoration-rule-2 underline-offset-4 hover:decoration-signal">All {stats.concepts} concepts</Link>
          </span>
        </div>
        <table className="mt-10 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-rule-2 text-sm text-ink-3">
              <th scope="col" className="py-3 pr-4 font-medium">Concept</th>
              <th scope="col" className="hidden py-3 pr-4 font-medium md:table-cell">Universal skill</th>
              <th scope="col" className="py-3 text-right font-medium">Learn first</th>
            </tr>
          </thead>
          <tbody>
            {GAZETTEER.map(id => (
              <tr key={id} className="group border-b border-rule">
                <td className="py-0 pr-4">
                  <Link href={hrefOf(id)} className="flex min-h-14 items-center font-display text-[1.375rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">
                    {nameOf(id)}
                  </Link>
                </td>
                <td className="hidden pr-4 text-ink-2 md:table-cell">{skillsOf(id)[0]?.name ?? 'Language basics'}</td>
                <td className="num text-right text-ink-2">{plural(stepsBefore(id), 'step')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Sheet 5: the universal layer. */}
      <section aria-labelledby="matrix-title" className="border-t border-rule bg-paper-2">
        <div className={cn(wrap, 'py-24 lg:py-32')}>
          <h2 id="matrix-title" className="text-(length:--text-section) leading-(--text-section--line-height)">One skill, every language</h2>
          <p className="mt-5 max-w-[48ch] text-lead text-ink-2">
            Each universal skill is defined once and linked to its form in every technology. Surveyed so far: {surveyedTechs()}. Any documented technology can join through the same open format.
          </p>
          <div className="mt-12">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-rule-2 text-sm text-ink-3">
                  <th scope="col" className="w-[36%] py-3 pr-4 font-medium">Universal skill</th>
                  {technologies.map(t => <th key={t.id} scope="col" className="py-3 font-medium">In {t.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {MATRIX_SKILLS.map(s => (
                  <tr key={s} className="border-b border-rule align-top">
                    <th scope="row" className="py-5 pr-4 font-display text-[1.375rem] leading-tight font-semibold"><Link href={skillHref(s)} className="hover:underline hover:decoration-signal hover:underline-offset-4">{nameOf(s)}</Link></th>
                    {technologies.map(t => (
                    <td key={t.id} className="py-5">
                      <ul className="flex flex-wrap gap-2">
                        {edgesTo(s, 'implements').filter(e => techOf(e.from)?.id === t.id).map(e => (
                          <li key={e.from}>
                            <Link href={hrefOf(e.from)} className="inline-flex rounded-md border border-rule-2 bg-paper px-2.5 py-1 text-[0.9375rem] hover:border-ink-3 active:bg-paper-3">
                              {nameOf(e.from)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Sheet 6: open source. */}
      <section aria-labelledby="open-title" className={cn(wrap, 'grid gap-10 py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:py-32')}>
        <div>
          <h2 id="open-title" className="text-(length:--text-section) leading-(--text-section--line-height)">The whole graph is a YAML file</h2>
          <p className="mt-5 max-w-[44ch] text-lead text-ink-2">
            It lives on GitHub, open to anyone. A merged pull request is how an edge gets verified, and it takes about a minute.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contribute" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Verify an edge</Link>
            <a href={REPO} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
              Source on GitHub
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <dl className="grid gap-4 border-t border-rule pt-6 text-[0.9375rem]">
          <div className="flex justify-between gap-6"><dt className="text-ink-3">Code</dt><dd>AGPL-3.0</dd></div>
          <div className="flex justify-between gap-6"><dt className="text-ink-3">Graph data</dt><dd>CC BY-SA 4.0</dd></div>
          <div className="flex justify-between gap-6"><dt className="text-ink-3">Concepts so far</dt><dd className="num">{concepts.length}</dd></div>
          <div className="flex justify-between gap-6"><dt className="text-ink-3">Technologies surveyed</dt><dd>{surveyedTechs()}</dd></div>
        </dl>
      </section>
    </>
  );
}

function LegendRow({ symbol, term, text }: { symbol: React.ReactNode; term: string; text: string }) {
  return (
    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-b border-rule py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
      <div className="flex h-7 items-center">{symbol}</div>
      <div>
        <dt className="font-display text-[1.375rem] leading-tight font-semibold">{term}</dt>
        <dd className="mt-1 text-[0.9375rem] text-ink-2">{text}</dd>
      </div>
    </div>
  );
}
