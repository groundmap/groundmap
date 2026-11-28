import { SiteHeader } from '@/components/site-header';

// The working surface: a full-height app under the site header, no footer.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
