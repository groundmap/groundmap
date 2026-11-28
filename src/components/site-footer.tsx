import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { REPO } from '@/lib/utils';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/docs', label: 'Docs directory' },
      { href: '/map', label: 'The whole map' },
      { href: '/explore', label: 'All concepts' },
      { href: '/goals', label: 'Goals' },
    ],
  },
  {
    title: 'Project',
    links: [
      { href: '/contribute', label: 'Check a step' },
      { href: REPO, label: 'Source on GitHub' },
      { href: `${REPO}/blob/main/CONTRIBUTING.md`, label: 'Contributing guide' },
      { href: `${REPO}/blob/main/docs/SCHEMA.md`, label: 'Data format' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm text-ink-3">
            Open source. Code under AGPL-3.0, data under CC BY-SA 4.0. Official docs are linked, and quoted briefly with credit.
          </p>
        </div>
        {COLUMNS.map(c => (
          <nav key={c.title} aria-label={c.title} className="text-sm">
            <p className="font-medium text-ink">{c.title}</p>
            <ul className="mt-3 grid gap-2 text-ink-2">
              {c.links.map(l => (
                <li key={l.label}>
                  {l.href.startsWith('/')
                    ? <Link className="transition-colors hover:text-ink hover:underline" href={l.href}>{l.label}</Link>
                    : <a className="transition-colors hover:text-ink hover:underline" href={l.href}>{l.label}</a>}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
