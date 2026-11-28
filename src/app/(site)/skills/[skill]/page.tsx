import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { ConceptTable } from '@/components/concept-table';
import { goalHref, goalsOf, implementationsOf, listOf, node, skills, slugOf, techHref, technologies } from '@/lib/data';

type Params = { skill: string };

// A skill, defined once, shown in every technology that has it: the bridge between stacks.
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return skills.map(s => ({ skill: slugOf(s.id) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const s = node(`skill/${(await params).skill}`);
  if (!s) return {};
  const techs = implementationsOf(s.id).map(g => g.tech.name);
  return { title: `${s.name} in every language`, description: `${s.summary}${techs.length ? ` How it looks in ${listOf(techs)}.` : ''}` };
}

export default async function SkillPage({ params }: { params: Promise<Params> }) {
  const s = node(`skill/${(await params).skill}`);
  if (!s || s.type !== 'skill') notFound();
  const impl = implementationsOf(s.id);
  const goalIds = goalsOf(s.id);
  const unmapped = technologies.filter(t => !impl.some(g => g.tech.id === t.id));

  return (
    <div className="wrap py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1 text-sm text-ink-3">
          <li><Link href="/explore" className="rounded-sm transition-colors hover:text-ink">Skills</Link></li>
          <li aria-hidden="true"><ChevronRight className="size-3.5" /></li>
          <li aria-current="page" className="text-ink-2">{s.name}</li>
        </ol>
      </nav>
      <h1 className="text-h1">{s.name}</h1>
      <p className="mt-3 max-w-[60ch] text-lead text-ink-2">{s.summary}</p>
      {goalIds.length > 0 && (
        <p className="mt-3 text-[0.9375rem] text-ink-3">
          Part of {goalIds.map((g, i) => <span key={g}>{i > 0 && ', '}<Link href={goalHref(g)} className="link font-medium">{node(g)?.name}</Link></span>)}.
        </p>
      )}

      <p className="mt-10 max-w-[64ch] text-[0.9375rem] text-ink-2">
        {impl.length > 1
          ? `The same idea in ${listOf(impl.map(g => g.tech.name))}. Know it in one, and in the others it is mostly new syntax.`
          : impl.length === 1
            ? `On the map in ${impl[0].tech.name} so far. Each technology added later appears here beside it, so knowing this skill in one language makes the next one quicker.`
            : 'No technology on the map has this skill yet.'}
      </p>

      <div className={impl.length > 1 ? 'mt-6 grid gap-10 lg:grid-cols-2' : 'mt-6 grid gap-10'}>
        {impl.map(g => (
          <section key={g.tech.id} aria-labelledby={`t-${slugOf(g.tech.id)}`}>
            <h2 id={`t-${slugOf(g.tech.id)}`} className="mb-3 text-h3">
              <Link href={techHref(g.tech.id)} className="rounded-sm hover:underline hover:decoration-target hover:underline-offset-4">In {g.tech.name}</Link>
            </h2>
            <ConceptTable items={g.concepts} />
          </section>
        ))}
      </div>

      {unmapped.length > 0 && (
        <p className="mt-10 text-[0.9375rem] text-ink-3">Not mapped yet in {listOf(unmapped.map(t => t.name))}.</p>
      )}
    </div>
  );
}
