import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SearchButton } from '@/components/search-button';
import { Mark } from '@/components/brand/logo';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto grid min-h-[70dvh] w-full max-w-[1320px] content-center px-4 py-20 sm:px-6">
        <Mark className="size-14" />
        <h1 className="mt-8 max-w-[16ch] text-(length:--text-section) leading-(--text-section--line-height)">This ground is not surveyed yet</h1>
        <p className="mt-5 max-w-[42ch] text-lead text-ink-2">
          The page or concept you asked for is not on the map. Search for it, or start from the full list.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <SearchButton />
          <Link href="/explore" className="text-[0.9375rem] font-medium underline decoration-rule-2 underline-offset-4 hover:decoration-signal">
            Explore every concept
          </Link>
        </div>
      </main>
    </>
  );
}
