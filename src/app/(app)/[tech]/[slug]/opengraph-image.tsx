import { ImageResponse } from 'next/og';
import { concepts, graph, nameOf, node, techOf } from '@/lib/data';

// The social card for a concept: its real path, foundations first, the summit last.
// ImageResponse renders outside the page's CSS, so the brand palette is restated here as the image's own colours.
const INK = '#16202b';
const INK_3 = '#4b5866';
const PAPER = '#f3f6f2';
const CARD = '#fbfcfa';
const RULE = '#cdd6cf';
const OCHRE = '#a8692a';
const SIGNAL = '#c0246c';
const SIGNAL_INK = '#fdf7fa';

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
  const shown = steps.slice(-6);
  const techName = techOf(id)?.name ?? tech;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: PAPER, color: INK, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 700 }}>
          <svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true">
            <g fill="none" stroke={OCHRE} strokeWidth="1.9" strokeLinejoin="round">
              <path d="M3.5 21.5C3.5 13.5 10 6 18 5.5c7-.5 11 4 10.5 11-.5 7-6.5 11.5-14 11.5-7 0-11-2-11-6.5Z" />
              <path d="M8.6 20.6c0-5.5 4-10 9.4-10.3 4.5-.3 6.5 2.5 6.2 6.5-.3 4.2-4.2 7-9 7-4 0-6.6-.8-6.6-3.2Z" />
              <path d="M13.4 19.2c0-2.8 2.1-4.8 4.8-4.8 2.2 0 3 1.4 2.7 3.2-.3 2-1.9 3.2-4 3.2-2 0-3.5-.3-3.5-1.6Z" />
            </g>
            <circle cx="17.4" cy="17.7" r="2" fill={SIGNAL} />
          </svg>
          Groundmap
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 34, color: INK_3 }}>What to learn before</div>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2, lineHeight: 1 }}>{n?.name ?? id}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {shown.map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', padding: '10px 18px', borderRadius: 10, border: `2px solid ${OCHRE}`, background: CARD, fontSize: 26 }}>{nameOf(s)}</div>
                <div style={{ width: 22, height: 2, background: RULE }} />
              </div>
            ))}
            <div style={{ display: 'flex', padding: '10px 18px', borderRadius: 10, background: SIGNAL, color: SIGNAL_INK, fontSize: 26, fontWeight: 700 }}>{n?.name ?? id}</div>
          </div>
          <div style={{ fontSize: 26, color: INK_3 }}>
            {steps.length ? `${steps.length} steps, each linked to the official ${techName} docs` : `A starting point in ${techName}`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
