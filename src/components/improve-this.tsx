// "Improve this": every concept page and reader pane invites the person reading it to make the map better.
// Each action opens a prefilled GitHub issue or the data file, so no account system is needed to contribute.
import { REPO } from '@/lib/utils';
import { techOf } from '@/lib/data';

export function ImproveThis({ id }: { id: string }) {
  const tech = techOf(id)?.id.split('/')[1];
  const q = encodeURIComponent(id);
  const actions = [
    { label: 'Suggest something to learn first', href: `${REPO}/issues/new?template=suggest-prerequisite.yml&concept=${q}` },
    { label: 'Report a wrong step', href: `${REPO}/issues/new?template=wrong-prerequisite.yml&concept=${q}` },
    ...(tech ? [{ label: 'Edit the data on GitHub', href: `${REPO}/edit/main/data/${tech}.yaml` }] : []),
  ];
  return (
    <section aria-labelledby={`improve-${q}`} className="border-t border-rule pt-5">
      <h3 id={`improve-${q}`} className="text-sm font-medium text-ink-2">Improve this page</h3>
      <p className="mt-1 text-sm text-ink-3">People who use the map build it. Every change is reviewed in public.</p>
      <ul className="mt-2.5 grid gap-1.5 text-sm">
        {actions.map(a => (
          <li key={a.label}>
            <a href={a.href} target="_blank" rel="noopener" className="link font-medium">{a.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
