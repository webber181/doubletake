// Scene 2, Coral Reef Dive: layered SVG. draw(on) applies the differences named in `on`.
import { rect, circ, ell, path, poly, line, g, lg, rg, rep, starPts } from './svgkit.js';
import { mulberry32 } from './rng.js';

export const defs =
  lg('r-water', [[0, '#5fd0e0'], [0.45, '#2389b8'], [1, '#0c3a66']]) +
  lg('r-sand', [[0, '#efd9a0'], [1, '#c39d5c']]) +
  lg('r-ray', [[0, '#ffffff', 0.28], [1, '#ffffff', 0]]) +
  lg('r-gold', [[0, '#ffe680'], [1, '#d99a1c']]) +
  lg('r-wood', [[0, '#8a5530'], [1, '#5a331b']]) +
  rg('r-glow', [[0, '#bff6ff', 0.55], [1, '#bff6ff', 0]]);

function water() {
  return rect(0, 0, 800, 600, 'url(#r-water)') +
    rep(4, (i) => poly(`${90 + i * 190},0 ${160 + i * 190},0 ${300 + i * 170},600 ${200 + i * 170},600`, 'url(#r-ray)')) +
    path('M0 420 Q60 380 120 404 Q170 350 240 396 Q300 372 360 400 Q430 360 500 398 Q580 366 640 392 Q720 350 800 384 V480 H0Z', '#1d6585', 'opacity=".55"') +
    rep(7, (i) => g(`translate(${470 + i * 26} ${70 + (i % 3) * 14})`, path('M0 0 Q8 -5 16 0 Q8 5 0 0Z M0 0 L-6 -4 L-6 4Z', '#0f4f7a', 'opacity=".6"')));
}

function sand() {
  const r = mulberry32(5);
  let s = path('M0 472 Q100 450 200 470 T400 466 T600 472 T800 458 V600 H0Z', 'url(#r-sand)') +
    rep(6, (i) => path(`M${i * 140 - 20} ${520 + (i % 2) * 30} q40 -8 80 0`, 'none', 'stroke="#b88f50" stroke-width="2" opacity=".6"'));
  for (let i = 0; i < 26; i++) s += ell(r() * 800, 500 + r() * 95, 2 + r() * 4, 1.5 + r() * 2, i % 2 ? '#a88250' : '#f6e6bc');
  return s;
}

function kelp(x, h, c, lean) {
  return path(`M${x} 600 C${x + lean} ${600 - h * 0.3} ${x - lean} ${600 - h * 0.6} ${x + lean * 0.5} ${600 - h}`, 'none', `stroke="${c}" stroke-width="9" stroke-linecap="round"`) +
    rep(5, (i) => {
      const lx = x + (i % 2 ? 10 : -10), ly = 590 - h * (0.15 + i * 0.17);
      return ell(lx, ly, 12, 5, c, `transform="rotate(${i % 2 ? -30 : 30} ${lx} ${ly.toFixed(1)})"`);
    });
}

function rocks() {
  return path('M640 470 Q650 400 700 392 Q760 380 800 400 V490 H640Z', '#4d6470') + path('M662 420 Q690 400 730 402', 'none', 'stroke="#6f8a96" stroke-width="5" stroke-linecap="round"') +
    path('M70 500 Q90 470 150 474 Q210 470 236 500Z', '#5a6c74') + ell(300, 488, 40, 14, '#617680');
}

function coral(on) {
  let s = '';
  const br = (x, y, a, len, d) => {
    if (d === 0) return circ(x, y, 4.5, '#ffc2d6');
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    return line(x, y, x2, y2, '#ff6f9c', 4 + d * 2, 'stroke-linecap="round"') + br(x2, y2, a - 0.45, len * 0.72, d - 1) + br(x2, y2, a + 0.4, len * 0.72, d - 1);
  };
  s += br(250, 484, -1.6, 36, 4) + br(226, 488, -2.1, 26, 3) + br(276, 488, -1.1, 26, 3);
  // purple sea fan on the rock
  s += path('M720 396 Q660 330 690 270 Q730 240 770 270 Q800 330 740 396Z', '#9b4fc8', 'opacity=".85"') +
    rep(7, (i) => line(730, 396, 676 + i * 16, 278 + Math.abs(3 - i) * 8, '#d79cf2', 2)) +
    rep(4, (i) => path(`M${684 + i * 4} ${300 + i * 22} Q730 ${286 + i * 22} ${776 - i * 4} ${300 + i * 22}`, 'none', 'stroke="#d79cf2" stroke-width="1.5"'));
  // brain coral (size change)
  const k = on.has('coral') ? 1.4 : 1;
  s += g(`translate(480 476) scale(${k}) translate(-480 -476)`,
    path('M434 478 Q434 438 480 436 Q526 438 526 478Z', '#e39a3f') +
    rep(4, (i) => path(`M${442 + i * 3} ${470 - i * 8} q10 -8 18 0 t18 0 t18 0 t18 0`, 'none', 'stroke="#b86b22" stroke-width="2.5"')));
  // orange tube coral
  s += rep(5, (i) => rect(548 + i * 13, 440 + (i % 3) * 12, 11, 44 - (i % 3) * 12, '#ff8a3a') + ell(553.5 + i * 13, 440 + (i % 3) * 12, 5.5, 3, '#a8401a'));
  // yellow staghorn
  s += rep(5, (i) => path(`M${40 + i * 12} 500 q${-8 + i * 4} -30 ${-4 + i * 3} -${50 + (i % 2) * 20}`, 'none', 'stroke="#f2d04a" stroke-width="7" stroke-linecap="round"'));
  // anemone
  s += rep(9, (i) => path(`M${590 + i * 7} 470 q-4 -14 ${2 - (i % 3)} -26`, 'none', 'stroke="#f7a6c8" stroke-width="5" stroke-linecap="round"')) + ell(618, 472, 34, 8, '#c94f86');
  return s;
}

function turtle(on) {
  const shell = on.has('shell')
    ? ell(0, 0, 62, 40, '#6d8a3a') + rep(4, (i) => ell(0, 0, 54 - i * 13, 34 - i * 8.5, 'none', 'stroke="#d8e486" stroke-width="5"'))
    : ell(0, 0, 62, 40, '#7a6a34') + poly('-14,-12 14,-12 22,8 0,22 -22,8', '#b7a25a') +
      [[-38, -10], [36, -10], [-30, 18], [30, 18], [0, -30]].map(([x, y]) => ell(x, y, 15, 11, '#b7a25a')).join('') +
      path('M-14 -12 L-38 -10 M14 -12 L36 -10 M-22 8 L-30 18 M22 8 L30 18 M0 22 V38 M-14 -12 L0 -30 L14 -12', 'none', 'stroke="#4a3e1c" stroke-width="2.5"');
  return g('translate(300 240) rotate(-10)',
    path('M30 20 Q70 40 96 74 Q60 64 22 34Z M-30 22 Q-48 44 -70 52 Q-54 30 -38 16Z', '#8fae6a') +
    path('M24 -24 Q70 -60 104 -50 Q72 -30 30 -10Z M-34 -24 Q-60 -40 -78 -36 Q-58 -20 -40 -12Z', '#8fae6a') +
    ell(78, -4, 22, 16, '#9cbf74') + circ(88, -8, 3.5, '#1a1a1a') + path('M96 2 Q90 6 84 4', 'none', 'stroke="#334" stroke-width="2"') +
    ell(0, 4, 66, 42, '#5b4a22') + shell);
}

function clownfish(x, y, k = 1) {
  return g(`translate(${x} ${y}) scale(${k})`,
    path('M14 0 L26 -9 L24 0 L26 9Z', '#ff7a1a', 'stroke="#222" stroke-width="1.2"') +
    ell(0, 0, 17, 10, '#ff7a1a', 'stroke="#222" stroke-width="1.2"') +
    path('M-7 -9.5 Q-3 0 -7 9.5 L-2 9.8 Q2 0 -2 -9.8Z M5 -9.2 Q9 0 5 9.2 L9 8 Q12 0 9 -8Z', '#fff', 'stroke="#222" stroke-width="1"') +
    circ(-11, -2, 2, '#111'));
}

function fishSchool(on) {
  let s = clownfish(540, 270) + clownfish(632, 262) + clownfish(558, 322) + clownfish(622, 318, 0.9) + clownfish(608, 446, 0.8);
  if (!on.has('clown')) s += clownfish(590, 290, 1.05);
  const tc = on.has('tang') ? '#2f63d8' : '#ffd21f';
  s += g('translate(430 340)', path('M-22 0 L-36 -12 L-32 0 L-36 12Z', tc) + ell(0, 0, 24, 19, tc) +
    path('M-10 -18 Q4 -26 16 -14Z M-10 18 Q4 26 16 14Z', tc, 'opacity=".85"') + circ(14, -4, 3, '#111') + line(-26, 0, -22, 0, '#fff', 3));
  return s;
}

function chest(on) {
  let s = path('M588 488 L598 448 L662 448 L672 488Z', 'url(#r-wood)') + rect(594, 452, 72, 4, '#d9a440') +
    rep(9, (i) => circ(598 + i * 8, 488 - (i % 3) * 3, 6, 'url(#r-gold)', 'stroke="#a8730f" stroke-width="1"')) + circ(612, 480, 6, 'url(#r-gold)') + circ(646, 481, 6, 'url(#r-gold)') +
    rect(588, 488, 84, 44, 'url(#r-wood)') + rect(588, 498, 84, 5, '#d9a440') + rect(624, 494, 12, 16, '#d9a440') + circ(630, 504, 2.5, '#3a2210');
  if (on.has('ruby')) s += poly('630,468 642,479 630,494 618,479', '#e01f3d', 'stroke="#7a0c1e" stroke-width="1.5"') + poly('630,471 636,479 630,487', '#ff7f95');
  return s;
}

function anchor(on) {
  return path('M140 424 Q100 440 80 480 Q70 500 30 498', 'none', 'stroke="#3f4a52" stroke-width="5" stroke-dasharray="7 4"') +
    g(`rotate(${on.has('anchor') ? 26 : -24} 150 470)`,
      circ(150, 420, 10, 'none', 'stroke="#3f4a52" stroke-width="6"') + rect(146, 428, 8, 80, '#4a565e') + rect(124, 440, 52, 8, '#4a565e') +
      path('M110 488 Q116 516 150 518 Q184 516 190 488 L198 494 L186 470 L178 492 Q172 506 150 507 Q128 506 122 492 L114 470 L102 494Z', '#4a565e') +
      rep(3, (i) => circ(146 + i * 3, 450 + i * 18, 3, '#c0642a', 'opacity=".7"')));
}

function starfish(on) {
  const x = on.has('star') ? 392 : 350;
  return poly(starPts(x, 546, 26, 11), '#ff6a3d', 'stroke="#c2411d" stroke-width="2"') +
    rep(5, (i) => circ(x + Math.cos(-1.57 + i * 1.257) * 13, 546 + Math.sin(-1.57 + i * 1.257) * 13, 2, '#ffd0a0'));
}

function jelly(on) {
  const c = on.has('jelly') ? '#4fc6f0' : '#f590c6';
  return ell(680, 140, 70, 60, 'url(#r-glow)') +
    rep(6, (i) => path(`M${652 + i * 11} 146 q6 18 -2 34 t2 36`, 'none', `stroke="${c}" stroke-width="3" opacity=".8"`)) +
    path('M640 148 Q644 96 680 94 Q716 96 720 148 Q700 140 680 148 Q660 140 640 148Z', c, 'opacity=".9"') +
    path('M656 128 Q668 108 690 106', 'none', 'stroke="#fff" stroke-width="3" opacity=".6"');
}

function diver(on) {
  const tank = on.has('tank') ? '#e0392b' : '#f2c230';
  return rect(90, 96, 60, 16, tank, 'rx="8"') + rect(144, 100, 8, 8, '#222') +
    path('M60 124 Q100 106 160 112 Q186 114 200 120 Q186 132 160 132 Q110 138 60 132Z', '#173246') +
    circ(206, 118, 12, '#173246') + rect(204, 110, 14, 9, '#8fd8ff', 'rx="3"') +
    path('M60 124 L20 112 L14 126 L60 134Z M66 130 L28 142 L30 152 L68 136Z', '#1f8a6a') +
    path('M170 122 Q196 136 228 130', 'none', 'stroke="#173246" stroke-width="7" stroke-linecap="round"') +
    rep(6, (i) => circ(214 + (i % 2) * 6, 98 - i * 15, 3 + i * 0.8, 'none', 'stroke="#e6fbff" stroke-width="1.6"'));
}

function shells() {
  return path('M200 560 q10 -18 20 0z', '#f3c6b0') + path('M520 548 q12 -16 24 0z', '#e8a0a8') + circ(470, 575, 6, '#3a2a4a') +
    rep(10, (i) => line(470, 575, 470 + Math.cos(i * 0.63) * 12, 575 + Math.sin(i * 0.63) * 12, '#3a2a4a', 1.5)) +
    path('M720 560 q14 -24 28 0 q-14 8 -28 0z', '#f6e3c4');
}

export function draw(on) {
  return water() + jelly(on) + diver(on) + sand() + rocks() + coral(on) + turtle(on) + fishSchool(on) + chest(on) + anchor(on) + starfish(on) + shells() +
    kelp(22, 330, '#2f8f4e', 14) + kelp(48, 240, '#3fa35a', -12) + kelp(778, 300, '#2f8f4e', -14) + kelp(752, 200, '#46ad60', 10);
}
