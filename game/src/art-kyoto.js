// Scene 1, Kyoto Garden in Spring: layered SVG. draw(on) applies the differences named in `on`.
import { rect, circ, ell, path, line, g, lg, rg, rep, quad } from './svgkit.js';
import { mulberry32 } from './rng.js';

export const defs =
  lg('k-sky', [[0, '#9fcdea'], [0.6, '#f2d9e6'], [1, '#fbe8de']]) +
  lg('k-grass', [[0, '#a6cf78'], [1, '#5b8c43']]) +
  lg('k-water', [[0, '#68b8cc'], [1, '#22607c']]) +
  lg('k-wood', [[0, '#e5493a'], [1, '#a1241b']]) +
  lg('k-hill', [[0, '#8fb38c'], [1, '#6d9a6a']]) +
  rg('k-glow', [[0, '#fff3b8', 0.85], [1, '#fff3b8', 0]]);

const PINK = ['#ec8aac', '#f4a3bd', '#f9c3d3', '#fbd8e2', '#fff1f5'];
function bloom(cx, cy, rx, ry, n, seed) {
  const r = mulberry32(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r());
    s += circ(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 7 + r() * 12, PINK[Math.floor((i / n) * 5)]);
  }
  return s;
}

function backdrop() {
  return rect(0, 0, 800, 340, 'url(#k-sky)') +
    ell(250, 72, 70, 70, 'url(#k-glow)') + circ(250, 72, 30, '#fff6e6') +
    path('M0 250 L90 196 L170 232 L262 170 L360 226 L470 160 L560 220 L660 184 L800 236 V330 H0Z', '#c7b9d9') +
    path('M262 170 L282 186 L270 184 L262 192 L250 182Z M470 160 L492 178 L478 176 L468 184 L456 174Z', '#f3eef8') +
    path('M0 292 Q120 246 230 282 T470 272 T700 262 T800 282 V340 H0Z', 'url(#k-hill)') +
    rect(0, 300, 800, 300, 'url(#k-grass)') +
    rep(17, (i) => ell(i * 50, 306 + (i % 3) * 3, 38, 16, i % 2 ? '#4f7f3f' : '#5c8c48'));
}

function cherry(x, top, cx, cy, rx, ry, seed) {
  return path(`M${x - 9} ${top + 120} C${x - 12} ${top + 80} ${x - 2} ${top + 50} ${x - 12} ${top + 10} L${x + 2} ${top + 8} C${x + 10} ${top + 48} ${x + 6} ${top + 84} ${x + 10} ${top + 120}Z`, '#5b3a2e') +
    line(x - 6, top + 40, x - 50, top + 10, '#5b3a2e', 5) + line(x, top + 30, x + 48, top + 2, '#5b3a2e', 5) +
    bloom(cx, cy, rx, ry, 80, seed);
}

function pagoda(on) {
  const cx = 140;
  let s = rect(cx - 80, 328, 160, 16, '#8d857a') + rect(cx - 70, 320, 140, 10, '#a39a8e');
  for (let i = 0; i < 5; i++) {
    const y = 288 - 46 * i, w = 104 - 14 * i, W = 178 - 24 * i;
    s += rect(cx - w / 2, y, w, 34, '#c4402f') + rect(cx - w / 2 + 8, y + 8, w - 16, 18, '#f1e2c4') +
      rep(4, (j) => rect(cx - w / 2 + 8 + (j + 1) * (w - 16) / 5 - 1.5, y + 8, 3, 18, '#8b2a1f'));
    s += path(`M${cx - W / 2} ${y - 10} Q${cx - W / 2 + 18} ${y} ${cx - w / 2} ${y - 20} L${cx + w / 2} ${y - 20} Q${cx + W / 2 - 18} ${y} ${cx + W / 2} ${y - 10} L${cx + W / 2 - 12} ${y + 4} L${cx - W / 2 + 12} ${y + 4}Z`, '#3d3b4a') +
      line(cx - W / 2 + 12, y + 3, cx + W / 2 - 12, y + 3, '#c9a24a', 2) + circ(cx - W / 2 + 4, y - 6, 3, '#c9a24a') + circ(cx + W / 2 - 4, y - 6, 3, '#c9a24a');
  }
  const top = on.has('spire') ? 12 : 48;
  s += rect(cx - 3, top, 6, 88 - top, '#c9a24a');
  for (let y = top + 10; y < 80; y += 8) s += ell(cx, y, 9, 2.6, '#e0bd62');
  return s + circ(cx, top, 6, '#f0d27a');
}

function teaHouse(on) {
  let s = rep(5, (i) => rect(482 + i * 48, 326, 7, 20, '#4a3020')) + rect(466, 320, 234, 10, '#7b5232') + rect(480, 236, 204, 86, '#efe2c6');
  for (const px of [488, 548]) {
    s += rect(px, 246, 50, 68, '#fbf4e2') + rep(3, (j) => line(px + 12.5 * (j + 1), 246, px + 12.5 * (j + 1), 314, '#8a6a48', 1.5)) +
      rep(4, (j) => line(px, 246 + 13.6 * (j + 1), px + 50, 246 + 13.6 * (j + 1), '#8a6a48', 1.5));
  }
  s += rect(612, 246, 62, 74, '#3b2a1f') + rect(622, 296, 42, 24, '#5a4030');
  s += rect(615, 248, 57, 44, '#2f4d8a');
  s += on.has('noren') ? rep(3, (i) => rect(615, 256 + i * 11, 57, 5, '#f4efe2')) : circ(643.5, 270, 12, '#f4efe2') + circ(643.5, 270, 6.5, '#2f4d8a') + rect(642, 258, 3, 24, '#f4efe2');
  s += line(643.5, 250, 643.5, 292, '#1c3264', 2.5);
  for (const x of [478, 540, 604, 676]) s += rect(x, 236, 8, 86, '#5a3a22');
  s += path('M444 244 Q474 232 494 198 L670 198 Q690 232 720 244 L708 250 L456 250Z', '#3c3a48') +
    rep(10, (i) => line(500 + i * 18.5, 202, 466 + i * 25.5, 246, '#56546a', 2)) +
    rect(488, 188, 188, 12, '#2c2a36') + circ(488, 194, 8, '#2c2a36') + circ(676, 194, 8, '#2c2a36');
  // hanging paper lantern
  const lc = on.has('lantern') ? '#e0302a' : '#fff4dc';
  s += line(560, 250, 560, 244, '#222', 2) + ell(560, 266, 30, 34, 'url(#k-glow)') + ell(560, 266, 16, 20, lc) +
    ell(560, 266, 10, 20, 'none', 'stroke="#00000033" stroke-width="1.5"') + line(544, 266, 576, 266, '#00000022', 1.5) +
    rect(552, 244, 16, 5, '#2a2a2a') + rect(552, 284, 16, 5, '#2a2a2a') + line(560, 289, 560, 298, '#b33', 2);
  return s;
}

function koi(x, y, rot, body, spot) {
  return g(`translate(${x} ${y}) rotate(${rot})`,
    path('M-24 0 L-38 -10 Q-33 0 -38 10Z', body) +
    path('M-26 0 Q-10 -11 10 -7 Q23 -4 25 0 Q23 4 10 7 Q-10 11 -26 0Z', body) +
    path('M-2 -7 L-10 -15 L6 -8Z M-2 7 L-10 15 L6 8Z', body, 'opacity=".8"') +
    ell(5, -2, 7, 4, spot) + ell(-11, 2, 5, 3, spot) + circ(18, -2.5, 1.7, '#1a1a1a'));
}
const pad = (x, y, r) => path(`M${x} ${y} L${x + r} ${y - 3} A${r} ${r * 0.55} 0 1 1 ${x + r} ${y + 3}Z`, '#4f8a3c') + ell(x - r * 0.2, y - 2, r * 0.5, r * 0.2, '#6aa452');

function pond(on) {
  let s = ell(380, 482, 264, 94, '#8f8a80') + ell(380, 480, 252, 86, 'url(#k-water)') +
    rep(5, (i) => ell(300 + i * 40, 470 + (i % 2) * 30, 30, 5, 'none', 'stroke="#ffffff40" stroke-width="2"')) +
    ell(390, 452, 130, 10, '#0b2a3a', 'opacity=".25"') +
    path('M250 452 Q390 560 530 452', 'none', 'stroke="#e5493a" stroke-width="10" opacity=".22"');
  s += koi(300, 470, 15, '#f07a2a', '#fff') + koi(580, 452, 165, '#f3c33c', '#fff7e0') + koi(215, 512, -28, '#fbf6ee', '#e0402a');
  if (!on.has('koi')) s += koi(470, 502, -12, '#e8452c', '#fff');
  s += pad(200, 470, 18) + pad(292, 532, 16) + pad(548, 508, 20) + pad(612, 476, 13) + pad(392, 548, 15) +
    rep(6, (i) => ell(548 + Math.cos(i) * 6, 500 + Math.sin(i) * 4, 6, 3, '#f7a8c4', `transform="rotate(${i * 60} ${548 + Math.cos(i) * 6} ${500 + Math.sin(i) * 4})"`)) + circ(548, 500, 3, '#ffd94a');
  return s;
}

function bridge() {
  const A = [250, 440], B = [390, 330], C = [530, 440];
  let s = path('M250 440 Q390 330 530 440 L530 454 Q390 346 250 454Z', 'url(#k-wood)') +
    path('M250 406 Q390 296 530 406', 'none', 'stroke="#c8352a" stroke-width="7"') +
    path('M250 424 Q390 314 530 424', 'none', 'stroke="#b52d22" stroke-width="4"');
  for (let i = 0; i <= 8; i++) {
    const [px, py] = quad(A, B, C, i / 8);
    s += rect(px - 4, py - 40, 8, 42, '#a82a1f') + (i % 4 === 0 ? circ(px, py - 44, 6, '#2c2a36') + circ(px, py - 51, 2.5, '#2c2a36') : rect(px - 5, py - 43, 10, 4, '#2c2a36'));
  }
  return s;
}

function toro(x, y, s) {
  return g(`translate(${x} ${y}) scale(${s})`,
    rect(-22, -12, 44, 12, '#8e8980') + rect(-8, -62, 16, 50, '#a39e94') + rect(-24, -72, 48, 10, '#8e8980') +
    rect(-18, -102, 36, 30, '#b1aca2') + ell(0, -87, 26, 22, 'url(#k-glow)') + rect(-9, -96, 18, 18, '#ffd87a') +
    path('M-36 -100 Q-20 -106 -14 -120 L14 -120 Q20 -106 36 -100Z', '#7f7a72') + circ(0, -126, 7, '#8e8980'));
}

function benchUmbrella(on) {
  const uc = on.has('umbrella') ? '#2f5fb3' : '#d8352e';
  return rect(528, 378, 96, 9, '#c8302c') + rect(524, 386, 104, 5, '#9e2420') + rect(534, 391, 5, 22, '#5a3a22') + rect(612, 391, 5, 22, '#5a3a22') +
    line(604, 392, 586, 324, '#6b4a2a', 3) +
    path('M520 352 Q586 290 652 352 Q586 340 520 352Z', uc) +
    rep(7, (i) => line(586, 320, 520 + (i * 132) / 6, 350 - Math.abs(3 - i) * 1.5, '#f3e3c0', 1.3)) +
    path('M548 336 Q586 312 624 336', 'none', 'stroke="#fff6e0" stroke-width="3" opacity=".75"') + circ(586, 319, 4, '#333');
}

function cat(on) {
  const body = '#e8954a', dark = '#c06a2a';
  const c = ell(140, 524, 58, 24, '#7d7a74') + ell(130, 514, 42, 15, '#a7a49d') +
    g(on.has('cat') ? 'translate(280 0) scale(-1 1)' : '',
      path('M118 508 Q92 512 98 488 Q102 474 112 480', 'none', `stroke="${body}" stroke-width="7" stroke-linecap="round"`) +
      ell(136, 496, 22, 20, body) + path('M124 486 Q130 492 126 502 M136 480 Q142 488 138 500', 'none', `stroke="${dark}" stroke-width="3"`) +
      ell(150, 500, 9, 12, '#fbe1c4') + circ(153, 470, 14, body) +
      path('M142 464 L145 448 L153 460Z M155 459 L163 447 L166 464Z', body) + path('M145 461 L146 452 L150 459Z M158 458 L162 451 L163 461Z', '#f4b7a6') +
      ell(149, 469, 2, 3, '#222') + ell(159, 469, 2, 3, '#222') + path('M152 475 L156 475 L154 477Z', '#d77') +
      line(160, 476, 174, 473, '#fff', 1) + line(160, 478, 174, 480, '#fff', 1) + ell(128, 514, 7, 5, body) + ell(146, 514, 7, 5, body));
  return c;
}

function stones(on) {
  const list = [[66, 568, 30, 11], [160, 586, 32, 11], [262, 582, 30, 11], [352, 594, 28, 9]];
  return list.map(([x, y, rx, ry], i) => (i === 2 && on.has('stone') ? '' : ell(x, y + 4, rx, ry, '#6f6a62') + ell(x, y, rx, ry, '#c0baae') + ell(x - 6, y - 3, rx * 0.5, ry * 0.4, '#d8d2c6'))).join('');
}

function groundDetail() {
  const r = mulberry32(77);
  let s = '';
  for (let i = 0; i < 46; i++) {
    const x = r() * 800, y = 340 + r() * 250;
    if (Math.hypot((x - 380) / 270, (y - 480) / 100) < 1) continue;
    s += ell(x, y, 3, 1.8, PINK[1 + (i % 3)], `transform="rotate(${Math.floor(r() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"`);
  }
  const tuft = (x, y) => path(`M${x - 10} ${y} Q${x - 8} ${y - 14} ${x - 2} ${y - 22} Q${x} ${y - 10} ${x + 2} ${y} Q${x + 6} ${y - 16} ${x + 12} ${y - 20} Q${x + 8} ${y - 8} ${x + 10} ${y}Z`, '#4c7c38');
  s += tuft(430, 598) + tuft(30, 470) + tuft(690, 590) + tuft(780, 520) + tuft(560, 590);
  s += rep(5, (i) => line(706 + i * 12, 600, 700 + i * 13, 540 - (i % 2) * 14, '#3f7a3c', 4)) +
    rep(4, (i) => path(`M${708 + i * 13} ${536 - (i % 2) * 14} q-8 -10 0 -18 q8 8 0 18Z`, '#6b4fb3') + circ(708 + i * 13, 530 - (i % 2) * 14, 2.5, '#ffd94a'));
  return s;
}

function crane() {
  return g('translate(430 105) scale(1.35)',
    path('M-34 -4 Q-14 -28 4 -2 Q20 -26 42 -12 Q24 2 6 6 Q-12 8 -34 -4Z', '#fbfbf7') +
    path('M-34 -4 Q-30 -12 -24 -14 L-20 -6Z M42 -12 Q36 -14 30 -16 L28 -6Z', '#1e1e24') +
    ell(2, 3, 18, 6, '#ffffff') + path('M16 1 Q30 -4 38 4', 'none', 'stroke="#fff" stroke-width="3"') +
    circ(39, 4, 3.2, '#fff') + circ(39, 2, 1.8, '#d32020') + line(41, 5, 49, 7, '#333', 1.5) + line(-14, 5, -34, 12, '#333', 1.5));
}

export function draw(on) {
  return backdrop() + cherry(330, 200, 330, 186, 96, 58, 11) + pagoda(on) + cherry(745, 210, 730, 150, 92, 66, 23) +
    teaHouse(on) + groundDetail() + pond(on) + bridge() + benchUmbrella(on) +
    toro(52, 424, 1) + toro(744, 462, 1.05) + cat(on) + stones(on) +
    path('M-6 18 Q40 44 104 26', 'none', 'stroke="#5b3a2e" stroke-width="7"') + bloom(52, 30, 46, 22, 26, 5) +
    (on.has('crane') ? crane() : '');
}
