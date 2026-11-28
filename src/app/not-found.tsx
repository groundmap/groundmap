import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SearchButton } from '@/components/search-button';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap grid min-h-[70dvh] content-center py-20">
        <p className="num font-mono text-sm text-ink-3">404</p>
        <h1 className="mt-3 max-w-[18ch] text-h1">We could not find that page</h1>
        <p className="mt-3 max-w-[48ch] text-lead text-ink-2">
          It may have moved, or the concept is not on the map yet. Search for it, or browse everything we have.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <SearchButton />
          <Link href="/explore" className={buttonVariants({ variant: 'outline', size: 'lg' })}>All concepts</Link>
        </div>
      </main>
    </>
  );
}
