// Game state, rules and scoring. Pure: no DOM, so it runs headless too.
import { SCENES } from './scenes.js';

export const RULES = { pad: 8, missSecs: 5, missCost: 40, hintCost: 60, hints: 3, base: 100, combo: 25, comboCap: 6, timeBonus: 4 };

export function newRound(index) {
  const scene = SCENES[index];
  return { index, scene, found: [], mistakes: 0, hintsLeft: RULES.hints, hintsUsed: 0, ms: 0, penalty: 0, score: 0, streak: 0, bestStreak: 0, hint: null, done: false, result: null };
}

/** Whole seconds on the clock: real play time plus miss penalties. */
export const seconds = (r) => Math.floor(r.ms / 1000) + r.penalty;
export const remaining = (r) => r.scene.diffs.length - r.found.length;
export const isFound = (r, id) => r.found.includes(id);
export function tick(r, dtMs) { if (!r.done) r.ms += dtMs; }

/** The difference under scene point (x, y), nearest first, or null. */
export function hitTest(r, x, y) {
  let best = null, bd = Infinity;
  for (const d of r.scene.diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + RULES.pad && dist < bd) { best = d; bd = dist; }
  }
  return best;
}

/** Resolve a click on either picture: {type:'find'|'again'|'miss'|'none', ...}. */
export function clickAt(r, x, y) {
  if (r.done) return { type: 'none' };
  const d = hitTest(r, x, y);
  if (d && isFound(r, d.id)) return { type: 'again', d };
  if (d) {
    const pts = RULES.base + RULES.combo * Math.min(r.streak, RULES.comboCap);
    r.found.push(d.id);
    r.streak++;
    r.bestStreak = Math.max(r.bestStreak, r.streak);
    r.score += pts;
    if (r.hint && r.hint.id === d.id) r.hint = null;
    if (remaining(r) === 0) finish(r);
    return { type: 'find', d, pts, streak: r.streak, done: r.done };
  }
  r.mistakes++;
  r.streak = 0;
  r.penalty += RULES.missSecs;
  r.score = Math.max(0, r.score - RULES.missCost);
  return { type: 'miss', secs: RULES.missSecs };
}

/** Spend a hint: a soft area (offset from the exact spot) around one unfound difference. */
export function useHint(r) {
  if (r.done || r.hintsLeft <= 0) return null;
  const left = r.scene.diffs.filter((d) => !isFound(r, d.id));
  if (!left.length) return null;
  const d = left[(r.hintsUsed * 3) % left.length];
  r.hintsLeft--;
  r.hintsUsed++;
  r.score = Math.max(0, r.score - RULES.hintCost);
  const a = (d.x * 7 + d.y * 13) % 360 * (Math.PI / 180);
  r.hint = { id: d.id, x: d.x + Math.cos(a) * 28, y: d.y + Math.sin(a) * 28, r: 96 };
  return r.hint;
}

/** Score that earns three stars on a scene: a clean streak with no time bonus. */
export function reference(scene) {
  let s = 0;
  for (let i = 0; i < scene.diffs.length; i++) s += RULES.base + RULES.combo * Math.min(i, RULES.comboCap);
  return s;
}
export function starsFor(scene, score) {
  const ref = reference(scene);
  return score >= ref * 0.9 ? 3 : score >= ref * 0.6 ? 2 : 1;
}

function finish(r) {
  r.done = true;
  const secs = seconds(r);
  const bonus = Math.max(0, r.scene.par - secs) * RULES.timeBonus;
  r.score += bonus;
  r.result = { secs, bonus, mistakes: r.mistakes, hints: r.hintsUsed, score: r.score, stars: starsFor(r.scene, r.score), bestStreak: r.bestStreak };
}

/** Best stars/score per scene, kept in localStorage when it exists. */
const KEY = 'doubletake.best.v1';
export function loadBest() {
  try { return JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') || {}; } catch { return {}; }
}
export function saveBest(best, key, result) {
  const old = best[key];
  if (!old || result.score > old.score) best[key] = { score: result.score, stars: Math.max(result.stars, old?.stars ?? 0) };
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(best)); } catch { /* private mode */ }
  return best;
}
export const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
