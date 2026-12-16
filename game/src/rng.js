// Seeded randomness: mulberry32 plus small helpers. Game logic never calls Math.random.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const between = (r, a, b) => a + r() * (b - a);
export const pick = (r, list) => list[Math.floor(r() * list.length)];
/** Integer seed from a query string value, else a fallback. */
export function parseSeed(v, fallback = 1) {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) ? n >>> 0 : fallback;
}
