// "Improve this": every concept page and reader pane invites the person reading it to make the map better.
// Each action opens a prefilled GitHub issue or the data file, so no account system is needed to contribute.
import { REPO } from '@/components/site-header';
import { techOf } from '@/lib/data';

export function ImproveThis({ id }: { id: string }) {
  const tech = techOf(id)?.id.split('/')[1];
  const q = encodeURIComponent(id);
  const actions = [
    { label: 'Suggest a missing prerequisite', href: `${REPO}/issues/new?template=suggest-prerequisite.yml&concept=${q}` },
    { label: 'Report a wrong one', href: `${REPO}/issues/new?template=wrong-prerequisite.yml&concept=${q}` },
    ...(tech ? [{ label: 'Verify or edit it in the data', href: `${REPO}/edit/main/data/${tech}.yaml` }] : []),
  ];
  return (
    <section aria-label="Improve this" className="rounded-xl border border-dashed border-rule-2 p-4">
      <h3 className="font-sans text-sm font-medium tracking-normal text-ink-3">Improve this</h3>
      <p className="mt-1 text-sm text-ink-2">The map is built by the people who use it. Every fix is reviewed in the open.</p>
      <ul className="mt-2 grid gap-1 text-sm">
        {actions.map(a => (
          <li key={a.label}>
            <a href={a.href} target="_blank" rel="noopener" className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">{a.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
