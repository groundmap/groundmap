import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { HeroSearch } from '@/components/hero-search';
import { Strata } from '@/components/brand/logo';

// A missing page is usually a missing concept, so the 404 is the search itself, ready to type into.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap grid min-h-[72dvh] items-center gap-x-16 gap-y-10 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <Strata missing className="w-28 sm:w-36" />
          <p className="num mt-6 font-mono text-sm text-ink-3">404</p>
          <h1 className="mt-3 max-w-[14ch] text-h1">We could not find that page</h1>
          <p className="mt-3 max-w-[40ch] text-lead text-ink-2">
            It may have moved, or the concept is not on the map yet. Search for it here.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
            <Link href="/" className="link font-medium">Go to the home page</Link>
            <Link href="/docs" className="link text-ink-2">Browse the docs directory</Link>
          </div>
        </div>
        <HeroSearch />
      </main>
    </>
  );
}
