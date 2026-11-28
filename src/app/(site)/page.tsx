import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { HeroSearch } from '@/components/hero-search';
import { PathFigure } from '@/components/path/path-figure';
import { StateGlyph } from '@/components/path/state-glyph';
import { ContinueLink } from '@/components/learn/progress';
import { REPO } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { catalog, concepts, docCategories, graph, hrefOf, nameOf, plural, shortUrl, stats, stepsBefore, surveyedTechs, techOf } from '@/lib/data';

// One worked example for "how it works". Channels exist in many languages; the map that has them today is Go's.
const EXAMPLE = 'go/channels';
const EXAMPLE_EDGE = graph.edges.find(e => e.from === 'go/goroutines' && e.to === 'go/closures')!;

const WHY = [
  { pain: 'Search results mix official docs with old blog posts.', fix: 'One directory of official docs only, each linked to its source.' },
  { pain: 'Docs assume you already know the basics.', fix: 'Concepts on the map show what to learn first, in order.' },
  { pain: 'Tutorials go out of date.', fix: 'Each step quotes the official docs, and anyone can check it on GitHub.' },
  { pain: 'You lose your place across tabs.', fix: 'Mark what you know. Your progress stays on your device.' },
];

const USES = [
  { title: 'Looking for the real docs', text: 'Skip mixed search results and go straight to the official docs, across 45 doc sets.', href: '/docs', link: 'Browse the directory' },
  { title: 'Stuck on something at work', text: 'See the few things a concept depends on, read each in the official docs, and get back to the task.', href: hrefOf(EXAMPLE), link: 'Try an example' },
  { title: 'Helping a teammate', text: 'Share a link that shows what they already know and what to learn next.', href: hrefOf(EXAMPLE), link: 'See a shareable page' },
  { title: 'Knowing a technology well', text: 'Add its concepts, or check steps against the docs. Every change is reviewed in public.', href: '/contribute', link: 'How to contribute' },
];

export default function Home() {
  return (
    <>
      {/* Hero: what Groundmap is, and the search itself, so the first thing a visitor does is use it. */}
      <section aria-labelledby="hero-title" className="border-b border-rule">
        <div className="wrap grid gap-x-16 gap-y-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:py-24">
          <div>
            <h1 id="hero-title" className="max-w-[12ch] text-display">Get unstuck with the official docs.</h1>
            <p className="mt-5 max-w-[38ch] text-lead text-ink-2">
              Every technology’s official docs, and what to learn first, starting with Go.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem]">
              <Link href="/docs" className="link font-medium">Browse all {catalog.length} official docs</Link>
              <ContinueLink fallbackId={EXAMPLE} fallbackLabel="See how a learning map works" className="link text-ink-2" />
            </div>
          </div>
          <HeroSearch />
        </div>
      </section>

      {/* Why it exists: the problem in the reader's words, next to what Groundmap does about it. */}
      <section aria-labelledby="why-title" className="wrap py-20 lg:py-28">
        <h2 id="why-title" className="text-h2">Learning from docs, without the guesswork</h2>
        <div className="mt-8 overflow-clip rounded-xl border border-rule bg-paper">
          <table className="w-full table-fixed border-collapse text-left">
            <thead className="border-b border-rule bg-paper-2 text-[0.8125rem] text-ink-3">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-medium">Learning from docs today</th>
                <th scope="col" className="px-5 py-2.5 font-medium">With Groundmap</th>
              </tr>
            </thead>
            <tbody>
              {WHY.map(r => (
                <tr key={r.fix} className="border-b border-rule align-top last:border-b-0">
                  <td className="px-5 py-4 text-ink-2">{r.pain}</td>
                  <td className="px-5 py-4 font-medium">{r.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* How it works: three steps beside one real example, drawn from the data. */}
      <section aria-labelledby="how-title" className="border-y border-rule bg-paper-2">
        <div className="wrap grid gap-12 py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:py-28">
          <div>
            <h2 id="how-title" className="text-h2">Search, see the order, read the docs</h2>
            <ol className="mt-8 grid gap-6">
              {[
                ['Search what you are stuck on', 'A technology, or a concept like channels or database connections.'],
                ['See what to learn first', 'The concepts it builds on, in order, with the one to start with.'],
                ['Read the official docs', 'Each step opens its source. Mark what you know, and the path updates.'],
              ].map(([title, text], i) => (
                <li key={title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3">
                  <span className="num pt-0.5 font-mono text-sm text-ink-3">{i + 1}</span>
                  <div>
                    <h3 className="text-[1.0625rem] font-medium tracking-[-0.01em]">{title}</h3>
                    <p className="mt-1 text-[0.9375rem] text-ink-2">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <figure className="overflow-clip rounded-xl border border-rule bg-paper">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-3 sm:px-5">
              <p className="text-[0.9375rem]">
                <span className="font-medium">What to learn before {nameOf(EXAMPLE)}</span>
                <span className="text-ink-3"> ({plural(stepsBefore(EXAMPLE), 'step')}, an example from {techOf(EXAMPLE)?.name})</span>
              </p>
              <Link href={hrefOf(EXAMPLE)} className="link text-sm font-medium">Open {nameOf(EXAMPLE)}</Link>
            </div>
            <div className="bg-paper-2 bg-[radial-gradient(var(--rule-2)_1px,transparent_1px)] [background-size:20px_20px] px-3 py-5 sm:px-6 sm:py-6">
              <PathFigure target={EXAMPLE} className="hidden sm:block" />
              <PathFigure target={EXAMPLE} vertical className="mx-auto max-w-xs sm:hidden" />
            </div>
            <figcaption className="grid gap-2 border-t border-rule px-4 py-4 sm:px-5">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-ink-3">
                <span className="flex items-center gap-1.5"><StateGlyph state="missing" className="size-3.5" />To learn</span>
                <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border-[1.5px] border-learn bg-learn-soft" />Start here</span>
                <span className="flex items-center gap-1.5"><StateGlyph state="target" className="size-3.5" />What you searched for</span>
              </p>
              <p className="text-[0.9375rem] text-ink-2">
                Why {nameOf(EXAMPLE_EDGE.to)} comes before {nameOf(EXAMPLE_EDGE.from)}, in the official docs: <span className="text-ink">“{EXAMPLE_EDGE.evidence!.quote}”</span>
              </p>
              <a href={EXAMPLE_EDGE.evidence!.url} className="inline-flex w-fit items-center gap-1 font-mono text-[0.8125rem] text-ink-3 transition-colors hover:text-ink">
                {shortUrl(EXAMPLE_EDGE.evidence!.url)}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Who it is for: four real situations, each pointing at the part of the product that serves it. */}
      {/* An open ruled list, not another bordered box: the page's rhythm changes here. */}
      <section aria-labelledby="who-title" className="wrap grid gap-x-16 gap-y-8 py-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:py-32">
        <h2 id="who-title" className="max-w-[14ch] text-h2">Built for the moment you get stuck</h2>
        <ul className="border-t border-rule">
          {USES.map(u => (
            <li key={u.title} className="grid gap-x-8 gap-y-1.5 border-b border-rule py-5 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_auto] sm:items-baseline">
              <h3 className="text-[1.0625rem] font-medium tracking-[-0.01em]">{u.title}</h3>
              <p className="max-w-[48ch] text-[0.9375rem] text-ink-2">{u.text}</p>
              <Link href={u.href} className="link w-fit text-sm font-medium whitespace-nowrap">{u.link}</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Coverage: every field in the directory, and an honest line on what has a learning map. */}
      <section aria-labelledby="coverage-title" className="border-y border-rule bg-paper-2">
        <div className="wrap py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id="coverage-title" className="text-h2">{catalog.length} official doc sets, {docCategories.length} fields</h2>
              <p className="mt-3 max-w-[58ch] text-[1.0625rem] text-ink-2">
                Every set links straight to its source. Learning maps so far: {surveyedTechs()}, with {plural(concepts.length, 'concept')}. The community adds more.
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
              <Link href="/contribute#add-a-technology" className="link text-sm font-medium">Suggest a technology</Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Trust: open data, official sources, reviewed in public. */}
      <section aria-labelledby="open-title" className="wrap py-20 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <h2 id="open-title" className="text-h2">Open data, reviewed in public</h2>
            <p className="mt-3 max-w-[46ch] text-lead text-ink-2">
              The whole map is plain text on GitHub. Anyone can check a step against the docs, and a merged pull request makes it count.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/contribute" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Check a step</Link>
            <a href={REPO} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>Source on GitHub</a>
          </div>
        </div>
        <dl className="mt-10 grid gap-px overflow-clip rounded-xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Official doc sets', String(catalog.length)],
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
      </section>
    </>
  );
}
