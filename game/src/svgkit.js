// Tiny SVG string builders shared by the four scene painters (pure strings, no DOM).
const x = (e) => (e ? ' ' + e : '');
const n = (v) => (typeof v === 'number' ? +v.toFixed(1) : v);
export const rect = (X, Y, w, h, f, e) => `<rect x="${n(X)}" y="${n(Y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${x(e)}/>`;
export const circ = (X, Y, r, f, e) => `<circle cx="${n(X)}" cy="${n(Y)}" r="${n(r)}" fill="${f}"${x(e)}/>`;
export const ell = (X, Y, rx, ry, f, e) => `<ellipse cx="${n(X)}" cy="${n(Y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"${x(e)}/>`;
export const path = (d, f, e) => `<path d="${d}" fill="${f}"${x(e)}/>`;
export const poly = (pts, f, e) => `<polygon points="${pts}" fill="${f}"${x(e)}/>`;
export const line = (x1, y1, x2, y2, s, w, e) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${s}" stroke-width="${w}"${x(e)}/>`;
export const g = (t, inner, e) => `<g${t ? ` transform="${t}"` : ''}${x(e)}>${inner}</g>`;
export const text = (X, Y, size, str, e) => `<text x="${n(X)}" y="${n(Y)}" font-size="${size}" text-anchor="middle"${x(e)}>${str}</text>`;
export const rep = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
const stops = (s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('');
/** Vertical (default) or horizontal linear gradient. */
export const lg = (id, s, horiz) => `<linearGradient id="${id}" x1="0" y1="0" x2="${horiz ? 1 : 0}" y2="${horiz ? 0 : 1}">${stops(s)}</linearGradient>`;
export const rg = (id, s, e) => `<radialGradient id="${id}"${x(e)}>${stops(s)}</radialGradient>`;
/** Five-point star polygon points. */
export function starPts(cx, cy, R, r) {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r : R;
    p += `${n(cx + Math.cos(a) * d)},${n(cy + Math.sin(a) * d)} `;
  }
  return p.trim();
}
/** Point on a quadratic curve p0-p1-p2 at t. */
export const quad = (p0, p1, p2, t) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
