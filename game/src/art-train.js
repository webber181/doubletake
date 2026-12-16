// Scene 4, Desert Night Train: layered SVG. draw(on) applies the differences named in `on`.
import { rect, circ, ell, path, poly, line, g, text, lg, rg, rep, starPts } from './svgkit.js';
import { mulberry32 } from './rng.js';

export const defs =
  lg('t-sky', [[0, '#0a1026'], [0.48, '#1a234a'], [0.82, '#3a2b54'], [1, '#6e4052']]) +
  lg('t-sand', [[0, '#6e4d3a'], [0.5, '#54382a'], [1, '#36211a']]) +
  lg('t-mesa', [[0, '#3e2744'], [1, '#261830']]) +
  lg('t-warm', [[0, '#fff0b2'], [1, '#f0a642']]) +
  lg('t-beam', [[0, '#fff4bf', 0.55], [1, '#fff4bf', 0]], true) +
  rg('t-mglow', [[0, '#fff6d1', 0.42], [0.55, '#d9c79e', 0.14], [1, '#d9c79e', 0]]) +
  rg('t-lamp', [[0, '#ffd87a', 0.72], [1, '#ffd87a', 0]]);

function nightSky(on) {
  const r = mulberry32(41);
  let s = rect(0, 0, 800, 380, 'url(#t-sky)');
  // subtle Milky Way sweep
  s += path('M-20 260 Q240 140 520 50 Q640 14 780 -10', 'none', 'stroke="#9cb2ff" stroke-width="58" opacity=".06" stroke-linecap="round"');
  for (let i = 0; i < 68; i++) {
    const sx = r() * 790 + 5, sy = r() * 270 + 8;
    if (Math.hypot(sx - 600, sy - 110) < 62) continue;
    const rad = 0.8 + r() * 1.6, op = (0.4 + r() * 0.6).toFixed(2);
    s += circ(sx, sy, rad, i % 5 === 0 ? '#ffe8b6' : '#f2f6ff', `opacity="${op}"`);
  }
  // a few bright 4-point glints
  for (const [bx, by] of [[110, 56], [462, 42], [748, 66], [380, 126]]) {
    s += poly(starPts(bx, by, 5, 1.5), '#fff8d6', 'opacity=".85"');
  }
  // big desert moon at (600, 110) — crater pattern difference
  s += ell(600, 110, 118, 118, 'url(#t-mglow)') + circ(600, 110, 48, '#fbf1d0');
  s += on.has('moon')
    ? circ(618, 92, 13, '#d7c598') + circ(580, 126, 11, '#d7c598') + circ(612, 130, 7, '#dfcfa6') + circ(582, 92, 6, '#e3d5af')
    : circ(584, 96, 12, '#d7c598') + circ(616, 122, 9, '#d7c598') + circ(598, 128, 5.5, '#dfcfa6') + circ(614, 90, 5, '#e3d5af');
  // shooting star at (290, 70) — added in twin
  if (on.has('shoot')) {
    s += path('M224 98 L334 52', 'none', 'stroke="#fff4c4" stroke-width="4.5" stroke-linecap="round" opacity=".85"') +
      path('M244 90 L334 52', 'none', 'stroke="#ffffff" stroke-width="2" stroke-linecap="round"') +
      poly(starPts(336, 51, 11, 4), '#fff9d6') + circ(336, 51, 4, '#ffffff');
  }
  return s;
}

function mesas(on) {
  let s = path('M0 360 V272 L44 268 L74 226 H148 L174 266 L210 264 L224 248 H266 L296 294 L356 290 L388 242 H458 L488 286 L552 284 L584 252 H648 L678 296 L746 290 L800 268 V360Z', '#2a1d3d') +
    path('M0 375 V318 L60 314 L92 276 H172 L202 316 L248 314 L274 298 H320 L348 334 L436 330 L470 296 H538 L568 334 L658 326 L690 304 H768 L800 326 V375Z', 'url(#t-mesa)');
  // subtle moonlit rim on mesa tops
  s += line(76, 227, 146, 227, '#8d799e', 2, 'opacity=".45"') + line(390, 243, 456, 243, '#8d799e', 2, 'opacity=".45"') +
    line(94, 277, 170, 277, '#9e829c', 2, 'opacity=".4"');
  // coyote howling on ridge at (230, 298) — flipped horizontally in twin
  const coy =
    path('M-16 14 L-12 -2 Q-8 -10 2 -8 L10 -22 L15 -29 L19 -24 L15 -14 L18 -4 Q20 4 14 14 L10 14 L9 4 L2 4 L0 14 L-6 14 L-4 4 L-11 6 L-12 14Z', '#150e20') +
    path('M-13 6 Q-24 10 -27 17', 'none', 'stroke="#150e20" stroke-width="4" stroke-linecap="round"') +
    poly('9,-23 11,-32 14,-25', '#150e20');
  s += g(`translate(230 302)${on.has('coyote') ? ' scale(-1 1)' : ''}`, coy);
  return s;
}

function waterTower(on) {
  let s = '';
  // timber trestle legs + cross bracing
  for (const lx of [692, 710, 730, 748]) s += line(lx, 274, lx + (lx < 720 ? -8 : 8), 374, '#36231d', 5);
  s += line(688, 304, 752, 304, '#36231d', 3) + line(685, 338, 755, 338, '#36231d', 3) +
    line(690, 280, 750, 336, '#36231d', 2.5) + line(750, 280, 690, 336, '#36231d', 2.5);
  // tank drum centered at (720, 240)
  s += rect(684, 206, 72, 68, '#6e4736', 'rx="3"') +
    rep(7, (i) => line(692 + i * 9.5, 206, 692 + i * 9.5, 274, '#523224', 1.4));
  // tower bands — pattern difference: twin has bold cream & crimson railway stripes vs plain iron hoops
  if (on.has('tower')) {
    s += rect(684, 218, 72, 11, '#e8d7b0') + rect(684, 236, 72, 11, '#c9382e') + rect(684, 254, 72, 11, '#e8d7b0');
  } else {
    s += rect(683, 224, 74, 4, '#242026') + rect(683, 254, 74, 4, '#242026');
  }
  // conical roof & spout
  s += poly('674,208 720,178 766,208', '#3c2b33') + circ(720, 177, 4, '#c7a454') +
    line(684, 244, 660, 260, '#2a242c', 6, 'stroke-linecap="round"') + line(672, 212, 666, 256, '#2a242c', 2);
  return s;
}

function station(on) {
  let s = '';
  // platform deck & supports
  s += rect(566, 444, 234, 14, '#7a543c') + rect(566, 458, 234, 16, '#4a3124') +
    rep(6, (i) => rect(578 + i * 40, 458, 8, 18, '#322018'));
  // shelter columns and pitched canopy on right
  s += rect(614, 334, 8, 110, '#4a3226') + rect(770, 334, 8, 110, '#4a3226') +
    poly('596,338 618,314 796,314 800,338', '#3c2a2e') + rect(596, 336, 204, 6, '#5c3c32');
  // hanging platform lamps with warm pools
  for (const lx of [648, 744]) {
    s += line(lx, 342, lx, 356, '#222', 2) + ell(lx, 368, 38, 34, 'url(#t-lamp)') +
      poly(`${lx - 8},356 ${lx + 8},356 ${lx + 5},366 ${lx - 5},366`, '#ffe494') + poly(`${lx - 11},356 ${lx + 11},356 ${lx},350`, '#2a2428');
  }
  // waiting bench
  s += rect(604, 416, 72, 8, '#8a5c3c') + rect(604, 404, 72, 6, '#754b30') +
    rect(612, 424, 5, 20, '#322018') + rect(664, 424, 5, 20, '#322018');
  // station directional sign at (660, 345) — arrow flipped left vs right
  s += rect(657, 356, 6, 88, '#3c261c');
  const arrow = on.has('sign')
    ? poly('694,333 640,333 624,345 640,357 694,357', '#f0dfb4', 'stroke="#5a3820" stroke-width="2"')
    : poly('626,333 680,333 696,345 680,357 626,357', '#f0dfb4', 'stroke="#5a3820" stroke-width="2"');
  s += arrow + text(660, 349, 10, 'SALT MESA', 'fill="#3b2316" font-weight="800" font-family="Arial,sans-serif"');
  // luggage cart at (740, 418) — top suitcase color difference
  const sc = on.has('cart') ? '#26a35a' : '#b8352e';
  s += rect(704, 434, 72, 6, '#5c3c24') + line(704, 436, 692, 406, '#3a2a24', 3.5) + line(688, 406, 698, 406, '#3a2a24', 3.5) +
    circ(718, 444, 8, '#282428', 'stroke="#8e7a56" stroke-width="2"') + circ(762, 444, 8, '#282428', 'stroke="#8e7a56" stroke-width="2"') +
    rect(710, 412, 58, 22, '#8c5a32', 'rx="3" stroke="#4d2e16" stroke-width="1.5"') + rect(722, 412, 5, 22, '#c8a052') + rect(752, 412, 5, 22, '#c8a052') +
    rect(716, 392, 46, 20, sc, 'rx="3" stroke="#221a18" stroke-width="1.5"') + path('M733 392 V387 H745 V392', 'none', 'stroke="#d4b064" stroke-width="2.5"') +
    rect(725, 392, 4, 20, '#d4b064') + rect(750, 392, 4, 20, '#d4b064');
  return s;
}

function train(on) {
  let s = '';
  // headlight beam slicing left into the desert night
  s += poly('48,396 0,360 0,456 48,412', 'url(#t-beam)');
  // static pale moonlit smoke trail drifting back from smokestack
  s += ell(94, 326, 24, 15, '#c6cfe6', 'opacity=".26"') + ell(136, 310, 34, 18, '#c6cfe6', 'opacity=".22"') +
    ell(190, 298, 44, 20, '#c6cfe6', 'opacity=".16"') + ell(256, 292, 52, 20, '#c6cfe6', 'opacity=".1"');

  // --- Steam Locomotive (x=42..204) ---
  // cowcatcher
  s += poly('46,456 26,456 50,432 54,456', '#2a2a32') + line(34, 456, 50, 438, '#5a5a68', 2) + line(42, 456, 51, 444, '#5a5a68', 2);
  // smokestack, steam dome, sand dome
  s += poly('68,386 64,344 86,344 82,386', '#22242c') + rect(62, 340, 26, 7, '#343642', 'rx="2"') +
    ell(106, 384, 10, 12, '#2d303c') + ell(128, 384, 9, 10, '#c89e48');
  // boiler barrel & brass bands
  s += rect(52, 384, 106, 48, '#232630', 'rx="8"') + rect(48, 394, 8, 22, '#c89e48', 'rx="2"') + circ(48, 404, 5, '#fff4be') +
    rect(82, 384, 4, 48, '#c89e48') + rect(114, 384, 4, 48, '#c89e48') + rect(48, 430, 158, 12, '#8e2824');
  // locomotive cab
  s += rect(148, 368, 56, 66, '#2a2d38') + poly('142,370 150,358 208,358 212,370', '#8e2824') +
    rect(158, 378, 34, 24, 'url(#t-warm)', 'rx="2"') + circ(178, 392, 6, '#3a241a') + rect(172, 396, 12, 8, '#3a241a');
  // engine number plate at (130, 430) — flipped digits "47" vs "74"
  s += rect(108, 416, 44, 26, '#14161e', 'rx="3" stroke="#e2bc62" stroke-width="2.2"') +
    text(130, 435, 19, on.has('number') ? '74' : '47', 'fill="#ffe79e" font-weight="800" font-family="Arial,sans-serif"');
  // locomotive wheels & coupling rod
  const wheel = (cx, cy, r) => circ(cx, cy, r, '#7d2420', 'stroke="#c8c2b8" stroke-width="3"') +
    rep(6, (i) => line(cx, cy, cx + Math.cos(i * 1.047) * (r - 2), cy + Math.sin(i * 1.047) * (r - 2), '#333', 1.8)) + circ(cx, cy, 4, '#d9b55c');
  s += wheel(72, 448, 11) + wheel(106, 444, 15) + wheel(140, 444, 15) + wheel(176, 444, 15) +
    line(106, 448, 176, 448, '#d9c9a6', 3.5, 'stroke-linecap="round"');

  // --- Coal Tender (x=212..294) ---
  s += rect(204, 434, 10, 6, '#222') +
    path('M216 392 Q232 376 254 382 Q274 374 290 392Z', '#141418') +
    rect(212, 392, 82, 48, '#262934', 'rx="2"') + rect(212, 418, 82, 5, '#c89e48') +
    wheel(232, 448, 11) + wheel(274, 448, 11);

  // --- Passenger Carriages (car 1: 302..468, car 2: 476..608) ---
  const car = (x, w, winLit) => {
    let c = rect(x - 8, 432, 8, 6, '#222') +
      rect(x, 376, w, 66, '#7d2624', 'rx="3"') + rect(x, 376, w, 14, '#242838') +
      rect(x - 3, 370, w + 6, 9, '#323648', 'rx="4"') + rect(x + 14, 364, w - 28, 7, '#42475c', 'rx="3"') +
      rect(x, 424, w, 5, '#d9b25a') + rect(x, 436, w, 8, '#1f222c');
    const count = winLit.length, pad = 12, gap = (w - pad * 2) / count;
    for (let i = 0; i < count; i++) {
      const wx = x + pad + i * gap + 3, ww = gap - 8, lit = winLit[i];
      c += rect(wx, 394, ww, 22, lit ? 'url(#t-warm)' : '#1e273a', 'rx="3" stroke="#d9b25a" stroke-width="1.5"');
      if (lit) c += ell(wx + ww / 2, 405, ww * 0.9, 18, 'url(#t-lamp)', 'opacity=".55"');
      else c += line(wx + 3, 412, wx + ww - 5, 398, '#5c729c', 2, 'opacity=".45"');
    }
    return c + wheel(x + 26, 448, 11) + wheel(x + w - 26, 448, 11);
  };
  // Car 1 has 4 windows; window index 3 centers at x = 439, y = 405
  s += car(302, 168, [true, true, false, on.has('window')]);
  // Car 2 stops cleanly before the station bench/sign at x=584
  s += car(476, 108, [true, false, true]);
  // subtle passenger silhouettes in lit carriage windows + glowing firebox ember under locomotive
  s += ell(166, 444, 18, 5, '#ff7a2a', 'opacity=".55"') +
    circ(332, 405, 4.5, '#4d2b18', 'opacity=".65"') + rect(326, 409, 12, 7, '#4d2b18', 'opacity=".65"') +
    circ(500, 405, 4.5, '#4d2b18', 'opacity=".65"') + rect(494, 409, 12, 7, '#4d2b18', 'opacity=".65"');
  return s;
}

function tracksBed() {
  return rect(0, 456, 800, 144, 'url(#t-sand)') +
    rect(0, 454, 800, 14, '#47362e') +
    rep(34, (i) => rect(i * 24, 456, 12, 9, '#32221a')) +
    line(0, 457, 800, 457, '#a8b0be', 2.5) + line(0, 463, 800, 463, '#8890a0', 2);
}

function foregroundDesert(on) {
  const r = mulberry32(99);
  let s = path('M0 512 Q160 490 340 516 T700 506 L800 512 V600 H0Z', '#493024', 'opacity=".7"') +
    path('M0 554 Q220 536 460 560 T800 548 V600 H0Z', '#3b241b', 'opacity=".75"');
  // desert stones, agave, & scrub
  for (let i = 0; i < 24; i++) s += ell(r() * 800, 480 + r() * 112, 3 + r() * 6, 2 + r() * 2.5, i % 2 ? '#6b4d3c' : '#2e1d16');
  const bush = (bx, by) => path(`M${bx - 16} ${by} Q${bx - 12} ${by - 14} ${bx - 4} ${by - 18} Q${bx} ${by - 8} ${bx + 2} ${by} Q${bx + 8} ${by - 16} ${bx + 16} ${by - 14} Q${bx + 12} ${by - 4} ${bx + 14} ${by}Z`, '#364d36');
  s += bush(180, 540) + bush(280, 512) + bush(520, 536) + bush(660, 520);

  // Foreground saguaro cactus at (60, 520) — extra right arm added in twin
  const sag = (cx, by, h, leftArm, rightArm) => {
    let c = rect(cx - 12, by - h, 24, h, '#2f6a44', 'rx="12"') +
      line(cx - 4, by - h + 8, cx - 4, by - 4, '#235234', 2) + line(cx + 4, by - h + 8, cx + 4, by - 4, '#3d8254', 2);
    if (leftArm) c += path(`M${cx - 10} ${by - h * 0.5} H${cx - 30} Q${cx - 36} ${by - h * 0.5} ${cx - 36} ${by - h * 0.5 - 8} V${by - h * 0.8}`, 'none', 'stroke="#2f6a44" stroke-width="16" stroke-linecap="round"');
    if (rightArm) c += path(`M${cx + 10} ${by - h * 0.42} H${cx + 30} Q${cx + 36} ${by - h * 0.42} ${cx + 36} ${by - h * 0.42 - 8} V${by - h * 0.74}`, 'none', 'stroke="#2f6a44" stroke-width="16" stroke-linecap="round"');
    return c;
  };
  s += sag(60, 594, 134, true, on.has('cactus')) + sag(752, 596, 108, true, true);

  // Bleached desert steer skull at (400, 560) — missing in twin
  if (!on.has('skull')) {
    s += ell(400, 574, 34, 7, '#24140e', 'opacity=".55"') +
      path('M378 552 Q364 544 362 528 Q369 540 384 546Z M422 552 Q436 544 438 528 Q431 540 416 546Z', '#dfd4bc') +
      path('M382 546 Q400 538 418 546 L414 562 L408 574 H392 L386 562Z', '#efe6d2', 'stroke="#8e7f68" stroke-width="1.5"') +
      ell(392, 556, 4.5, 5.5, '#2b1b14') + ell(408, 556, 4.5, 5.5, '#2b1b14') + poly('398,567 400,562 402,567', '#2b1b14');
  }
  return s;
}

export function draw(on) {
  return nightSky(on) + mesas(on) + waterTower(on) + station(on) + tracksBed() + train(on) + foregroundDesert(on);
}
