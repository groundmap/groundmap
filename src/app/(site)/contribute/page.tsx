import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { REPO } from '@/components/site-header';
import { buttonVariants } from '@/components/ui/button';
import { graph, hrefOf, nameOf, shortUrl, stats } from '@/lib/data';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Verify an edge',
  description: 'Every prerequisite starts as an AI draft with a quote from the official docs. Check one against the source and open a pull request.',
};

const STEPS = [
  { title: 'Pick a draft', text: 'Any row below marked AI draft. Each one says: learn A before B.' },
  { title: 'Read the quote in context', text: 'Open its evidence link on the official docs and read around it.' },
  { title: 'Decide', text: 'Does a learner really need A first, and is the why line true? If yes, mark it verified. If not, fix it, remove it or call it similar.' },
  { title: 'Open a pull request', text: 'Edit the YAML on GitHub, sign off the commit, and CI checks the rest.' },
];

export default function ContributePage() {
  const requires = graph.edges.filter(e => e.type === 'requires').sort((a, b) => graph.order[a.from] - graph.order[b.from]);

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1 className="max-w-[14ch] text-(length:--text-section) leading-(--text-section--line-height)">Verify an edge in a minute</h1>
          <p className="mt-5 max-w-[44ch] text-lead text-ink-2">
            One wrong prerequisite costs more than ten missing ones. Every edge waits for a person to check it against the docs.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`${REPO}/edit/main/data/go.yaml`} className={buttonVariants({ size: 'lg' })}>
              Edit data/go.yaml on GitHub
              <ArrowUpRight aria-hidden="true" />
            </a>
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>Contributing guide</a>
          </div>
        </div>
        <div className="border-t border-rule-2 pt-6">
          <p className="num font-display text-[3.5rem] leading-none font-semibold">
            {stats.verified} <span className="text-ink-3">of {stats.requires}</span>
          </p>
          <p className="mt-2 text-[0.9375rem] text-ink-2">prerequisites verified by a person</p>
          <div className="mt-4 flex flex-wrap gap-0.5" aria-hidden="true">
            {requires.map(e => (
              <span key={`${e.to}-${e.from}`} className={cn('h-2 w-4 rounded-[2px]', e.status === 'verified' ? 'bg-known' : 'bg-rule-2')} />
            ))}
          </div>
        </div>
      </div>

      <ol className="mt-20 border-t border-rule">
        {STEPS.map((s, i) => (
          <li key={s.title} className="grid gap-x-8 gap-y-1 border-b border-rule py-6 sm:grid-cols-[3rem_minmax(0,18rem)_minmax(0,1fr)] sm:items-baseline">
            <span className="num font-display text-[1.75rem] leading-none font-semibold text-contour-strong">{i + 1}</span>
            <h2 className="text-[1.375rem] leading-tight">{s.title}</h2>
            <p className="max-w-[56ch] text-[0.9375rem] text-ink-2">{s.text}</p>
          </li>
        ))}
      </ol>

      <section id="add-a-technology" aria-labelledby="add-tech-title" className="mt-24 grid gap-6 border-t border-rule pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h2 id="add-tech-title" className="text-title leading-(--text-title--line-height)">Add a technology</h2>
        <div className="grid gap-3 text-[0.9375rem] text-ink-2">
          <p>Any technology with official documentation can join the map: a language, a framework, a database, a cloud service. The format is the same for all of them.</p>
          <ol className="grid list-decimal gap-1 pl-5">
            <li>Describe the doc source in <code className="font-mono text-sm">sources/</code>: where it lives and its license.</li>
            <li>Add the technology and its concepts as YAML in <code className="font-mono text-sm">data/</code>, each linked to its official section.</li>
            <li>Link each concept to the universal skills it implements, so learners from other stacks find it.</li>
          </ol>
          <p>
            <a href={`${REPO}/issues/new?template=add-source.yml`} className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">Propose a technology</a>
          </p>
        </div>
      </section>

      <section aria-labelledby="queue-title" className="mt-24">
        <h2 id="queue-title" className="text-title leading-(--text-title--line-height)">The review queue</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-rule-2 text-sm text-ink-3">
                <th scope="col" className="py-3 pr-4 font-medium">Learn first</th>
                <th scope="col" className="py-3 pr-4 font-medium">Before</th>
                <th scope="col" className="py-3 pr-4 font-medium">Why, and the source</th>
                <th scope="col" className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {requires.map(e => (
                <tr key={`${e.to}-${e.from}`} className="border-b border-rule align-top">
                  <td className="py-4 pr-4"><Link href={hrefOf(e.to)} className="font-medium hover:underline hover:decoration-signal">{nameOf(e.to)}</Link></td>
                  <td className="py-4 pr-4"><Link href={hrefOf(e.from)} className="font-medium hover:underline hover:decoration-signal">{nameOf(e.from)}</Link></td>
                  <td className="max-w-[52ch] py-4 pr-4 text-[0.9375rem] text-ink-2">
                    {e.why && <p className="mb-1.5 text-ink">{e.why}</p>}
                    <p className="line-clamp-2 italic">“{e.evidence?.quote}”</p>
                    {e.evidence && (
                      <a href={e.evidence.url} className="mt-1 inline-block font-mono text-xs text-ink-3 hover:text-signal">{shortUrl(e.evidence.url)}</a>
                    )}
                  </td>
                  <td className="py-4 text-sm whitespace-nowrap">
                    <span className={cn(
                      'inline-flex rounded-md border px-1.5 py-0.5 font-medium',
                      e.status === 'verified' ? 'border-known text-known-ink' : 'border-dashed border-rule-2 bg-paper-2 text-ink-2',
                    )}>
                      {e.status === 'verified' ? (e.reviewer ? `Verified by @${e.reviewer}` : 'Verified') : 'AI draft'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
