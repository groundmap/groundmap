import type { Metadata } from 'next';
import { DocsDirectory } from '@/components/docs-directory';
import { catalog, docCategories, plural, surveyedTechs } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Docs directory',
  description: `${catalog.length} official documentation sets across ${docCategories.length} fields, each linked to its source.`,
};

export default function DocsPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <h1 className="text-h1">Docs directory</h1>
      <p className="mt-3 max-w-[60ch] text-lead text-ink-2">
        {plural(catalog.length, 'official doc set')} across {docCategories.length} fields, each linked to its source. Mapped so far: {surveyedTechs()}. Anyone can help map the rest.
      </p>
      <DocsDirectory />
    </div>
  );
}
