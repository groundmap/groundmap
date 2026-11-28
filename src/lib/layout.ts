// Layered left-to-right layout for the path view: foundations on the left, the target on the right.
// Deterministic: the same graph always draws the same way (no physics).

export interface Placed { id: string; layer: number; row: number; x: number; y: number }

export const NODE_W = 228;
export const NODE_H = 52;
const COL_GAP = 72;
const ROW_GAP = 28;

/**
 * @param ids nodes to place, in learning order (prerequisites first)
 * @param requires direct prerequisites of a node; ids outside `ids` are ignored
 */
export function layered(ids: string[], requires: (id: string) => string[]): { placed: Map<string, Placed>; width: number; height: number } {
  const inSet = new Set(ids);
  const layer = new Map<string, number>();
  for (const id of ids) { // ids are in learning order, so every prerequisite already has a layer
    const ps = requires(id).filter(p => inSet.has(p));
    layer.set(id, ps.length ? 1 + Math.max(...ps.map(p => layer.get(p) ?? 0)) : 0);
  }
  const layers: string[][] = [];
  for (const id of ids) (layers[layer.get(id)!] ??= []).push(id);

  // One barycenter sweep: order each layer by the average row of its prerequisites, to reduce crossings.
  const row = new Map<string, number>();
  layers[0]?.forEach((id, i) => row.set(id, i));
  for (let l = 1; l < layers.length; l++) {
    const bary = (id: string) => {
      const rs = requires(id).filter(p => row.has(p)).map(p => row.get(p)!);
      return rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : 0;
    };
    layers[l] = layers[l].map((id, i) => ({ id, i, b: bary(id) })).sort((a, b) => a.b - b.b || a.i - b.i).map(o => o.id);
    layers[l].forEach((id, i) => row.set(id, i));
  }

  const tallest = Math.max(...layers.map(l => l.length));
  const placed = new Map<string, Placed>();
  layers.forEach((ids, l) => {
    const offset = (tallest - ids.length) / 2; // centre short layers against the tallest one
    ids.forEach((id, r) => placed.set(id, {
      id, layer: l, row: r,
      x: l * (NODE_W + COL_GAP),
      y: (r + offset) * (NODE_H + ROW_GAP),
    }));
  });
  return {
    placed,
    width: layers.length * NODE_W + (layers.length - 1) * COL_GAP,
    height: tallest * NODE_H + (tallest - 1) * ROW_GAP,
  };
}
