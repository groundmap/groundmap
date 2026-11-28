import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ChevronRight } from 'lucide-react';
import { GoalBoard, type GoalSection } from '@/components/learn/goal-board';
import { edgesTo, graph, node, plural } from '@/lib/data';

type Params = { goal: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return graph.nodes.filter(n => n.type === 'goal').map(n => ({ goal: n.id.split('/')[1] }));
}

function sectionsOf(goalId: string): GoalSection[] {
  return edgesTo(goalId, 'part_of')
    .filter(e => node(e.from)?.type === 'skill')
    .map(e => ({ skill: e.from, concepts: edgesTo(e.from, 'implements').map(i => i.from) }))
    .filter(s => s.concepts.length);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { goal } = await params;
  const g = node(`goal/${goal}`);
  if (!g) return {};
  return { title: g.name, description: `${g.summary} Every concept it needs, in learning order, each linked to the official docs.` };
}

export default async function GoalPage({ params }: { params: Promise<Params> }) {
  const { goal } = await params;
  const g = node(`goal/${goal}`);
  if (!g || g.type !== 'goal') notFound();
  const sections = sectionsOf(g.id);
  return (
    <div className="wrap py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1 text-sm text-ink-3">
          <li><Link href="/goals" className="rounded-sm transition-colors hover:text-ink">Goals</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li aria-current="page" className="text-ink-2">{g.name}</li>
        </ol>
      </nav>
      <h1 className="text-h1">{g.name}</h1>
      <p className="mt-3 max-w-[60ch] text-lead text-ink-2">
        {g.summary} {plural(sections.length, 'skill')}, each linked to the official docs of every technology that has it.
      </p>
      <Suspense fallback={<div className="mt-10 h-56 animate-pulse rounded-xl bg-paper-2" aria-busy="true" aria-label="Loading your progress" />}>
        <GoalBoard sections={sections} />
      </Suspense>
    </div>
  );
}
