import Link from 'next/link';
import { YourLevel } from '@/components/learn/progress';
import { hrefOf, plural, shortUrl, stepsBefore, techOf } from '@/lib/data';
import type { GraphNode } from '@/lib/graph';

/** A ruled index of concepts: name and doc, what it is, how much comes first. Shared by explore, technology and skill pages. */
export function ConceptTable({ items, showTech = false }: { items: GraphNode[]; showTech?: boolean }) {
  return (
    <table className="w-full border-collapse text-left">
      <thead className="sr-only">
        <tr><th scope="col">Concept</th><th scope="col">What it is</th><th scope="col">Learn first</th></tr>
      </thead>
      <tbody className="border-t border-rule">
        {items.map(c => (
          <tr key={c.id} className="group border-b border-rule align-baseline">
            <td className="w-[38%] py-4 pr-4">
              <Link href={hrefOf(c.id)} className="font-display text-[1.25rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">
                {c.name}
              </Link>
              <p className="mt-1 truncate font-mono text-xs text-ink-3">
                {showTech && <span className="font-sans text-ink-2">{techOf(c.id)?.name} </span>}
                {c.doc && shortUrl(c.doc)}
              </p>
              <YourLevel id={c.id} className="mt-1 block" />
            </td>
            <td className="hidden py-4 pr-4 text-[0.9375rem] text-ink-2 sm:table-cell">{c.summary}</td>
            <td className="num py-4 text-right text-[0.9375rem] whitespace-nowrap text-ink-2">
              {stepsBefore(c.id) ? plural(stepsBefore(c.id), 'step') : 'Start here'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
