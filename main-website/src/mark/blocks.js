/**
 * The Lucid Clay mark, described once.
 *
 * The logo is a 2 x 2 x 2 cube cut into eight blocks. Each block is a flat
 * profile extruded one unit along an axis, so a block is fully defined by its
 * grid position, its extrusion axis and its profile. The 3D stage, every SVG on
 * the site, the favicon and the share image are all generated from this file.
 *
 * Axes: x runs to the lower right of the logo, z to the lower left, y up.
 * Profile planes (u, v): axis y -> (x, z), axis z -> (x, y), axis x -> (z, y).
 */
const ARC = 20;

/** Quarter disc of radius 1 whose square corner sits at (cu, cv). */
function quarter(cu, cv, n = ARC) {
  const points = [[cu, cv]];
  const su = cu ? -1 : 1;
  const sv = cv ? -1 : 1;
  for (let i = 0; i <= n; i++) {
    const a = (Math.PI / 2) * (i / n);
    points.push([cu + su * Math.cos(a), cv + sv * Math.sin(a)]);
  }
  return points;
}

/** Arch: flat on `side`, half-round on the opposite one. */
function arch(side, n = ARC * 2) {
  const points = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (i / n);
    points.push([0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]);
  }
  points.push([0, 0], [1, 0]);
  if (side === 'v0') return points;
  if (side === 'u0') return points.map(([u, v]) => [v, u]);
  throw new Error(`Unknown arch side: ${side}`);
}

const square = () => [[0, 0], [1, 0], [1, 1], [0, 1]];

/** Order matches the disciplines in src/content/disciplines.js. */
export const BLOCKS = [
  { id: 'software', pos: [1, 1, 1], axis: 'y', profile: quarter(1, 1) },
  { id: 'enterprise', pos: [0, 1, 1], axis: 'z', profile: quarter(0, 1) },
  { id: 'ai', pos: [0, 1, 0], axis: 'y', profile: arch('v0') },
  { id: 'integration', pos: [1, 1, 0], axis: 'x', profile: quarter(0, 0) },
  { id: 'automation', pos: [1, 0, 1], axis: 'x', profile: arch('v0') },
  { id: 'public', pos: [0, 0, 1], axis: 'z', profile: arch('u0') },
  { id: 'logistics', pos: [1, 0, 0], axis: 'y', profile: quarter(0, 0) },
  // Hidden behind the other seven in the logo. A plain cube: nothing shows it.
  { id: 'cloud', pos: [0, 0, 0], axis: 'y', profile: square() },
];

/** Map a profile point (u, v) at extrusion depth w to block-local x, y, z. */
export function toXYZ(axis, u, v, w) {
  if (axis === 'y') return [u, w, v];
  if (axis === 'z') return [u, v, w];
  return [w, v, u];
}
