// The four scenes of the campaign and their difference lists (scene coords, 800x600).
// kind: color | missing | added | moved | size | pattern | flipped | lit
import * as kyoto from './art-kyoto.js';
import * as reef from './art-reef.js';
import * as street from './art-street.js';
import * as train from './art-train.js';

const D = (id, x, y, r, name, kind) => ({ id, x, y, r, name, kind });

export const SCENES = [
  {
    key: 'kyoto', name: 'Kyoto Garden in Spring', par: 90, art: kyoto, idle: 'petal',
    blurb: 'Pagoda, red bridge, koi pond and a cat who likes the sun.',
    diffs: [
      D('spire', 140, 52, 44, 'Tall spire', 'size'),
      D('crane', 430, 105, 44, 'Flying crane', 'added'),
      D('lantern', 560, 262, 38, 'Red lantern', 'color'),
      D('noren', 645, 274, 36, 'Noren crest', 'pattern'),
      D('umbrella', 585, 342, 42, 'Blue umbrella', 'color'),
      D('koi', 470, 500, 40, 'Missing koi', 'missing'),
      D('cat', 140, 486, 46, 'Cat turned', 'flipped'),
      D('stone', 262, 582, 38, 'Lost stone', 'missing'),
    ],
  },
  {
    key: 'reef', name: 'Coral Reef Dive', par: 120, art: reef, idle: 'bubble',
    blurb: 'A turtle, a clownfish school and a chest nobody claimed.',
    diffs: [
      D('tank', 120, 112, 40, 'Red air tank', 'color'),
      D('jelly', 680, 140, 42, 'Blue jellyfish', 'color'),
      D('shell', 300, 240, 44, 'Turtle shell', 'pattern'),
      D('clown', 590, 290, 34, 'Missing clownfish', 'missing'),
      D('tang', 430, 340, 36, 'Blue tang', 'color'),
      D('coral', 480, 455, 42, 'Brain coral', 'size'),
      D('ruby', 630, 482, 34, 'Ruby in chest', 'added'),
      D('anchor', 150, 470, 46, 'Anchor tilt', 'flipped'),
      D('star', 370, 545, 42, 'Starfish moved', 'moved'),
    ],
  },
  {
    key: 'street', name: 'Autumn Bookshop Street', par: 150, art: street, idle: 'leaf',
    blurb: 'Awnings, lamps, a clock tower and a very still bookshop cat.',
    diffs: [
      D('clock', 400, 88, 38, 'Clock hands', 'flipped'),
      D('awning', 150, 250, 46, 'Awning stripes', 'pattern'),
      D('window', 590, 170, 34, 'Lit window', 'lit'),
      D('book', 300, 395, 34, 'Blue book', 'color'),
      D('cat', 450, 385, 34, 'Black cat', 'color'),
      D('number', 690, 375, 32, 'Door number', 'flipped'),
      D('lamp', 762, 292, 36, 'Flower basket', 'added'),
      D('cup', 125, 468, 32, 'Missing cup', 'missing'),
      D('basket', 584, 462, 34, 'Basket flowers', 'added'),
      D('chalk', 640, 515, 40, 'Sign moved', 'moved'),
    ],
  },
  {
    key: 'train', name: 'Desert Night Train', par: 170, art: train, idle: 'steam',
    blurb: 'Last train out of Salt Mesa, under a very large moon.',
    diffs: [
      D('moon', 600, 110, 44, 'Moon craters', 'pattern'),
      D('shoot', 290, 70, 42, 'Shooting star', 'added'),
      D('coyote', 230, 298, 36, 'Coyote faces', 'flipped'),
      D('tower', 720, 240, 38, 'Tower bands', 'pattern'),
      D('sign', 660, 345, 32, 'Sign arrow', 'flipped'),
      D('window', 440, 405, 30, 'Lit window', 'lit'),
      D('number', 130, 430, 30, 'Engine number', 'flipped'),
      D('cart', 740, 418, 34, 'Green suitcase', 'color'),
      D('cactus', 60, 520, 38, 'Cactus arm', 'added'),
      D('skull', 400, 560, 34, 'Missing skull', 'missing'),
    ],
  },
];
for (const s of SCENES) for (const d of s.diffs) d.scene = s.key;

/** Markup for one picture: the original (twin=false) or the twin with every difference applied. */
export function paint(scene, twin) {
  return scene.art.draw(new Set(twin ? scene.diffs.map((d) => d.id) : []));
}
export const allDefs = () => SCENES.map((s) => s.art.defs).join('');
