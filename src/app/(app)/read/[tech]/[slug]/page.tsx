import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ReaderView, type Section } from '@/components/reader/reader-view';
import { concepts, node, readable, techOf } from '@/lib/data';

type Params = { tech: string; slug: string };

// Every readable concept is a static reader page, with its official section rendered on the server.
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return concepts.filter(c => readable(c.id)).map(c => { const [tech, slug] = c.id.split('/'); return { tech, slug }; });
}

function sectionOf(id: string): Section {
  return JSON.parse(readFileSync(join(process.cwd(), 'public', 'content', `${id}.json`), 'utf8')) as Section;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { tech, slug } = await params;
  const n = node(`${tech}/${slug}`);
  if (!n) return {};
  return {
    title: `${n.name} in ${techOf(n.id)?.name ?? tech}: read it with what comes first`,
    description: `${n.summary} The official section, with what to learn first beside it.`,
    alternates: { canonical: `/read/${n.id}` },
  };
}

export default async function ReadPage({ params }: { params: Promise<Params> }) {
  const { tech, slug } = await params;
  const id = `${tech}/${slug}`;
  if (node(id)?.type !== 'concept' || !readable(id)) notFound();
  const first = sectionOf(id);
  return (
    <Suspense
      fallback={
        <article className="w-full max-w-[760px] border-r border-rule bg-paper px-5 py-7 sm:px-8">
          <h1 className="text-[clamp(1.625rem,1.3rem+1vw,2.125rem)] leading-tight tracking-[-0.025em]">{node(id)!.name}</h1>
          <div className="doc-prose mt-6" dangerouslySetInnerHTML={{ __html: first.html }} />
        </article>
      }
    >
      <ReaderView first={first} />
    </Suspense>
  );
}
