// Boot, campaign flow, keyboard + mouse input, game loop, and deterministic screenshot mode.
import { SCENES } from './scenes.js';
import { newRound, tick, clickAt, useHint, loadBest, saveBest, remaining } from './state.js';
import { parseSeed } from './rng.js';
import { createRenderer } from './render.js';
import { buildShot } from './shots.js';
import * as audio from './audio.js';

const params = new URLSearchParams(location.search);
const seed = parseSeed(params.get('seed'), 7);
const shotMode = params.get('shot');

const view = createRenderer();
const best = loadBest();
const campaignResults = {};

let screen = 'title'; // 'title' | 'play' | 'pause' | 'complete' | 'campaign'
let round = newRound(0);
let zoomToggle = false;
let zHeld = false;
let hintTimer = null;
let pointerPos = null; // { side: 'left'|'right', x, y }
const crosshair = { side: 'left', x: 400, y: 300, visible: false };
const heldKeys = new Set();

const zoomActive = () => zoomToggle || zHeld;

function syncLens() {
  if (!zoomActive() || screen !== 'play') {
    view.renderLens(null);
    return;
  }
  const target = pointerPos ?? { side: crosshair.side, x: crosshair.x, y: crosshair.y };
  view.renderLens(target);
}

function clearHintTimer() {
  if (hintTimer) {
    clearTimeout(hintTimer);
    hintTimer = null;
  }
}

function openTitle() {
  clearHintTimer();
  screen = 'title';
  zoomToggle = false;
  zHeld = false;
  view.renderLens(null);
  view.renderTitle(best, seed, (idx) => {
    audio.playClick();
    startScene(idx);
  });
  view.showOverlay('title');
  view.announce('DOUBLETAKE gallery menu. Choose a scene to begin.');
}

function startScene(index) {
  clearHintTimer();
  round = newRound(index);
  screen = 'play';
  crosshair.side = 'left';
  crosshair.x = 400;
  crosshair.y = 300;
  crosshair.visible = false;
  view.mountScene(round.scene, seed);
  view.renderMarkers(round);
  view.renderHint(null);
  view.renderCrosshair(crosshair);
  view.renderHud(round, zoomActive(), audio.isMuted());
  view.showOverlay(null);
  syncLens();
  view.announce(`${round.scene.name}. Find ${round.scene.diffs.length} differences.`);
}

function handleSpot(side, x, y) {
  if (screen !== 'play' || round.done) return;
  const res = clickAt(round, x, y);
  if (res.type === 'find') {
    audio.playFind(res.streak);
    if (!round.hint) {
      clearHintTimer();
      view.renderHint(null);
    }
    view.renderMarkers(round, res.d.id);
    view.spawnSparkles(res.d.x, res.d.y, res.pts);
    view.renderHud(round, zoomActive(), audio.isMuted());
    view.announce(`Found ${res.d.name}. ${remaining(round)} remaining.`);
    if (res.done) onSceneComplete();
  } else if (res.type === 'miss') {
    audio.playMiss();
    view.spawnMiss(side, x, y, res.secs);
    view.renderHud(round, zoomActive(), audio.isMuted());
    view.announce(`Miss! Plus ${res.secs} seconds penalty.`);
  }
}

function onSceneComplete() {
  clearHintTimer();
  view.renderHint(null);
  view.renderLens(null);
  screen = 'complete';
  saveBest(best, round.scene.key, round.result);
  campaignResults[round.scene.key] = { ...round.result };
  const isLast = round.index >= SCENES.length - 1;
  view.renderComplete(round, isLast);
  view.showOverlay('complete');
  audio.playComplete();
  view.launchConfetti();
  view.announce(`${round.scene.name} complete! Score ${round.result.score}, ${round.result.stars} stars.`);
}

function triggerHint() {
  if (screen !== 'play' || round.done) return;
  const hint = useHint(round);
  if (!hint) return;
  audio.playHint();
  view.renderHint(hint);
  view.renderHud(round, zoomActive(), audio.isMuted());
  clearHintTimer();
  hintTimer = setTimeout(() => {
    if (round.hint === hint) round.hint = null;
    view.renderHint(null);
    hintTimer = null;
  }, 2200);
  view.announce('Hint activated.');
}

function togglePause() {
  if (screen === 'play') {
    screen = 'pause';
    view.renderLens(null);
    view.renderPause(round);
    view.showOverlay('pause');
    audio.playClick();
  } else if (screen === 'pause') {
    screen = 'play';
    view.showOverlay(null);
    syncLens();
    audio.playClick();
  }
}

function openCampaignComplete() {
  screen = 'campaign';
  // Fill any scenes played earlier from saved best if user jumped straight to scene 4
  for (const s of SCENES) {
    if (!campaignResults[s.key] && best[s.key]) {
      campaignResults[s.key] = { score: best[s.key].score, stars: best[s.key].stars, secs: s.par };
    }
  }
  view.renderCampaign(campaignResults);
  view.showOverlay('campaign');
  view.launchConfetti();
  audio.playComplete();
}

function bindPictureEvents(svg, side) {
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    audio.unlock();
    const pt = view.clientToScene(svg, e.clientX, e.clientY);
    pointerPos = { side, x: pt.x, y: pt.y };
    crosshair.side = side;
    crosshair.x = pt.x;
    crosshair.y = pt.y;
    crosshair.visible = false;
    view.renderCrosshair(crosshair);
    handleSpot(side, pt.x, pt.y);
    syncLens();
  });

  svg.addEventListener('pointermove', (e) => {
    const pt = view.clientToScene(svg, e.clientX, e.clientY);
    pointerPos = { side, x: pt.x, y: pt.y };
    if (zoomActive() && screen === 'play') view.renderLens(pointerPos);
  });

  svg.addEventListener('pointerleave', () => {
    if (pointerPos && pointerPos.side === side) pointerPos = null;
    if (zoomActive() && screen === 'play' && !crosshair.visible) view.renderLens(null);
  });
}

function bindControls() {
  bindPictureEvents(view.els.svgLeft, 'left');
  bindPictureEvents(view.els.svgRight, 'right');

  view.els.btnHint.addEventListener('click', () => { audio.unlock(); triggerHint(); });
  view.els.btnZoom.addEventListener('click', () => {
    audio.playClick();
    zoomToggle = !zoomToggle;
    view.renderHud(round, zoomActive(), audio.isMuted());
    syncLens();
  });
  document.getElementById('btn-pause').addEventListener('click', () => { audio.unlock(); togglePause(); });
  document.getElementById('btn-menu').addEventListener('click', () => { audio.playClick(); openTitle(); });
  view.els.btnMute.addEventListener('click', () => {
    audio.toggleMute();
    if (!audio.isMuted()) audio.playClick();
    view.renderHud(round, zoomActive(), audio.isMuted());
  });

  document.getElementById('btn-start-campaign').addEventListener('click', () => {
    audio.playClick();
    startScene(0);
  });
  document.getElementById('btn-resume').addEventListener('click', () => togglePause());
  document.getElementById('btn-restart-pause').addEventListener('click', () => {
    audio.playClick();
    startScene(round.index);
  });
  document.getElementById('btn-menu-pause').addEventListener('click', () => {
    audio.playClick();
    openTitle();
  });
  view.els.btnNextScene.addEventListener('click', () => {
    audio.playClick();
    if (round.index < SCENES.length - 1) startScene(round.index + 1);
    else openCampaignComplete();
  });
  document.getElementById('btn-replay-scene').addEventListener('click', () => {
    audio.playClick();
    startScene(round.index);
  });
  document.getElementById('btn-menu-complete').addEventListener('click', () => {
    audio.playClick();
    openTitle();
  });
  document.getElementById('btn-play-again').addEventListener('click', () => {
    audio.playClick();
    for (const k of Object.keys(campaignResults)) delete campaignResults[k];
    startScene(0);
  });
  document.getElementById('btn-menu-campaign').addEventListener('click', () => {
    audio.playClick();
    openTitle();
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'm') {
      audio.toggleMute();
      if (!audio.isMuted()) audio.playClick();
      view.renderHud(round, zoomActive(), audio.isMuted());
      return;
    }
    if (k === 'escape') {
      if (screen === 'play' || screen === 'pause') { e.preventDefault(); togglePause(); }
      else if (screen === 'complete' || screen === 'campaign') { e.preventDefault(); openTitle(); }
      return;
    }
    if (screen !== 'play') return;

    if (k === 'h') { e.preventDefault(); triggerHint(); return; }
    if (k === 'z') {
      e.preventDefault();
      if (!zHeld) {
        zHeld = true;
        view.renderHud(round, zoomActive(), audio.isMuted());
        syncLens();
      }
      return;
    }
    if (k === 'tab') {
      e.preventDefault();
      crosshair.side = crosshair.side === 'left' ? 'right' : 'left';
      crosshair.visible = true;
      pointerPos = null;
      audio.playClick();
      view.renderCrosshair(crosshair);
      syncLens();
      return;
    }
    if (k === 'enter' || k === ' ') {
      e.preventDefault();
      if (!crosshair.visible) {
        crosshair.visible = true;
        view.renderCrosshair(crosshair);
      } else {
        handleSpot(crosshair.side, crosshair.x, crosshair.y);
      }
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      heldKeys.add(k);
      crosshair.visible = true;
      pointerPos = null;
      view.renderCrosshair(crosshair);
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    heldKeys.delete(k);
    if (k === 'z') {
      zHeld = false;
      view.renderHud(round, zoomActive(), audio.isMuted());
      syncLens();
    }
  });

  window.addEventListener('blur', () => {
    heldKeys.clear();
    if (zHeld) {
      zHeld = false;
      view.renderHud(round, zoomActive(), audio.isMuted());
      syncLens();
    }
  });
}

function runLoop() {
  let prev = performance.now();
  let animSec = 0;
  let lastShownSec = -1;

  function frame(now) {
    const dt = Math.min(100, now - prev);
    prev = now;

    if (screen === 'play' && !round.done) {
      tick(round, dt);
      animSec += dt / 1000;
      view.renderIdle(animSec);

      // Keyboard crosshair movement
      let dx = 0, dy = 0;
      if (heldKeys.has('arrowleft') || heldKeys.has('a')) dx -= 1;
      if (heldKeys.has('arrowright') || heldKeys.has('d')) dx += 1;
      if (heldKeys.has('arrowup') || heldKeys.has('w')) dy -= 1;
      if (heldKeys.has('arrowdown') || heldKeys.has('s')) dy += 1;
      if (dx || dy) {
        const speed = (heldKeys.has('shift') ? 160 : 340) * (dt / 1000);
        const len = Math.hypot(dx, dy);
        crosshair.x = Math.max(12, Math.min(788, crosshair.x + (dx / len) * speed));
        crosshair.y = Math.max(12, Math.min(588, crosshair.y + (dy / len) * speed));
        view.renderCrosshair(crosshair);
        if (zoomActive()) syncLens();
      }

      const curSec = Math.floor(round.ms / 1000) + round.penalty;
      if (curSec !== lastShownSec) {
        lastShownSec = curSec;
        view.renderHud(round, zoomActive(), audio.isMuted());
      }
    }

    view.stepConfetti();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function boot() {
  const shot = buildShot(shotMode, seed);
  if (shot) {
    document.body.classList.add('shot-mode');
    round = shot.round;
    screen = shot.screen;
    zoomToggle = !!shot.lens;
    view.mountScene(round.scene, shot.seed);
    view.renderIdle(0.6);
    view.renderMarkers(round);
    view.renderHint(shot.hintActive ? round.hint : null);
    view.renderCrosshair(shot.crosshair);
    view.renderLens(shot.lens);
    view.renderHud(round, zoomToggle, false);
    if (shot.screen === 'complete') {
      view.renderComplete(round, false);
      view.showOverlay('complete');
    } else {
      view.showOverlay(null);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.__shotReady = true;
    }));
    return;
  }

  // Mount scene 0 behind the gallery menu so the gallery stage is already visible underneath
  view.mountScene(SCENES[0], seed);
  view.renderHud(round, false, audio.isMuted());
  view.renderMarkers(round);
  bindControls();
  openTitle();
  runLoop();
}

boot();
