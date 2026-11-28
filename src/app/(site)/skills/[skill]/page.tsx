import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConceptTable } from '@/components/concept-table';
import { goalHref, goalsOf, implementationsOf, listOf, node, skills, slugOf, techHref, technologies } from '@/lib/data';

type Params = { skill: string };

// A universal skill, defined once, shown in every technology that implements it: the bridge between stacks.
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
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h1 className="max-w-[16ch] text-(length:--text-section) leading-(--text-section--line-height)">{s.name}</h1>
        <div>
          <p className="max-w-[44ch] text-lead text-ink-2">{s.summary}</p>
          {goalIds.length > 0 && (
            <p className="mt-3 text-[0.9375rem] text-ink-3">
              Part of {goalIds.map((g, i) => <span key={g}>{i > 0 && ', '}<Link href={goalHref(g)} className="text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">{node(g)?.name}</Link></span>)}.
            </p>
          )}
        </div>
      </div>

      <p className="mt-12 max-w-[64ch] text-[0.9375rem] text-ink-2">
        {impl.length > 1
          ? `The same idea in ${listOf(impl.map(g => g.tech.name))}. Know it in one, and in the others it is mostly new syntax.`
          : impl.length === 1
            ? `Mapped in ${impl[0].tech.name} so far. Each technology added to the map appears here beside it, so knowing this skill in one language shortens the climb in the next.`
            : 'No technology implements this skill on the map yet.'}
      </p>

      <div className={impl.length > 1 ? 'mt-8 grid gap-10 lg:grid-cols-2' : 'mt-8 grid gap-10'}>
        {impl.map(g => (
          <section key={g.tech.id} aria-labelledby={`t-${slugOf(g.tech.id)}`}>
            <h2 id={`t-${slugOf(g.tech.id)}`} className="mb-3 text-title leading-(--text-title--line-height)">
              <Link href={techHref(g.tech.id)} className="hover:underline hover:decoration-signal hover:underline-offset-4">In {g.tech.name}</Link>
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
