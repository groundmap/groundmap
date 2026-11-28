import { SiteHeader } from '@/components/site-header';

// The working surface: a full-height app under the site header, no footer.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <SiteHeader />
      <main id="main" className="flex flex-1 flex-col lg:min-h-0">{children}</main>
    </div>
  );
}
