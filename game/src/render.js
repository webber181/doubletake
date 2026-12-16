// DOM & SVG renderer: shared defs, twin canvases, HUD, markers, magnifier lens, idle ambiance, confetti.
import { SCENES, paint, allDefs } from './scenes.js';
import { seconds, remaining, fmtTime } from './state.js';
import { mulberry32, between } from './rng.js';

const $ = (id) => document.getElementById(id);

export function createRenderer() {
  const els = {
    app: $('app'),
    defs: $('shared-defs'),
    hudScene: $('hud-scene'),
    hudBanner: $('hud-banner'),
    cntFound: $('cnt-found'),
    cntLeft: $('cnt-left'),
    progressFill: $('progress-fill'),
    chipTime: $('chip-time'),
    labelTime: $('label-time'),
    statTime: $('stat-time'),
    statScore: $('stat-score'),
    statMistakes: $('stat-mistakes'),
    chipMistakes: $('chip-mistakes'),
    chipStreak: $('chip-streak'),
    statStreak: $('stat-streak'),
    btnHint: $('btn-hint'),
    hintCount: $('hint-count'),
    btnZoom: $('btn-zoom'),
    btnMute: $('btn-mute'),
    frameLeft: $('frame-left'),
    frameRight: $('frame-right'),
    svgLeft: $('svg-left'),
    svgRight: $('svg-right'),
    foundChips: $('found-chips'),
    ovTitle: $('overlay-title'),
    ovPause: $('overlay-pause'),
    ovComplete: $('overlay-complete'),
    ovCampaign: $('overlay-campaign'),
    sceneGrid: $('scene-grid'),
    seedNote: $('seed-note'),
    pauseScene: $('pause-scene'),
    pauseProgress: $('pause-progress'),
    compScene: $('comp-scene'),
    compStars: $('comp-stars'),
    compNote: $('comp-note'),
    compScore: $('comp-score'),
    compTime: $('comp-time'),
    compMistakes: $('comp-mistakes'),
    compHints: $('comp-hints'),
    btnNextScene: $('btn-next-scene'),
    campStars: $('camp-stars'),
    campSummary: $('camp-summary'),
    campList: $('camp-list'),
    confetti: $('confetti'),
    srStatus: $('sr-status'),
  };

  // Mount all scene gradients + global filters once in the hidden SVG paint server
  els.defs.innerHTML = `<defs>${allDefs()}
    <filter id="ring-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2" stdDeviation="3.5" flood-color="#000" flood-opacity="0.7"/>
      <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#2ee88a" flood-opacity="0.6"/>
    </filter>
    <filter id="hint-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#ffd866" flood-opacity="0.85"/>
    </filter>
    <radialGradient id="lens-glass" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.24"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.03"/>
      <stop offset="100%" stop-color="#0b1420" stop-opacity="0.26"/>
    </radialGradient>
  </defs>`;

  let idleItems = [];
  let idleKind = 'petal';
  let confettiParts = [];
  let confettiCtx = els.confetti.getContext('2d');
  let lastFoundCount = 0;

  function announce(msg) {
    els.srStatus.textContent = msg;
  }

  function starsHtml(count, total = 3) {
    let s = '';
    for (let i = 0; i < total; i++) s += i < count ? '&#9733;' : '<span class="empty">&#9733;</span>';
    return s;
  }

  function renderTitle(best, seed, onSelect) {
    els.seedNote.textContent = `Exhibition Seed #${seed}`;
    els.sceneGrid.innerHTML = '';
    SCENES.forEach((scene, i) => {
      const rec = best[scene.key];
      const stars = rec?.stars ?? 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-card';
      btn.innerHTML = `
        <div class="scene-thumb"><svg viewBox="0 0 800 600" aria-hidden="true">${paint(scene, false)}</svg></div>
        <div class="scene-card-info">
          <div class="scene-card-top">
            <span class="scene-card-num">Gallery ${i + 1}</span>
            <span class="scene-card-stars" aria-label="${stars} of 3 stars">${starsHtml(stars)}</span>
          </div>
          <div class="scene-card-name">${scene.name}</div>
          <div class="scene-card-blurb">${scene.blurb}</div>
          <div class="scene-card-foot">
            <span>${scene.diffs.length} differences</span>
            <span>${rec ? `Best ${rec.score}` : `Par ${fmtTime(scene.par)}`}</span>
          </div>
        </div>`;
      btn.addEventListener('click', () => onSelect(i));
      els.sceneGrid.appendChild(btn);
    });
  }

  function showOverlay(name) {
    els.ovTitle.classList.toggle('hidden', name !== 'title');
    els.ovPause.classList.toggle('hidden', name !== 'pause');
    els.ovComplete.classList.toggle('hidden', name !== 'complete');
    els.ovCampaign.classList.toggle('hidden', name !== 'campaign');
  }

  /** Build both picture SVGs for a scene and initialize deterministic idle ambiance items. */
  function mountScene(scene, seed) {
    lastFoundCount = 0;
    const makeSvg = (side, twin) => `
      <defs>
        <clipPath id="lens-clip-${side}"><circle id="lens-circle-${side}" cx="-200" cy="-200" r="92"/></clipPath>
      </defs>
      <g id="art-${side}">${paint(scene, twin)}</g>
      <g id="idle-${side}" pointer-events="none"></g>
      <g id="hint-${side}" pointer-events="none"></g>
      <g id="markers-${side}" pointer-events="none"></g>
      <g id="fx-${side}" pointer-events="none"></g>
      <g id="crosshair-${side}" pointer-events="none"></g>
      <g id="lens-${side}" pointer-events="none"></g>`;
    els.svgLeft.innerHTML = makeSvg('left', false);
    els.svgRight.innerHTML = makeSvg('right', true);
    els.hudScene.textContent = scene.name;
    els.hudBanner.textContent = `FIND ${scene.diffs.length} DIFFERENCES`;

    // Seeded idle ambiance particles (kept soft and never obscuring differences)
    idleKind = scene.idle;
    const r = mulberry32(seed ^ (scene.key.charCodeAt(0) * 997));
    idleItems = [];
    const count = idleKind === 'steam' ? 10 : 14;
    for (let i = 0; i < count; i++) {
      idleItems.push({
        x: idleKind === 'steam' ? between(r, 64, 96) : between(r, 20, 780),
        y: idleKind === 'steam' ? between(r, 240, 342) : between(r, 20, 580),
        phase: between(r, 0, Math.PI * 2),
        speed: between(r, 12, 28),
        size: idleKind === 'steam' ? between(r, 9, 20) : between(r, 3.5, 7),
        rot: between(r, 0, 360),
        drift: between(r, -16, 16),
      });
    }
    renderIdle(0);
  }

  /** Advance or evaluate gentle idle ambiance at time `tSec` (deterministic for screenshots at t=0). */
  function renderIdle(tSec) {
    let markup = '';
    for (let i = 0; i < idleItems.length; i++) {
      const p = idleItems[i];
      if (idleKind === 'petal') {
        const x = ((p.x + tSec * (14 + p.drift * 0.4) + Math.sin(tSec * 1.4 + p.phase) * 18) % 820 + 820) % 820 - 10;
        const y = ((p.y + tSec * p.speed) % 620 + 620) % 620 - 10;
        const rot = (p.rot + tSec * 38) % 360;
        markup += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${p.size.toFixed(1)}" ry="${(p.size * 0.55).toFixed(1)}" fill="#ffd4e3" opacity="0.72" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      } else if (idleKind === 'bubble') {
        const x = p.x + Math.sin(tSec * 1.6 + p.phase) * 10;
        const y = 600 - (((600 - p.y + tSec * (p.speed * 1.1)) % 610 + 610) % 610);
        markup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.size.toFixed(1)}" fill="none" stroke="#d9fbff" stroke-width="1.4" opacity="0.55"/>`;
      } else if (idleKind === 'leaf') {
        const x = ((p.x + tSec * (18 + p.drift * 0.4) + Math.sin(tSec * 1.3 + p.phase) * 20) % 820 + 820) % 820 - 10;
        const y = ((p.y + tSec * p.speed) % 620 + 620) % 620 - 10;
        const rot = (p.rot + tSec * 45) % 360;
        const c = i % 3 === 0 ? '#e86f30' : i % 3 === 1 ? '#f2b138' : '#c8422a';
        markup += `<path d="M0 -6 Q5 0 0 6 Q-5 0 0 -6Z" fill="${c}" opacity="0.72" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"/>`;
      } else {
        // gentle steam puffs drifting up-right from smokestack (76, 338)
        const life = ((tSec * 0.24 + p.phase / 6.283) % 1 + 1) % 1;
        const x = 76 + life * 175 + Math.sin(life * 5 + p.phase) * 8;
        const y = 336 - life * 82 - Math.sin(life * 2.5) * 12;
        const rad = p.size * (0.65 + life * 1.35);
        const op = Math.sin(life * Math.PI) * 0.28;
        markup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="#dfe7fa" opacity="${op.toFixed(2)}"/>`;
      }
    }
    const il = $('idle-left'), ir = $('idle-right');
    if (il) il.innerHTML = markup;
    if (ir) ir.innerHTML = markup;
  }

  function renderHud(round, zoomOn, muted) {
    const total = round.scene.diffs.length;
    const found = round.found.length;
    const left = remaining(round);
    els.cntFound.textContent = String(found);
    els.cntLeft.textContent = String(left);
    els.progressFill.style.width = `${(found / total) * 100}%`;
    const secs = seconds(round);
    els.statTime.textContent = fmtTime(secs);
    els.labelTime.textContent = `Par ${fmtTime(round.scene.par)}`;
    const ratio = secs / round.scene.par;
    els.chipTime.classList.toggle('pace-mid', !round.done && ratio >= 0.7 && ratio < 1);
    els.chipTime.classList.toggle('pace-hot', !round.done && ratio >= 1);
    els.statScore.textContent = String(round.score);
    els.statMistakes.textContent = String(round.mistakes);
    els.chipMistakes.classList.toggle('warn', round.mistakes > 0);
    els.chipStreak.hidden = round.streak < 2;
    els.statStreak.textContent = `x${round.streak}`;
    els.hintCount.textContent = String(round.hintsLeft);
    els.btnHint.disabled = round.done || round.hintsLeft <= 0;
    els.btnZoom.classList.toggle('active', zoomOn);
    els.svgLeft.classList.toggle('zoom-on', zoomOn);
    els.svgRight.classList.toggle('zoom-on', zoomOn);
    els.btnMute.textContent = muted ? 'Muted' : 'Sound';
    els.btnMute.classList.toggle('active', muted);
  }

  /** Render thick glowing rings + check badges on BOTH pictures for all found differences. */
  function renderMarkers(round, newestId = null) {
    const html = round.found.map((id) => {
      const d = round.scene.diffs.find((item) => item.id === id);
      if (!d) return '';
      const rad = Math.max(34, Math.min(46, d.r * 0.96));
      const bx = Math.min(774, d.x + rad * 0.72);
      const by = Math.max(24, d.y - rad * 0.72);
      const pop = id === newestId ? ' class="marker-pop"' : '';
      return `<g${pop} filter="url(#ring-glow)">
        <circle cx="${d.x}" cy="${d.y}" r="${rad}" fill="rgba(46,232,138,0.16)" stroke="#092014" stroke-width="13"/>
        <circle cx="${d.x}" cy="${d.y}" r="${rad}" fill="none" stroke="#34f596" stroke-width="7.5"/>
        <circle cx="${d.x}" cy="${d.y}" r="${rad + 4.5}" fill="none" stroke="#fff6cf" stroke-width="2" stroke-dasharray="7 5" opacity="0.88"/>
        <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="16.5" fill="#12a858" stroke="#ffffff" stroke-width="3"/>
        <path d="M${(bx - 6.5).toFixed(1)} ${(by + 0.5).toFixed(1)} L${(bx - 1.5).toFixed(1)} ${(by + 5.5).toFixed(1)} L${(bx + 7).toFixed(1)} ${(by - 5.5).toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
    }).join('');
    const ml = $('markers-left'), mr = $('markers-right');
    if (ml) ml.innerHTML = html;
    if (mr) mr.innerHTML = html;

    // Found-list strip chips
    const total = round.scene.diffs.length;
    let chips = '';
    for (let i = 0; i < total; i++) {
      if (i < round.found.length) {
        const d = round.scene.diffs.find((item) => item.id === round.found[i]);
        const isNew = round.found.length > lastFoundCount && i === round.found.length - 1;
        chips += `<span class="diff-chip found${isNew ? ' pop' : ''}"><span class="chip-icon">&#10003;</span>${d.name}</span>`;
      } else {
        chips += `<span class="diff-chip"><span class="chip-icon">?</span>#${i + 1}</span>`;
      }
    }
    lastFoundCount = round.found.length;
    els.foundChips.innerHTML = chips;
  }

  /** Soft pulsing hint halo shown on both pictures around the hinted quadrant/region. */
  function renderHint(hint) {
    let html = '';
    if (hint) {
      const cx = Math.max(100, Math.min(700, hint.x));
      const cy = Math.max(104, Math.min(496, hint.y));
      html = `<g class="hint-pulse" filter="url(#hint-glow)">
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hint.r + 4}" fill="rgba(255,216,102,0.2)" stroke="#2c1d07" stroke-width="10" opacity="0.65"/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hint.r + 4}" fill="none" stroke="#ffd866" stroke-width="6" stroke-dasharray="16 9"/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hint.r - 14}" fill="none" stroke="#fff6d6" stroke-width="2.5" opacity="0.85"/>
        <rect x="${(cx - 50).toFixed(1)}" y="${(cy - hint.r - 20).toFixed(1)}" width="100" height="26" rx="13" fill="#3a2408" stroke="#ffd866" stroke-width="2.5"/>
        <text x="${cx.toFixed(1)}" y="${(cy - hint.r - 2).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff4c4" letter-spacing="1.2">HINT AREA</text>
      </g>`;
    }
    const hl = $('hint-left'), hr = $('hint-right');
    if (hl) hl.innerHTML = html;
    if (hr) hr.innerHTML = html;
  }

  /** Keyboard crosshair reticle shown on the focused picture. */
  function renderCrosshair(crosshair) {
    els.frameLeft.classList.toggle('focused', crosshair.side === 'left');
    els.frameRight.classList.toggle('focused', crosshair.side === 'right');
    const cl = $('crosshair-left'), cr = $('crosshair-right');
    if (!cl || !cr) return;
    cl.innerHTML = '';
    cr.innerHTML = '';
    if (!crosshair.visible) return;
    const { x, y } = crosshair;
    const markup = `<g>
      <circle cx="${x}" cy="${y}" r="22" fill="rgba(255,232,158,0.12)" stroke="#1b140d" stroke-width="6"/>
      <circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#ffe184" stroke-width="2.8"/>
      <line x1="${x - 32}" y1="${y}" x2="${x - 10}" y2="${y}" stroke="#ffe184" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${x + 10}" y1="${y}" x2="${x + 32}" y2="${y}" stroke="#ffe184" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${x}" y1="${y - 32}" x2="${x}" y2="${y - 10}" stroke="#ffe184" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${x}" y1="${y + 10}" x2="${x}" y2="${y + 32}" stroke="#ffe184" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="${x}" cy="${y}" r="3.2" fill="#ffffff" stroke="#1b140d" stroke-width="1.2"/>
    </g>`;
    (crosshair.side === 'left' ? cl : cr).innerHTML = markup;
  }

  /** Circular 2x brass magnifier lens over either picture using SVG <use> + <clipPath>. */
  function renderLens(lens) {
    const ll = $('lens-left'), lr = $('lens-right');
    if (!ll || !lr) return;
    ll.innerHTML = '';
    lr.innerHTML = '';
    if (!lens) return;
    const { side, x, y } = lens;
    const R = 92;
    const cx = Math.max(R + 10, Math.min(800 - R - 10, x));
    const cy = Math.max(R + 18, Math.min(600 - R - 12, y));
    const clipCircle = $(`lens-circle-${side}`);
    if (clipCircle) {
      clipCircle.setAttribute('cx', cx.toFixed(1));
      clipCircle.setAttribute('cy', cy.toFixed(1));
      clipCircle.setAttribute('r', String(R));
    }
    const tx = (cx - x * 2).toFixed(1);
    const ty = (cy - y * 2).toFixed(1);
    // Ornate walnut + brass handle angled down-right (or down-left near right edge)
    const dir = cx > 650 ? -1 : 1;
    const hx1 = cx + dir * (R * 0.71), hy1 = cy + R * 0.71;
    const hx2 = cx + dir * (R * 0.71 + 48), hy2 = cy + R * 0.71 + 48;
    const target = side === 'left' ? ll : lr;
    target.innerHTML = `<g>
      <line x1="${hx1.toFixed(1)}" y1="${hy1.toFixed(1)}" x2="${hx2.toFixed(1)}" y2="${hy2.toFixed(1)}" stroke="#1a0f08" stroke-width="22" stroke-linecap="round"/>
      <line x1="${hx1.toFixed(1)}" y1="${hy1.toFixed(1)}" x2="${hx2.toFixed(1)}" y2="${hy2.toFixed(1)}" stroke="#7a4a24" stroke-width="14" stroke-linecap="round"/>
      <line x1="${hx1.toFixed(1)}" y1="${hy1.toFixed(1)}" x2="${(hx1 + dir * 14).toFixed(1)}" y2="${(hy1 + 14).toFixed(1)}" stroke="#e8c36c" stroke-width="16" stroke-linecap="round"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R + 8}" fill="rgba(0,0,0,0.48)"/>
      <g clip-path="url(#lens-clip-${side})">
        <rect x="${(cx - R).toFixed(1)}" y="${(cy - R).toFixed(1)}" width="${R * 2}" height="${R * 2}" fill="#0d1018"/>
        <use href="#art-${side}" transform="translate(${tx} ${ty}) scale(2)"/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R}" fill="url(#lens-glass)"/>
      </g>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R}" fill="none" stroke="#2c1a0b" stroke-width="12"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R}" fill="none" stroke="#f0cc75" stroke-width="6.5"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R - 4.5}" fill="none" stroke="#fff4cc" stroke-width="1.5" opacity="0.7"/>
      <line x1="${cx - 12}" y1="${cy}" x2="${cx + 12}" y2="${cy}" stroke="#fff4cc" stroke-width="1.8" opacity="0.78"/>
      <line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy + 12}" stroke="#fff4cc" stroke-width="1.8" opacity="0.78"/>
      <rect x="${(cx - 34).toFixed(1)}" y="${(cy - R - 13).toFixed(1)}" width="68" height="22" rx="11" fill="#2c1b0c" stroke="#f0cc75" stroke-width="2"/>
      <text x="${cx.toFixed(1)}" y="${(cy - R + 2).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#ffefa8">2&times; ZOOM</text>
    </g>`;
  }

  /** Transient sparkle burst on BOTH pictures when a difference is found. */
  function spawnSparkles(x, y, pts) {
    const rays = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI * 2) / 10;
      const x1 = x + Math.cos(a) * 18, y1 = y + Math.sin(a) * 18;
      const x2 = x + Math.cos(a) * 52, y2 = y + Math.sin(a) * 52;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i % 2 ? '#ffe57f' : '#4dffaa'}" stroke-width="3.5" stroke-linecap="round"/>`;
    }).join('');
    const html = `<g class="spark-fx">${rays}
      <text x="${x}" y="${Math.max(30, y - 40)}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff6c2" stroke="#133d25" stroke-width="4" paint-order="stroke">+${pts}</text>
    </g>`;
    for (const side of ['left', 'right']) {
      const layer = $(`fx-${side}`);
      if (!layer) continue;
      const node = document.createElementNS(els.svgLeft.namespaceURI, 'g');
      node.innerHTML = html;
      layer.appendChild(node);
      setTimeout(() => node.remove(), 600);
    }
  }

  /** Red X ripple + "+5s" tag on the clicked picture + subtle edge shake. */
  function spawnMiss(side, x, y, secs) {
    const layer = $(`fx-${side}`);
    if (layer) {
      const node = document.createElementNS(els.svgLeft.namespaceURI, 'g');
      node.innerHTML = `<g class="miss-fx">
        <circle cx="${x}" cy="${y}" r="26" fill="rgba(255,68,68,0.18)" stroke="#ff4d4d" stroke-width="4"/>
        <line x1="${x - 13}" y1="${y - 13}" x2="${x + 13}" y2="${y + 13}" stroke="#ff4d4d" stroke-width="5" stroke-linecap="round"/>
        <line x1="${x + 13}" y1="${y - 13}" x2="${x - 13}" y2="${y + 13}" stroke="#ff4d4d" stroke-width="5" stroke-linecap="round"/>
        <text x="${x}" y="${Math.max(26, y - 32)}" text-anchor="middle" font-size="20" font-weight="900" fill="#ff8a8a" stroke="#2c0909" stroke-width="4" paint-order="stroke">+${secs}s</text>
      </g>`;
      layer.appendChild(node);
      setTimeout(() => node.remove(), 680);
    }
    els.app.classList.remove('shake');
    void els.app.offsetWidth;
    els.app.classList.add('shake');
  }

  function renderPause(round) {
    els.pauseScene.textContent = round.scene.name;
    els.pauseProgress.textContent = `${round.found.length} of ${round.scene.diffs.length} differences spotted · ${fmtTime(seconds(round))}`;
  }

  function renderComplete(round, isLast) {
    const res = round.result;
    els.compScene.textContent = round.scene.name;
    els.compStars.innerHTML = starsHtml(res.stars);
    els.compNote.textContent = res.stars === 3
      ? `Masterful eye! Time bonus +${res.bonus} · Best streak x${res.bestStreak}`
      : `Every difference spotted! Time bonus +${res.bonus} · Best streak x${res.bestStreak}`;
    els.compScore.textContent = String(res.score);
    els.compTime.textContent = fmtTime(res.secs);
    els.compMistakes.textContent = String(res.mistakes);
    els.compHints.textContent = String(res.hints);
    els.btnNextScene.textContent = isLast ? 'Campaign Finale \u2192' : 'Next Scene \u2192';
  }

  function renderCampaign(campaignResults) {
    let totalScore = 0, totalStars = 0;
    els.campList.innerHTML = SCENES.map((scene) => {
      const r = campaignResults[scene.key] ?? { score: 0, stars: 0, secs: 0 };
      totalScore += r.score;
      totalStars += r.stars;
      return `<div class="campaign-row">
        <span class="nm">${scene.name}</span>
        <span class="st">${starsHtml(r.stars)}</span>
        <span class="sc">${r.score} pts &middot; ${fmtTime(r.secs)}</span>
      </div>`;
    }).join('');
    els.campStars.innerHTML = `${totalStars} / ${SCENES.length * 3} &#9733;`;
    els.campSummary.textContent = `Total Gallery Score: ${totalScore} across all ${SCENES.length} twin illustrations.`;
  }

  /** Lightweight celebratory confetti burst on completion. */
  function launchConfetti() {
    els.confetti.width = window.innerWidth;
    els.confetti.height = window.innerHeight;
    const colors = ['#ffd866', '#2ee88a', '#ff7597', '#66d9ff', '#fff4d6'];
    confettiParts = Array.from({ length: 90 }, (_, i) => ({
      x: els.confetti.width * (0.2 + Math.random() * 0.6),
      y: els.confetti.height * 0.28,
      vx: (Math.random() - 0.5) * 11,
      vy: -6 - Math.random() * 7,
      size: 5 + Math.random() * 6,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[i % colors.length],
      life: 1,
    }));
  }

  function stepConfetti() {
    if (!confettiParts.length) return;
    const w = els.confetti.width, h = els.confetti.height;
    confettiCtx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of confettiParts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.rot += p.vr;
      p.life -= 0.011;
      if (p.life > 0 && p.y < h + 20) {
        alive = true;
        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(0, p.life);
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        confettiCtx.restore();
      }
    }
    if (!alive) {
      confettiParts = [];
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  /** Convert client pointer event to 800x600 SVG scene coordinates. */
  function clientToScene(svg, clientX, clientY) {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return { x: 400, y: 300 };
    return {
      x: Math.max(0, Math.min(800, ((clientX - r.left) / r.width) * 800)),
      y: Math.max(0, Math.min(600, ((clientY - r.top) / r.height) * 600)),
    };
  }

  return {
    els,
    announce,
    renderTitle,
    showOverlay,
    mountScene,
    renderIdle,
    renderHud,
    renderMarkers,
    renderHint,
    renderCrosshair,
    renderLens,
    spawnSparkles,
    spawnMiss,
    renderPause,
    renderComplete,
    renderCampaign,
    launchConfetti,
    stepConfetti,
    clientToScene,
  };
}
