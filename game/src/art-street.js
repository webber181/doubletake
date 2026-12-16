// Scene 3, Autumn Bookshop Street: layered SVG. draw(on) applies the differences named in `on`.
import { rect, circ, ell, path, poly, line, g, text, lg, rg, rep } from './svgkit.js';
import { mulberry32 } from './rng.js';

export const defs =
  lg('s-sky', [[0, '#79acd6'], [1, '#f7d3a2']]) +
  lg('s-glass', [[0, '#34495e'], [1, '#22303d']]) +
  lg('s-warm', [[0, '#ffe7a8'], [1, '#f0b862']]) +
  lg('s-shop', [[0, '#f7e6c0'], [1, '#d9b57c']]) +
  rg('s-glow', [[0, '#ffe08a', 0.8], [1, '#ffe08a', 0]]);

const LEAF = ['#e2672b', '#c8402a', '#f2a93b', '#b5522a', '#e8c04a'];
const leaf = (x, y, rot, c, k = 1) => path('M0 -7 Q6 0 0 7 Q-6 0 0 -7Z', c, `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${k})"`);

function sky() {
  return rect(0, 0, 800, 240, 'url(#s-sky)') + ell(150, 50, 60, 14, '#fff', 'opacity=".5"') + ell(640, 70, 80, 16, '#fff', 'opacity=".45"');
}

function clockTower(on) {
  const hx = on.has('clock') ? 384 : 416;
  return rect(366, 30, 68, 200, '#c8b393') + rect(360, 112, 80, 8, '#a8916f') + poly('356,34 400,-6 444,34', '#6a3f2e') + rect(396, -14, 8, 18, '#6a3f2e') +
    circ(400, 88, 30, '#8a7356') + circ(400, 88, 26, '#fbf6e8') +
    rep(12, (i) => line(400 + Math.cos(i * 0.5236) * 21, 88 + Math.sin(i * 0.5236) * 21, 400 + Math.cos(i * 0.5236) * 24, 88 + Math.sin(i * 0.5236) * 24, '#333', i % 3 ? 1.5 : 3)) +
    line(400, 88, 400, 68, '#222', 3, 'stroke-linecap="round"') + line(400, 88, hx, 88, '#222', 5, 'stroke-linecap="round"') + circ(400, 88, 3, '#222');
}

function windowPane(x, y, w, h, lit) {
  return rect(x - 4, y - 4, w + 8, h + 8, '#efe4cc') + rect(x, y, w, h, lit ? 'url(#s-warm)' : 'url(#s-glass)') +
    (lit ? ell(x + w / 2, y + h / 2, w, h * 0.8, 'url(#s-glow)') : path(`M${x + 4} ${y + h - 6} L${x + w * 0.6} ${y + 6}`, 'none', 'stroke="#ffffff30" stroke-width="5"')) +
    line(x + w / 2, y, x + w / 2, y + h, '#efe4cc', 3) + line(x, y + h * 0.45, x + w, y + h * 0.45, '#efe4cc', 3) + rect(x - 6, y + h + 4, w + 12, 6, '#d8ccb2');
}

function awning(x0, x1, y, n, a, b) {
  const W = x1 - x0, h = 40;
  let s = '';
  for (let i = 0; i < n; i++) {
    const t0 = x0 + 8 + (i * (W - 16)) / n, t1 = x0 + 8 + ((i + 1) * (W - 16)) / n, b0 = x0 + (i * W) / n, b1 = x0 + ((i + 1) * W) / n;
    s += poly(`${t0.toFixed(1)},${y} ${t1.toFixed(1)},${y} ${b1.toFixed(1)},${y + h} ${b0.toFixed(1)},${y + h}`, i % 2 ? b : a);
    s += path(`M${b0.toFixed(1)} ${y + h} A${(W / n / 2).toFixed(1)} 7 0 0 0 ${b1.toFixed(1)} ${y + h}Z`, i % 2 ? b : a);
  }
  return s + rect(x0 + 6, y - 4, W - 12, 5, '#5a3a22') + ell((x0 + x1) / 2, y + h + 14, W / 2, 6, '#00000022');
}

function cafe(on) {
  let s = rect(0, 120, 250, 340, '#b5533c') + rep(27, (i) => line(0, 130 + i * 12, 250, 130 + i * 12, '#a1452f', 1.5)) + rect(0, 110, 252, 12, '#7a3326');
  s += [30, 103, 176].map((x, i) => windowPane(x, 142, 44, 54, i === 2)).join('') + rect(98, 206, 54, 10, '#6b3a1f') + rep(5, (i) => circ(104 + i * 11, 204, 6, ['#e94b4b', '#f2a93b', '#e94b4b', '#ffd54a', '#e94b4b'][i]));
  s += awning(4, 246, 232, on.has('awning') ? 16 : 8, '#c8302c', '#f6ead2');
  s += rect(70, 214, 110, 18, '#2b1d16') + text(125, 228, 14, 'CAFÉ MAPLE', 'fill="#f6e3b5" font-weight="700" font-family="Georgia,serif"');
  s += rect(18, 292, 134, 150, '#5a2c1e') + rect(24, 298, 122, 138, 'url(#s-warm)') + rect(24, 380, 122, 4, '#8a5a32') +
    rep(4, (i) => rect(34 + i * 28, 360, 16, 20, ['#fff6e6', '#c98a4a', '#fff6e6', '#e8b06a'][i])) + path('M30 432 L80 302', 'none', 'stroke="#ffffff40" stroke-width="8"');
  s += rect(166, 298, 66, 162, '#5a2c1e') + rect(174, 306, 50, 70, 'url(#s-warm)') + rect(174, 384, 50, 70, '#6e3a26') + circ(216, 418, 3, '#e8c36a');
  return s;
}

function bookshop(on) {
  let s = rect(250, 128, 290, 332, '#2f5d50') + rect(244, 120, 302, 12, '#1f3d35') + rep(13, (i) => line(256 + i * 22, 132, 256 + i * 22, 210, '#29524a', 2));
  s += [274, 374, 470].map((x, i) => windowPane(x, 146, 44, 54, i === 0)).join('');
  s += rect(266, 214, 258, 42, '#173029') + rect(270, 218, 250, 34, 'none', 'stroke="#e8c36a" stroke-width="1.5"') +
    text(395, 243, 22, 'PAGE &amp; QUILL BOOKS', 'fill="#e8c36a" font-weight="700" font-family="Georgia,serif" letter-spacing="1"');
  s += rect(262, 264, 222, 182, '#173029') + rect(270, 272, 206, 166, 'url(#s-shop)');
  const cols = ['#8e2f2f', '#2f5f8e', '#d8a33a', '#3c7a4a', '#6a3f8a', '#c45a2a', '#28465e'];
  s += rect(270, 330, 206, 6, '#7a4a28') + rep(19, (i) => rect(274 + i * 10.5, 290 + (i % 4) * 3, 9, 40 - (i % 4) * 3, cols[i % 7]));
  s += rect(270, 412, 206, 8, '#7a4a28');
  // display book on stand (color change)
  const bc = on.has('book') ? '#2d5fb0' : '#b8322e';
  s += poly('290,412 300,380 310,412', '#5a3a22') + rect(282, 370, 38, 48, bc, 'rx="2"') + rect(286, 378, 30, 4, '#f0d58a') + rect(286, 386, 22, 3, '#f0d58a') + rect(296, 400, 10, 10, '#f0d58a', 'rx="5"');
  s += rep(5, (i) => rect(350 - i * 2, 404 - i * 9, 50 + i * 3, 8, cols[(i + 2) % 7]));
  // window cat (color change)
  const cc = on.has('cat') ? '#26262c' : '#e8954a';
  s += path('M432 410 Q470 410 470 398 Q470 412 488 406', 'none', `stroke="${cc}" stroke-width="5" stroke-linecap="round"`) +
    ell(450, 395, 20, 16, cc) + circ(452, 372, 13, cc) + path('M441 366 L444 352 L451 363Z M454 363 L462 352 L464 368Z', cc) +
    ell(447, 372, 2, 2.6, '#9be35a') + ell(457, 372, 2, 2.6, '#9be35a');
  s += path('M280 432 L330 280 M300 432 L346 296', 'none', 'stroke="#ffffff38" stroke-width="7"');
  s += rect(488, 272, 46, 188, '#1f3d35') + rect(494, 280, 34, 70, 'url(#s-warm)') + rect(494, 358, 34, 94, '#24463d') + circ(522, 404, 3, '#e8c36a');
  return s;
}

function bakery(on) {
  let s = rect(540, 110, 260, 350, '#d9b27a') + rect(536, 102, 268, 12, '#a8804a') + rep(6, (i) => rect(546 + i * 44, 98, 30, 6, '#a8804a'));
  s += windowPane(566, 140, 48, 60, on.has('window')) + windowPane(660, 140, 48, 60, false) + windowPane(744, 140, 44, 60, true);
  s += rect(586, 206, 176, 22, '#4a2f1c') + text(674, 222, 14, 'OAK STREET BAKERY', 'fill="#ffe2a6" font-weight="700" font-family="Georgia,serif"');
  s += awning(544, 800, 232, 8, '#2f7a4f', '#f1ead6');
  s += rect(552, 286, 102, 156, '#6b4a2a') + rect(558, 292, 90, 144, 'url(#s-warm)') + rect(558, 384, 90, 5, '#8a5a32') +
    ell(578, 376, 14, 8, '#c8873e') + ell(606, 374, 16, 9, '#b8762e') + ell(632, 376, 12, 8, '#d49a52') + rep(3, (i) => circ(580 + i * 26, 420, 9, '#e0a860'));
  s += path('M660 460 V318 Q690 290 720 318 V460Z', '#6b3a22') + path('M668 460 V322 Q690 302 712 322 V460Z', '#8a4e2c') + rect(674, 330, 32, 26, 'url(#s-warm)');
  s += ell(690, 375, 15, 11, '#f6efe0', 'stroke="#3a2a1a" stroke-width="2"') +
    text(690, 381, 15, on.has('number') ? '21' : '12', 'fill="#222" font-weight="800" font-family="Arial,sans-serif"') + circ(704, 410, 3, '#e8c36a');
  s += g('translate(616 92)', ell(0, 0, 10, 7, '#8a8f99') + circ(8, -5, 5, '#8a8f99') + path('M12 -5 L16 -4 L12 -3Z', '#e8a33a')) +
    g('translate(648 92) scale(-1 1)', ell(0, 0, 10, 7, '#7a808a') + circ(8, -5, 5, '#7a808a') + path('M12 -5 L16 -4 L12 -3Z', '#e8a33a'));
  return s;
}

function lamp(x, basket) {
  let s = ell(x, 474, 46, 12, 'url(#s-glow)', 'opacity=".35"') +
    rect(x - 4, 250, 8, 214, '#2a2a2e') + rect(x - 11, 458, 22, 12, '#2a2a2e') + rect(x - 7, 300, 14, 6, '#2a2a2e') +
    ell(x, 236, 34, 34, 'url(#s-glow)') + poly(`${x - 13},218 ${x + 13},218 ${x + 9},250 ${x - 9},250`, '#ffe6a0', 'stroke="#2a2a2e" stroke-width="3"') +
    poly(`${x - 17},218 ${x + 17},218 ${x},204`, '#2a2a2e') + circ(x, 201, 4, '#2a2a2e');
  if (basket) s += line(x, 270, x + 14, 270, '#2a2a2e', 3) + line(x + 14, 270, x + 14, 284, '#2a2a2e', 1.5) +
    path(`M${x - 6} 286 H${x + 34} Q${x + 30} 306 ${x + 14} 308 Q${x - 2} 306 ${x - 6} 286Z`, '#8a5a32') +
    rep(6, (i) => circ(x - 2 + i * 6.5, 282 - (i % 2) * 4, 5, ['#e94b6b', '#ffd54a', '#a25ad8', '#ff8a3a', '#e94b6b', '#ffd54a'][i])) +
    path(`M${x - 4} 296 q-4 10 0 18 M${x + 32} 296 q4 10 0 18`, 'none', 'stroke="#3f8a3c" stroke-width="3"');
  return s;
}

function street() {
  const r = mulberry32(31);
  let s = rect(0, 460, 800, 80, '#cfc4b0') + rep(14, (i) => line(i * 60, 460, i * 60 - 8, 536, '#b5aa96', 2)) + line(0, 498, 800, 498, '#b5aa96', 2) +
    rect(0, 536, 800, 8, '#9d9384') + rect(0, 544, 800, 56, '#5e5a57');
  for (let i = 0; i < 40; i++) s += ell((i % 20) * 41 + (i >= 20 ? 20 : 0), 556 + (i >= 20 ? 26 : 6), 18, 7, i % 3 ? '#6e6a66' : '#77726c');
  for (let i = 0; i < 34; i++) s += leaf(r() * 800, 466 + r() * 130, Math.floor(r() * 180), LEAF[i % 5], 1 + r() * 0.5);
  return s;
}

function cafeTable(on) {
  const chair = (x, f) => g(`translate(${x} 0) scale(${f} 1)`, path('M-14 470 Q-16 440 -4 436 Q4 436 2 470', 'none', 'stroke="#3a2a22" stroke-width="3"') +
    rect(-16, 470, 22, 4, '#3a2a22') + line(-14, 474, -16, 506, '#3a2a22', 2.5) + line(4, 474, 6, 506, '#3a2a22', 2.5));
  let s = chair(76, 1) + chair(176, -1) + rect(122, 478, 6, 26, '#3a2a22') + ell(125, 506, 16, 4, '#3a2a22') + ell(125, 476, 36, 8, '#efe9dc', 'stroke="#8a7a62" stroke-width="2"');
  if (!on.has('cup')) s += ell(125, 472, 12, 3.5, '#fff', 'stroke="#aaa" stroke-width="1"') + path('M117 458 H133 L131 471 H119Z', '#fff', 'stroke="#aaa" stroke-width="1"') +
    path('M133 461 q6 2 0 7', 'none', 'stroke="#aaa" stroke-width="2"') + path('M122 452 q-4 -6 0 -12 M128 452 q4 -6 0 -12', 'none', 'stroke="#ffffffaa" stroke-width="2"');
  return s + rect(30, 478, 4, 26, '#3a2a22') + ell(32, 476, 26, 6, '#efe9dc', 'stroke="#8a7a62" stroke-width="2"') + circ(26, 470, 5, '#d9543c');
}

function bicycle(on) {
  const wheel = (x) => circ(x, 508, 30, 'none', 'stroke="#222" stroke-width="5"') + rep(8, (i) => line(x, 508, x + Math.cos(i * 0.785) * 28, 508 + Math.sin(i * 0.785) * 28, '#999', 1)) + circ(x, 508, 3, '#555');
  const c = '#2f7fb0';
  let s = wheel(482) + wheel(580) +
    path('M482 508 L524 510 L510 458 Z M524 510 L564 466 L512 462', 'none', `stroke="${c}" stroke-width="6" stroke-linejoin="round"`) +
    line(566, 456, 580, 508, c, 5) + ell(508, 454, 14, 4, '#3a2a22') + path('M562 456 L560 444 Q552 440 546 444', 'none', 'stroke="#333" stroke-width="4" stroke-linecap="round"') +
    circ(524, 510, 7, '#555');
  s += path('M566 448 H604 L600 476 H570Z', '#b07a3a') + rep(4, (i) => line(567 + i * 0.5, 455 + i * 6, 603 - i * 0.8, 455 + i * 6, '#7a5226', 1.5)) + rep(5, (i) => line(572 + i * 7, 449, 573 + i * 6.5, 475, '#7a5226', 1.2));
  if (on.has('basket')) s += rep(7, (i) => circ(570 + i * 5.5, 442 - (i % 3) * 5, 6, ['#e94b6b', '#ffd54a', '#ff8a3a', '#a25ad8', '#e94b6b', '#ffd54a', '#ff6fa8'][i])) +
    rep(3, (i) => ell(574 + i * 12, 449, 6, 3, '#3f8a3c'));
  return s;
}

function chalkboard(on) {
  const x = on.has('chalk') ? 660 : 620;
  return poly(`${x - 24},540 ${x - 14},490 ${x + 14},490 ${x + 24},540 ${x + 18},540 ${x + 10},500 ${x - 10},500 ${x - 18},540`, '#8a5a32') +
    rect(x - 19, 494, 38, 40, '#8a5a32') + rect(x - 16, 497, 32, 34, '#2b2f2c') +
    text(x, 510, 9, 'FRESH', 'fill="#fff" font-family="Arial,sans-serif" font-weight="700"') + path(`M${x - 11} 517 h22 M${x - 9} 523 h16`, 'none', 'stroke="#f2e9a0" stroke-width="2"');
}

export function draw(on) {
  return sky() + clockTower(on) + cafe(on) + bookshop(on) + bakery(on) + street() + lamp(255, false) + lamp(752, on.has('lamp')) +
    cafeTable(on) + bicycle(on) + chalkboard(on);
}
