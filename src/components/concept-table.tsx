import Link from 'next/link';
import { YourLevel } from '@/components/learn/progress';
import { hrefOf, shortUrl, stepsBefore, techOf } from '@/lib/data';
import type { GraphNode } from '@/lib/graph';

/** An index of concepts: name and doc, what it is, how much comes first. Shared by the concepts, technology and skill pages. */
export function ConceptTable({ items, showTech = false }: { items: GraphNode[]; showTech?: boolean }) {
  return (
    <div className="overflow-clip rounded-xl border border-rule bg-paper">
      <table className="w-full table-fixed border-collapse text-left">
        <thead className="border-b border-rule bg-paper-2 text-[0.8125rem] text-ink-3">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium md:w-[40%]">Concept</th>
            <th scope="col" className="hidden py-2.5 pr-4 font-medium md:table-cell">What it is</th>
            <th scope="col" className="w-28 py-2.5 pr-4 text-right font-medium whitespace-nowrap">Learn first</th>
          </tr>
        </thead>
        <tbody>
          {items.map(c => (
            <tr key={c.id} className="group border-b border-rule align-baseline transition-colors last:border-b-0 hover:bg-paper-2">
              <td className="px-4 py-3.5">
                <Link href={hrefOf(c.id)} className="font-medium group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">
                  {c.name}
                </Link>
                <p className="mt-0.5 truncate text-[0.8125rem] text-ink-3">
                  {showTech && <span className="text-ink-2">{techOf(c.id)?.name} </span>}
                  {c.doc && <span className="font-mono">{shortUrl(c.doc)}</span>}
                </p>
                <YourLevel id={c.id} className="mt-0.5 block" />
              </td>
              <td className="hidden py-3.5 pr-4 text-[0.9375rem] text-ink-2 md:table-cell">{c.summary}</td>
              <td className="num py-3.5 pr-4 text-right text-[0.9375rem] whitespace-nowrap text-ink-2">
                {stepsBefore(c.id) ? `${stepsBefore(c.id)} first` : 'Nothing'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
