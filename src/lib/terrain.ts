// The terrain under a learning path: contour lines computed from real prerequisite depth.
// Each concept raises a hill as high as its layer in the path, so the target is the summit.
import { contours } from 'd3-contour';
import { geoPath } from 'd3-geo';

export interface TerrainPoint { x: number; y: number; elev: number }
export interface Terrain {
  x: number; y: number; cell: number; width: number; height: number;
  /** One path per contour level, lowest first; `index` marks every fifth line, as on a printed map. */
  lines: { d: string; index: boolean }[];
}

export function terrain(points: TerrainPoint[], { pad = 200, cell = 10, sigma = 150, levels = 10 } = {}): Terrain {
  if (!points.length) return { x: 0, y: 0, cell, width: 0, height: 0, lines: [] };
  const minX = Math.min(...points.map(p => p.x)) - pad;
  const minY = Math.min(...points.map(p => p.y)) - pad;
  const w = Math.ceil((Math.max(...points.map(p => p.x)) + pad - minX) / cell) + 1;
  const h = Math.ceil((Math.max(...points.map(p => p.y)) + pad - minY) / cell) + 1;
  const values = new Array<number>(w * h);
  const s2 = 2 * sigma * sigma;
  let max = 0;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const px = minX + i * cell, py = minY + j * cell;
      let v = 0;
      for (const p of points) v += p.elev * Math.exp(-((px - p.x) ** 2 + (py - p.y) ** 2) / s2);
      values[j * w + i] = v;
      if (v > max) max = v;
    }
  }
  const thresholds = Array.from({ length: levels }, (_, k) => (max * (k + 1)) / (levels + 1));
  const path = geoPath();
  const lines = contours().size([w, h]).thresholds(thresholds)(values)
    .map((c, k) => ({ d: path(c) ?? '', index: (k + 1) % 5 === 0 }))
    .filter(l => l.d);
  return { x: minX, y: minY, cell, width: w * cell, height: h * cell, lines };
}
