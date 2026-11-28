import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ConceptView } from '@/components/path/concept-view';
import { concepts, nameOf, node, plural, stepsBefore, techOf } from '@/lib/data';

type Params = { tech: string; slug: string };

// Every concept is a static page: shareable, fast and indexable.
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return concepts.map(c => { const [tech, slug] = c.id.split('/'); return { tech, slug }; });
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { tech, slug } = await params;
  const n = node(`${tech}/${slug}`);
  if (!n) return {};
  const techName = techOf(n.id)?.name ?? tech;
  return {
    title: `${n.name} in ${techName}: what to learn first`,
    description: `${n.summary} ${plural(stepsBefore(n.id), 'concept')} to learn first, each linked to the official ${techName} docs.`,
    alternates: { canonical: `/${n.id}` },
  };
}

export default async function ConceptPage({ params }: { params: Promise<Params> }) {
  const { tech, slug } = await params;
  const id = `${tech}/${slug}`;
  if (node(id)?.type !== 'concept') notFound();
  return (
    <Suspense fallback={<ConceptSkeleton id={id} />}>
      <ConceptView target={id} />
    </Suspense>
  );
}

/** Server-rendered first paint: the real heading and step count, the path area held in its final shape. */
function ConceptSkeleton({ id }: { id: string }) {
  const steps = stepsBefore(id);
  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_400px]" aria-busy="true">
      <section className="flex flex-col bg-paper-2">
        <div className="border-b border-rule bg-paper px-5 pt-4 pb-5 sm:px-6">
          <div className="mb-3 h-5" />
          <h1 className="text-h1">{nameOf(id)}</h1>
          <p className="mt-1.5 text-[0.9375rem] text-ink-2">{steps ? `${plural(steps, 'concept')} to learn first.` : 'Nothing to learn first. A good place to start.'}</p>
          <div className="mt-5 h-11 w-56 animate-pulse rounded-md bg-paper-3" aria-hidden="true" />
        </div>
        <div className="mx-auto mt-5 grid w-full max-w-[760px] gap-3 px-4 sm:px-6" aria-hidden="true">
          {Array.from({ length: Math.min(steps + 1, 5) }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-paper-3" />)}
        </div>
      </section>
      <aside className="hidden border-l border-rule bg-paper lg:block" />
    </div>
  );
}
