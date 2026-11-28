import type { Metadata } from 'next';
import { MapExplorer } from '@/components/map/map-explorer';
import { stats } from '@/lib/data';

export const metadata: Metadata = {
  title: 'The whole map',
  description: `Every goal, universal skill and concept on Groundmap in one view: ${stats.concepts} concepts, laid out by what you need to learn first.`,
};

export default function MapPage() {
  return (
    <div className="relative min-h-[80dvh] flex-1">
      <h1 className="sr-only">The whole map</h1>
      <div className="absolute inset-0">
        <MapExplorer />
      </div>
    </div>
  );
}
