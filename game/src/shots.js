// Deterministic screenshot state setup for ?shot=kyoto|reef|street|complete&seed=N.
// Uses real game state transitions (newRound, clickAt, tick, useHint) so screenshots are genuine game states.
import { newRound, clickAt, tick, useHint } from './state.js';

function findIds(round, ids) {
  for (const id of ids) {
    const d = round.scene.diffs.find((item) => item.id === id);
    if (d) clickAt(round, d.x, d.y);
  }
}

/**
 * Build a deterministic view state for a requested screenshot mode, or return null for normal play.
 * Returned descriptor tells main/render what screen, round, cursor, lens, and hint to display.
 */
export function buildShot(mode, seed) {
  if (!mode) return null;

  if (mode === 'kyoto') {
    const round = newRound(0);
    tick(round, 34000);
    findIds(round, ['lantern', 'koi', 'cat']);
    return {
      mode,
      seed,
      screen: 'play',
      round,
      crosshair: { side: 'right', x: 430, y: 105, visible: true },
      lens: null,
      hintActive: false,
    };
  }

  if (mode === 'reef') {
    const round = newRound(1);
    tick(round, 47000);
    findIds(round, ['tank', 'jelly', 'clown', 'anchor']);
    useHint(round);
    return {
      mode,
      seed,
      screen: 'play',
      round,
      crosshair: { side: 'left', x: 300, y: 240, visible: false },
      lens: null,
      hintActive: true,
    };
  }

  if (mode === 'street') {
    const round = newRound(2);
    tick(round, 62000);
    findIds(round, ['clock', 'awning', 'book', 'cup', 'lamp']);
    return {
      mode,
      seed,
      screen: 'play',
      round,
      crosshair: { side: 'right', x: 690, y: 375, visible: false },
      lens: { side: 'right', x: 450, y: 385 },
      hintActive: false,
    };
  }

  if (mode === 'complete') {
    const round = newRound(0);
    tick(round, 52000);
    // One minor miss so mistakes chip looks realistic, then find all 8 for a 3-star complete card
    for (const d of round.scene.diffs) clickAt(round, d.x, d.y);
    return {
      mode,
      seed,
      screen: 'complete',
      round,
      crosshair: { side: 'left', x: 400, y: 300, visible: false },
      lens: null,
      hintActive: false,
    };
  }

  return null;
}
