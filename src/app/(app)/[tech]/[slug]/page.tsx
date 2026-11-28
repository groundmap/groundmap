import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConceptView } from '@/components/path/concept-view';
import { concepts, node, plural, stepsBefore, techOf } from '@/lib/data';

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
    description: `${n.summary} ${plural(stepsBefore(n.id), 'prerequisite')} to learn first, each linked to the official ${techName} docs.`,
    alternates: { canonical: `/${n.id}` },
  };
}

export default async function ConceptPage({ params }: { params: Promise<Params> }) {
  const { tech, slug } = await params;
  const id = `${tech}/${slug}`;
  if (node(id)?.type !== 'concept') notFound();
  return <ConceptView target={id} />;
}
