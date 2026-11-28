import type { Metadata } from 'next';
import { DocsDirectory } from '@/components/docs-directory';
import { catalog, docCategories, plural, surveyedTechs } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Every doc, one front door',
  description: `${catalog.length} official documentation sets across ${docCategories.length} fields, each linked to its source, with the ground mapped under them as the community surveys them.`,
};

export default function DocsPage() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h1 className="max-w-[14ch] text-(length:--text-section) leading-(--text-section--line-height)">Every doc, one front door</h1>
        <p className="max-w-[44ch] text-lead text-ink-2">
          {plural(catalog.length, 'official doc set')} across {docCategories.length} fields. Mapped so far: {surveyedTechs()}. Every other one is a link away, and open for anyone to map.
        </p>
      </div>
      <DocsDirectory />
    </div>
  );
}
