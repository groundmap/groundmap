import { ImageResponse } from 'next/og';
import { concepts, graph, nameOf, node, techOf } from '@/lib/data';

// The social card for a concept: its real path, basics first, the concept last.
// ImageResponse renders outside the page's CSS, so the light-mode tokens are restated here as hex.
const PAPER = '#f9f8f6';
const PANEL = '#f5f1ec';
const INK = '#211a14';
const INK_3 = '#6b6159';
const RULE = '#e2dbd2';
const LEARN = '#b5532f';
const LEARN_SOFT = '#fbede6';
const TARGET = INK;
const ON_TARGET = PAPER;

export const alt = 'What to learn before a programming concept, on Groundmap';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return concepts.map(c => { const [tech, slug] = c.id.split('/'); return { tech, slug }; });
}

export default async function Image({ params }: { params: Promise<{ tech: string; slug: string }> }) {
  const { tech, slug } = await params;
  const id = `${tech}/${slug}`;
  const n = node(id);
  const steps = [...(graph.ancestors[id] ?? [])].sort((a, b) => graph.order[a] - graph.order[b]);
  const shown = steps.slice(-5);
  const techName = techOf(id)?.name ?? tech;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: PAPER, color: INK, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600, letterSpacing: -0.5 }}>
          <svg width="44" height="33" viewBox="0 0 24 18" aria-hidden="true">
            <rect x="0" y="14" width="24" height="4" rx="1.25" fill={INK} />
            <rect x="0" y="8" width="24" height="4" rx="1.25" fill={INK} />
            <rect x="12" y="2" width="12" height="4" rx="1.25" fill={LEARN} />
          </svg>
          Groundmap
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 32, color: INK_3 }}>What to learn before</div>
          <div style={{ fontSize: 92, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>{n?.name ?? id}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 20, borderRadius: 14, background: PANEL, border: `1px solid ${RULE}` }}>
            {shown.map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 9, border: `1.5px solid ${RULE}`, background: PAPER, fontSize: 24 }}>
                  <div style={{ width: 14, height: 14, borderRadius: 7, border: `2.5px solid ${LEARN}`, background: LEARN_SOFT }} />
                  {nameOf(s)}
                </div>
                <div style={{ width: 18, height: 2, background: RULE }} />
              </div>
            ))}
            <div style={{ display: 'flex', padding: '10px 16px', borderRadius: 9, background: TARGET, color: ON_TARGET, fontSize: 24, fontWeight: 600 }}>{n?.name ?? id}</div>
          </div>
          <div style={{ fontSize: 24, color: INK_3 }}>
            {steps.length ? `${steps.length} concepts first, each linked to the official ${techName} docs` : `A good place to start in ${techName}`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
