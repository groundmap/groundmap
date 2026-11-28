import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { REPO } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { graph, hrefOf, nameOf, shortUrl, stats } from '@/lib/data';
import { textFragmentUrl } from '@/lib/learn';

export const metadata: Metadata = {
  title: 'Check a step',
  description: 'Every step starts unchecked, with a quote from the official docs. Check one against the source and open a pull request.',
};

const STEPS = [
  { title: 'Pick an unchecked step', text: 'Any row below marked Not yet checked. Each one says: learn this before that.' },
  { title: 'Read the quote in context', text: 'Open its source on the official docs and read the text around it.' },
  { title: 'Decide', text: 'Does a learner really need the first concept before the second, and is the reason true? If yes, mark it checked. If not, fix it or remove it.' },
  { title: 'Open a pull request', text: 'Edit the file on GitHub, sign off the commit, and the automated checks do the rest.' },
];

export default function ContributePage() {
  const requires = graph.edges.filter(e => e.type === 'requires').sort((a, b) => graph.order[a.from] - graph.order[b.from]);
  // The earliest unchecked step in learning order: the one a learner meets first.
  const next = requires.find(e => e.status !== 'verified' && e.evidence);

  return (
    <div className="wrap py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1 className="text-h1">Check a step in a minute</h1>
          <p className="mt-3 max-w-[52ch] text-lead text-ink-2">
            A wrong step sends a learner the wrong way, so every step waits for a person to check it against the official docs. {stats.verified} of {stats.requires} are checked so far.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`${REPO}/edit/main/data/go.yaml`} className={buttonVariants({ size: 'lg' })}>
              <ArrowUpRight aria-hidden="true" />
              Edit data/go.yaml on GitHub
            </a>
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>Contributing guide</a>
          </div>
        </div>
        {next && (
          <figure className="overflow-clip rounded-xl border border-rule bg-paper">
            <figcaption className="border-b border-rule bg-paper-2 px-5 py-2.5 text-sm text-ink-3">A step to check now</figcaption>
            <div className="px-5 py-4">
              <p className="text-[1.0625rem]">
                Learn <Link href={hrefOf(next.to)} className="link font-medium">{nameOf(next.to)}</Link> before <Link href={hrefOf(next.from)} className="link font-medium">{nameOf(next.from)}</Link>
              </p>
              {next.why && <p className="mt-1.5 text-[0.9375rem] text-ink-2">{next.why}</p>}
              {next.evidence && (
                <>
                  <blockquote className="mt-3 border-l-2 border-rule-2 pl-3 text-sm leading-relaxed text-ink-2">“{next.evidence.quote}”</blockquote>
                  <a href={textFragmentUrl(next.evidence.url, next.evidence.quote)} target="_blank" rel="noopener" className="link mt-3 inline-flex items-center gap-1 text-sm font-medium">
                    Read it in context on {shortUrl(next.evidence.url).split('/')[0]}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </>
              )}
            </div>
          </figure>
        )}
      </div>

      <ol className="mt-14 grid overflow-clip rounded-xl border border-rule bg-paper md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="border-b border-rule p-5 last:border-b-0 md:[&:nth-child(odd)]:border-r lg:border-b-0 lg:not-last:border-r md:[&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0">
            <span className="num font-mono text-sm text-ink-3">{i + 1}</span>
            <h2 className="mt-2 text-[1.0625rem] font-medium tracking-[-0.01em]">{s.title}</h2>
            <p className="mt-1 text-[0.9375rem] text-ink-2">{s.text}</p>
          </li>
        ))}
      </ol>

      <section id="add-a-technology" aria-labelledby="add-tech-title" className="mt-16 grid gap-5 border-t border-rule pt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10">
        <h2 id="add-tech-title" className="text-h3">Add a technology</h2>
        <div className="grid max-w-[64ch] gap-3 text-[0.9375rem] text-ink-2">
          <p>Any technology with official docs can join: a language, a framework, a database, a cloud service. The format is the same for all of them.</p>
          <ol className="grid list-decimal gap-1.5 pl-5 marker:text-ink-3">
            <li>Describe where its docs live and their licence in <code className="rounded-sm bg-paper-3 px-1 text-[0.875em]">sources/</code>.</li>
            <li>Add the technology and its concepts in <code className="rounded-sm bg-paper-3 px-1 text-[0.875em]">data/</code>, each linked to its section of the docs.</li>
            <li>Link each concept to the skills it covers, so people coming from other languages find it.</li>
          </ol>
          <p>
            <a href={`${REPO}/issues/new?template=add-source.yml`} className="link font-medium">Suggest a technology</a>
          </p>
        </div>
      </section>

      <section aria-labelledby="queue-title" className="mt-16">
        <h2 id="queue-title" className="text-h3">Steps waiting for review</h2>
        <p className="mt-1.5 text-[0.9375rem] text-ink-3">Every step on the map, with the quote that backs it.</p>
        <div className="mt-5 overflow-x-auto rounded-xl border border-rule bg-paper">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-b border-rule bg-paper-2 text-[0.8125rem] text-ink-3">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Learn first</th>
                <th scope="col" className="py-2.5 pr-4 font-medium">Before</th>
                <th scope="col" className="py-2.5 pr-4 font-medium">Why, and the source</th>
                <th scope="col" className="py-2.5 pr-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {requires.map(e => (
                <tr key={`${e.to}-${e.from}`} className="border-b border-rule align-top last:border-b-0">
                  <td className="px-4 py-3.5"><Link href={hrefOf(e.to)} className="link font-medium">{nameOf(e.to)}</Link></td>
                  <td className="py-3.5 pr-4"><Link href={hrefOf(e.from)} className="link font-medium">{nameOf(e.from)}</Link></td>
                  <td className="max-w-[52ch] py-3.5 pr-4 text-[0.9375rem] text-ink-2">
                    {e.why && <p className="mb-1.5 text-ink">{e.why}</p>}
                    <p className="line-clamp-2">“{e.evidence?.quote}”</p>
                    {e.evidence && (
                      <a href={e.evidence.url} className="mt-1 inline-block font-mono text-[0.8125rem] text-ink-3 transition-colors hover:text-ink">{shortUrl(e.evidence.url)}</a>
                    )}
                  </td>
                  <td className="py-3.5 pr-4">
                    {e.status === 'verified'
                      ? <Tag tone="known">{e.reviewer ? `Checked by @${e.reviewer}` : 'Checked'}</Tag>
                      : <Tag tone="draft">Not yet checked</Tag>}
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
