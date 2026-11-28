import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { REPO } from '@/components/site-header';

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-[0.9375rem] text-ink-3">
            An open map of programming knowledge. Code under AGPL-3.0, graph data under CC BY-SA 4.0, docs linked and quoted briefly with credit.
          </p>
        </div>
        <nav aria-label="Product" className="text-[0.9375rem]">
          <p className="font-medium text-ink">Product</p>
          <ul className="mt-3 space-y-2 text-ink-2">
            <li><Link className="hover:text-ink hover:underline" href="/explore">Explore</Link></li>
            <li><Link className="hover:text-ink hover:underline" href="/contribute">Verify an edge</Link></li>
            <li><Link className="hover:text-ink hover:underline" href="/go/goroutines">Example: goroutines</Link></li>
          </ul>
        </nav>
        <nav aria-label="Project" className="text-[0.9375rem]">
          <p className="font-medium text-ink">Project</p>
          <ul className="mt-3 space-y-2 text-ink-2">
            <li><a className="hover:text-ink hover:underline" href={REPO}>Source on GitHub</a></li>
            <li><a className="hover:text-ink hover:underline" href={`${REPO}/blob/main/CONTRIBUTING.md`}>Contributing guide</a></li>
            <li><a className="hover:text-ink hover:underline" href={`${REPO}/blob/main/docs/SCHEMA.md`}>Graph schema</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
