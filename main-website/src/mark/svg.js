import { BLOCKS, toXYZ } from './blocks.js';

const COS30 = Math.cos(Math.PI / 6);
const project = ([x, y, z]) => [(x - z) * COS30, (x + z) * 0.5 - y];
const sub = (a, b) => a.map((n, i) => n - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((n) => n / l); };
const f = (n) => String(Math.round(n * 1000) / 1000);

// Sampled from the supplied logo: top, right-hand and left-hand faces, and undersides.
const TOP = [58, 144, 255];
const RIGHT = [20, 83, 230];
const LEFT = [48, 129, 254];
const UNDER = [12, 58, 188];

function shade(n) {
  const [x, y, z] = n;
  const parts = [[x * x, x > 0 ? RIGHT : UNDER], [y * y, y > 0 ? TOP : UNDER], [z * z, z > 0 ? LEFT : UNDER]];
  const rgb = [0, 1, 2].map((c) => Math.round(parts.reduce((s, [w, col]) => s + w * col[c], 0)));
  return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// A separate material for the enquiry mark: preserve the existing geometry
// and give each visible face a distinct light value on the cobalt background.
const BRIEF_IDLE = [[19, 55, 146], [127, 190, 255], [58, 133, 234], [18, 48, 131]];
const BRIEF_SELECTED = [[165, 198, 245], [255, 255, 255], [218, 234, 255], [139, 178, 235]];

function briefShade(n, palette) {
  const weights = n.map((v) => v * v);
  const rgb = [0, 1, 2].map((c) => Math.round(
    weights.reduce((sum, w, i) => sum + w * palette[n[i] >= 0 ? i : 3][c], 0)
  ));
  return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
}

function faces(block, offset) {
  const { axis, profile, pos } = block;
  const at = (u, v, w) => toXYZ(axis, u, v, w).map((n, i) => n + pos[i] + offset[i]);
  const mid = [0.5, 0.5, 0.5].map((n, i) => n + pos[i] + offset[i]);
  const polys = [0, 1].map((w) => profile.map(([u, v]) => at(u, v, w)));
  profile.forEach((p, i) => {
    const q = profile[(i + 1) % profile.length];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6) return;
    polys.push([at(...p, 0), at(...q, 0), at(...q, 1), at(...p, 1)]);
  });
  return polys.map((pts, i) => {
    let n = unit(cross(sub(pts[1], pts[0]), sub(pts[pts.length > 4 ? Math.floor(pts.length / 2) : 2], pts[0])));
    const c = pts.reduce((s, p) => s.map((v, k) => v + p[k] / pts.length), [0, 0, 0]);
    if (n.reduce((s, v, k) => s + v * (c[k] - mid[k]), 0) < 0) n = n.map((v) => -v);
    return { pts, n, cap: i < 2 };
  }).filter((face) => face.n[0] + face.n[1] + face.n[2] > 1e-3);
}

function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const h = [];
    for (const q of list) {
      while (h.length > 1) {
        const [a, b] = [h[h.length - 2], h[h.length - 1]];
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 1e-9) break;
        h.pop();
      }
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
}

const path = (pts) => 'M' + pts.map((p) => p.map(f).join(' ')).join('L') + 'Z';

/** SVG group for one block. mode: 'solid' uses logo colours, 'line' is wireframe, 'brief' is selectable shaded geometry. */
export function blockGroup(block, { offset = [0, 0, 0], mode = 'solid' } = {}) {
  const list = faces(block, offset);
  if (mode === 'line') {
    const outline = path(hull(list.flatMap((l) => l.pts.map(project))));
    const caps = list.filter((l) => l.cap).map((l) => path(l.pts.map(project))).join('');
    return `<g class="b-line" data-block="${block.id}"><path class="b-fill" d="${outline}"/><path class="b-edge" d="${outline}${caps}"/></g>`;
  }
  if (mode === 'brief') {
    const paths = new Map();
    for (const face of list) {
      const idle = briefShade(face.n, BRIEF_IDLE);
      const selected = briefShade(face.n, BRIEF_SELECTED);
      const key = idle + ':' + selected;
      paths.set(key, (paths.get(key) || '') + path(face.pts.map(project)));
    }
    const shaded = [...paths].map(([key, d]) => {
      const [idle, selected] = key.split(':');
      return `<path class="b-face" fill="${idle}" stroke="${idle}" style="--face-idle:${idle};--face-selected:${selected}" d="${d}"/>`;
    }).join('');
    return `<g class="b-volume" data-block="${block.id}">${shaded}</g>`;
  }
  // Merge neighbouring facets of the same colour to keep the markup small.
  const paths = new Map();
  for (const l of list) {
    const c = shade(l.n);
    paths.set(c, (paths.get(c) || '') + path(l.pts.map(project)));
  }
  return `<g data-block="${block.id}">${[...paths].map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join('')}</g>`;
}

/**
 * Render a set of blocks. `layout` maps block id -> { offset, mode } or null to skip.
 * viewBox is computed from the contents unless given.
 */
export function markSVG({ layout = () => ({}), attrs = '', pad = 0.06, box } = {}) {
  const items = BLOCKS.map((b) => ({ b, o: layout(b) })).filter((i) => i.o)
    .sort((p, q) => {
      const d = (i) => i.b.pos.reduce((s, n, k) => s + n + (i.o.offset?.[k] || 0), 0);
      return d(p) - d(q);
    });
  const pts = items.flatMap(({ b, o }) => faces(b, o.offset || [0, 0, 0]).flatMap((l) => l.pts.map(project)));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const vb = box || [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2];
  return `<svg viewBox="${vb.map(f).join(' ')}" stroke-width=".008" stroke-linejoin="round" ${attrs}>${items.map(({ b, o }) => blockGroup(b, o)).join('')}</svg>`;
}
