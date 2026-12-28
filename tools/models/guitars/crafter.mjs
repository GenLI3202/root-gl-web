/**
 * The Crafter dreadnought: grey-green top that burns to black at the edge, cream binding, abalone
 * round the hole, a cream pickup across it, the palm on its pickguard and a bat-wing bridge.
 *
 * Millimetres. The middle of the body's foot is the origin, the neck runs along +y, the strings
 * lie toward +z and the treble side is +x. The top of the body is z = 0.
 */
import {
  circle,
  clamp,
  curve,
  dice,
  inset,
  lift,
  mirrored,
  mix,
  sculpt,
  slab,
  smooth,
} from "./sculpt.mjs";

const HALF_BODY = [
  [0, 0], [60, 3], [110, 16], [155, 45], [185, 85], [198, 130], [196, 175], [182, 220], [160, 262],
  [144, 300], [138, 332], [140, 365], [146, 400], [146, 435], [139, 466], [120, 490], [88, 503],
  [40, 505.5], [0, 505.5],
];
const SCALE = 650;
const NUT = 865.5;
const SADDLE = NUT - SCALE;
const HOLE = [0, 357];
const BOARD = { from: 411, top: 6.5 };
const HEAD_TILT = (14 * Math.PI) / 180;

/** Warmer than on the real one: it always stands in the shade of the roof, which is drawn blue */
const C = {
  black: [0.115, 0.105, 0.095],
  back: [0.24, 0.235, 0.2],
  sage: [0.64, 0.65, 0.505],
  cream: [1, 0.88, 0.62],
  ivory: [1, 0.88, 0.58],
  rosewood: [0.33, 0.185, 0.13],
  board: [0.25, 0.14, 0.105],
  nut: [0.78, 0.55, 0.3],
  inside: [0.5, 0.31, 0.17],
  label: [0.9, 0.78, 0.54],
  dark: [0.05, 0.05, 0.055],
  pearl: [0.98, 0.95, 0.8],
  chrome: [0.78, 0.8, 0.83],
  steel: [0.86, 0.87, 0.88],
  copper: [0.8, 0.52, 0.33],
  white: [0.97, 0.97, 0.95],
};
/** Abalone turns from green to blue to rose as one goes along it */
const SHELL = [
  [0.42, 0.78, 0.56], [0.3, 0.56, 0.6], [0.86, 0.86, 0.6], [0.95, 0.6, 0.56], [0.36, 0.7, 0.44],
  [0.62, 0.7, 0.72],
];

const fret = (n) => NUT - SCALE * (1 - 2 ** (-n / 12));
const boardWidth = (y) => 43 + ((NUT - y) / (NUT - BOARD.from)) * 13;
const depth = (y) => 119 - 19 * (y / 505);
/** Where string `i` runs, from the bass, at height `y` */
const stringX = (i, y) => (i - 2.5) * (7.2 + ((NUT - y) / SCALE) * 3.8);
const stringZ = (y) => 7.9 + ((NUT - y) / SCALE) * 5.4;

/** From the plane of the headstock, whose origin is the nut, into the guitar */
const onHead = ([x, y, z]) => [
  x,
  NUT + y * Math.cos(HEAD_TILT) + z * Math.sin(HEAD_TILT),
  BOARD.top - 1 - y * Math.sin(HEAD_TILT) + z * Math.cos(HEAD_TILT),
];

const HEAD = [
  [21.5, 0], [26, 14], [36, 26], [41.7, 35], [40, 80], [36.9, 157.5], [31, 161], [28, 165.5],
  [25, 164.5], [22, 168], [17, 174], [9, 179.5], [0, 181],
];
const POSTS = [
  [27, 47], [23.5, 87], [22, 127],
];

/** Strokes of the name, each letter in a box one high; it reads up the headstock */
const NAME = [
  [
    1.02,
    [
      [0.86, 0.95], [0.6, 1.12], [0.24, 0.92], [0.06, 0.5], [0.2, 0.06], [0.56, -0.12], [0.9, 0.08],
    ],
  ],
  [
    0.72,
    [
      [0.12, 0], [0.12, 1], [0.5, 0.98], [0.6, 0.74], [0.46, 0.52], [0.12, 0.5],
    ],
    [
      [0.34, 0.5],
      [0.68, 0],
    ],
  ],
  [
    0.74,
    [
      [0, 0], [0.36, 1], [0.7, 0],
    ],
    [
      [0.14, 0.34],
      [0.56, 0.34],
    ],
  ],
  [
    0.6,
    [
      [0.1, 0], [0.1, 0.95], [0.56, 0.95],
    ],
    [
      [0.1, 0.52],
      [0.44, 0.52],
    ],
  ],
  [
    0.64,
    [
      [0.32, 0],
      [0.32, 0.95],
    ],
    [
      [0, 0.95],
      [0.64, 0.95],
    ],
  ],
  [
    0.62,
    [
      [0.56, 0.04], [0.1, 0.04], [0.1, 0.95], [0.56, 0.95],
    ],
    [
      [0.1, 0.52],
      [0.46, 0.52],
    ],
  ],
  [
    0.72,
    [
      [0.12, 0], [0.12, 1], [0.5, 0.98], [0.6, 0.74], [0.46, 0.52], [0.12, 0.5],
    ],
    [
      [0.34, 0.5],
      [0.68, 0],
    ],
  ],
];

/** Half of the pearl lily under the crown, and the scroll beside it */
const LILY = [
  [
    [0, 171], [-5, 163.5], [-1.6, 158], [0, 160],
  ],
  [
    [0, 171], [0, 160], [1.6, 158], [5, 163.5],
  ],
  [
    [-1.6, 158], [-5, 160.5], [-10, 159], [-12.5, 153.5], [-10, 149], [-7, 150], [-8.4, 153],
    [-6, 154.6], [-3, 151], [0, 148.4], [0, 156],
  ],
  [
    [-4, 143.5], [-6.5, 141], [-5, 138.5], [-2.4, 139], [0, 128], [0, 145],
  ],
];
const SCROLL = [
  [-34, 153], [-29, 151.6], [-24, 153.4], [-18.5, 157.4], [-20.5, 152.5], [-18, 148.6],
  [-22, 149.4], [-26, 147], [-31, 148.6],
];

const GUARD = (() => {
  const rim = [
    [67.9, 12.9], [80.8, -4.5], [92.9, -25.8], [97.9, -53], [96.7, -72.7], [89.8, -94],
    [77.7, -107.6], [62.6, -112.4], [45.9, -107.6], [33.8, -95.5], [26.2, -77.3], [25.2, -64.4],
  ];
  const from = Math.atan2(-64.4, 25.2),
    to = Math.atan2(12.9, 67.9);
  const bite = Array.from({ length: 7 }, (_, i) => from + ((to - from) * (i + 1)) / 8).map((a) => [
    69.4 * Math.cos(a),
    69.4 * Math.sin(a),
  ]);
  return [...rim, ...bite].map(([x, y]) => [x + HOLE[0], y + HOLE[1]]).reverse();
})();

const BRIDGE = [
  [0, -25], [32, -24], [37, -17], [44, -10.5], [68, -9.5], [71, -2], [75, 6], [75, 14.5],
  [60, 14.5], [46, 11], [36, 9.5], [0, 9.5],
];

/** Burst of the top: black at the rim, open grey-green within, wider below than at the waist */
const RIM_TO_MIDDLE = [
  [0, 0], [0.06, 0.03], [0.14, 0.17], [0.24, 0.5], [0.34, 0.85], [0.43, 1],
];

function body(s) {
  const outline = curve(mirrored(HALF_BODY), 0.45);
  const foot = (x, y) => -depth(y);
  const p = s.part("wood.plain", { crease: 44 });
  /** Drawn in toward the line down the middle of the body */
  const toward =
    (t) =>
    ([x, y]) =>
      mix([x, y], [0, clamp(y, 150, 400)], t);
  const rim = lift(outline, foot);
  const bound = lift(inset(outline, 3.4), foot);
  // The back: charcoal that burns to black at its edge
  const arch = (t) =>
    outline.map((q) => {
      const [x, y] = toward(t)(q);
      return [x, y, -depth(y) - 5 * smooth(0, 0.6, t)];
    });
  p.cap(arch(0.55), C.back, { down: true });
  p.band(arch(0.55), arch(0.28), C.back, mix(C.black, C.back, 0.4));
  p.band(arch(0.28), bound, mix(C.black, C.back, 0.4), C.black);
  p.band(bound, rim, C.cream);
  const edge = 5;
  p.band(
    rim,
    lift(outline, (x, y) => -depth(y) + edge),
    C.cream,
  );
  p.band(
    lift(outline, (x, y) => -depth(y) + edge),
    lift(outline, -edge),
    C.black,
  );
  p.band(lift(outline, -edge), lift(outline, -0.8), C.cream);
  const lip = lift(inset(outline, 0.8), 0),
    bind = lift(inset(outline, 4.6), 0);
  p.band(lift(outline, -0.8), lip, C.cream);
  p.band(lip, bind, C.cream);
  // The top, and the shell round its hole laid into the same sheet of wood
  const inner = inset(outline, 4.6);
  const at = ([t]) => lift(inner.map(toward(t)), 0);
  const tone = ([, k]) => mix(C.black, C.sage, k);
  RIM_TO_MIDDLE.slice(1).forEach((q, i) =>
    p.band(at(RIM_TO_MIDDLE[i]), at(q), tone(RIM_TO_MIDDLE[i]), tone(q)),
  );
  const sides = 40;
  const ring = (r) => lift(circle(r, sides, HOLE), 0);
  p.cap(at(RIM_TO_MIDDLE.at(-1)), C.sage, { holes: [ring(68)] });
  p.band(ring(68), ring(66), C.cream);
  const roll = dice(3);
  ring(66).forEach((a, i) => {
    const j = (i + 1) % sides,
      inside = ring(61.5);
    p.quad(
      a,
      ring(66)[j],
      inside[j],
      inside[i],
      mix(SHELL[Math.floor(roll() * SHELL.length)], C.pearl, 0.4 * roll()),
    );
  });
  p.band(ring(61.5), ring(59.5), C.cream);
  p.band(ring(59.5), ring(50), mix(C.sage, C.black, 0.12));
  p.band(ring(50), lift(circle(50, sides, HOLE), -3), C.cream);
  // Within: the bare wood of the back, with the maker's label
  const well = s.part("wood.plain");
  well.band(lift(circle(50, sides, HOLE), -3), lift(circle(92, sides, HOLE), -70), C.inside);
  well.cap(lift(circle(92, sides, HOLE), -70), C.inside);
  well.cap(lift(slab(52, 34, 0, [22, 338]), -68), C.label);
}

function front(s) {
  const guard = s.part("hard.plain", { crease: 30 });
  guard.plate(GUARD, 0, 1.6, C.black, { bevel: 0.7 });
  // The palm on its island
  const [hx, hy] = HOLE;
  const at = ([x, y]) => [x + hx, y + hy];
  const z = 2.4;
  const inlay = s.part("accent.plain");
  inlay.cap(
    [
      [44, -92], [89, -92], [88, -87.6], [82, -85], [77.5, -79.6], [71, -82], [66, -78.8],
      [59, -84.4], [50, -88],
    ]
      .map(at)
      .map(([x, y]) => [x, y, z - 0.3]),
    C.white,
  );
  inlay.line(
    [
      [54, -98.5], [57, -90], [61, -80], [63.4, -70], [64.4, -60],
    ].map(at),
    [6, 3.4, 3, 2.6, 2.4],
    z,
    SHELL[4],
  );
  const crown = [64.6, -60];
  [
    [-17, 1, 0], [-15, 9, 1], [-6, 15.5, 2], [6, 17, 0], [15, 11, 5], [18, 2, 1], [12, -10, 4],
    [3, -13, 0], [-10, -11, 5],
  ].forEach(([dx, dy, c]) => {
    const mid = [crown[0] + dx * 0.55, crown[1] + dy * 0.55 + 3.4],
      tip = [crown[0] + dx, crown[1] + dy];
    inlay.line([crown, mid, tip].map(at), [2, 5, 0.6], z, SHELL[c]);
  });

  const bridge = s.part("wood.plain", { crease: 30 });
  const on = ([x, y]) => [x, y + SADDLE];
  bridge.plate(mirrored(BRIDGE).map(on), 0, 8.5, C.rosewood, { bevel: 2 });
  const saddle = s.part("hard.plain");
  saddle.plate(slab(76, 3.6, 0, [0, SADDLE]), 8, 12.6, C.ivory, { bevel: 0.8 });
  for (let i = 0; i < 6; i++) {
    const pin = [stringX(i, SADDLE), SADDLE - 13.5];
    saddle.turned(
      [...pin, 8.2],
      [
        [3.9, 0], [3.9, 1.8], [2.2, 3.4],
      ],
      8,
      C.ivory,
    );
    saddle.cap(
      circle(1.3, 6, pin).map((q) => [...q, 12.2]),
      C.dark,
    );
  }
  // The pickup across the hole
  const pickup = s.part("hard.plain", { crease: 35 });
  const bar = [
    [-52, -11.5], [52, -11.5], [55.4, -8], [53, 9], [49, 11.5], [-49, 11.5], [-53, 9], [-55.4, -8],
  ];
  const mid = [HOLE[0], HOLE[1] + 15.5];
  pickup.plate(
    bar.map(([x, y]) => [x + mid[0], y + mid[1]]),
    -9,
    5.4,
    C.ivory,
    { bevel: 1.8, below: true },
  );
  for (let i = 0; i < 6; i++)
    pickup.cap(
      circle(2.5, 8, [stringX(i, mid[1]), mid[1]]).map((q) => [...q, 6]),
      C.dark,
    );
  for (const x of [-46, 46])
    pickup.cap(
      circle(2.7, 8, [x, mid[1]]).map((q) => [...q, 6]),
      C.dark,
    );
  pickup.line(
    [
      [18, 6.2], [20, 8.6], [22, 6.2], [25, 8.2], [27, 6.4], [31, 8], [34, 6.4], [38, 7.6],
    ].map(([x, y]) => [x + mid[0], y + mid[1]]),
    0.7,
    6,
    [0.6, 0.42, 0.24],
  );
}

function neck(s) {
  const wood = s.part("hard.plain", { crease: 50 });
  const sides = 8;
  /** Half round below the board, `deep` at its middle */
  const section = (y, deep, flat = 0) =>
    Array.from({ length: sides + 1 }, (_, i) => {
      const a = Math.PI + (i / sides) * Math.PI;
      const w = boardWidth(y) / 2;
      const k = flat ? Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (1 - flat) : Math.cos(a);
      return [w * k, y, Math.sin(a) * deep];
    });
  const rows = [
    [868, 15.5], [845, 15], [700, 16.5], [575, 18], [548, 22], [528, 36, 0.3], [512, 66, 0.5],
    [505, 96, 0.6],
  ];
  wood.loft(rows.map((r) => section(...r).reverse()).reverse(), C.black, { open: true });

  // Board, with cream down both sides
  const board = s.part("wood.plain", { crease: 30 });
  const w0 = boardWidth(BOARD.from) / 2,
    w1 = 21.5,
    top = BOARD.top;
  const rib = 0.94;
  // In lengths, so that the shadow at its two ends stays there
  const lengths = [BOARD.from, BOARD.from + 25, 640, NUT - 25, NUT];
  lengths.slice(1).forEach((b, i) => {
    const a = lengths[i],
      [u, v] = [a, b].map((y) => boardWidth(y) / 2);
    for (const [l, r, colour] of [
      [-1, -rib, C.cream],
      [-rib, rib, C.board],
      [rib, 1, C.cream],
    ]) {
      board.quad([l * u, a, top], [r * u, a, top], [r * v, b, top], [l * v, b, top], colour);
    }
  });
  for (const k of [-1, 1]) {
    const a = [k * w0, BOARD.from],
      b = [k * w1, NUT];
    const wall = [
      [...a, 0],
      [...b, 0],
      [...b, top],
      [...a, top],
    ];
    board.quad(...(k > 0 ? wall : [wall[1], wall[0], wall[3], wall[2]]), C.cream);
  }
  board.quad(
    [-w0, BOARD.from, 0],
    [w0, BOARD.from, 0],
    [w0, BOARD.from, top],
    [-w0, BOARD.from, top],
    C.cream,
  );

  const wire = s.part("metal.plain", { crease: 20 });
  for (let n = 1; n <= 20; n++) {
    const y = fret(n),
      w = boardWidth(y) / 2 - 0.6;
    wire.quad(
      [-w, y - 1.3, top],
      [w, y - 1.3, top],
      [w, y, top + 1.2],
      [-w, y, top + 1.2],
      C.steel,
    );
    wire.quad(
      [-w, y, top + 1.2],
      [w, y, top + 1.2],
      [w, y + 1.3, top],
      [-w, y + 1.3, top],
      C.steel,
    );
  }
  const dots = s.part("accent.plain");
  [
    [3, 0], [5, 0], [7, 0], [9, 0], [12, -11], [12, 11], [15, 0], [17, 0], [19, 0],
  ].forEach(([n, x], i) => {
    const y = (fret(n) + fret(n - 1)) / 2;
    dots.cap(
      circle(n === 12 ? 2.8 : 3.1, 8, [x, y]).map((q) => [...q, top + 0.5]),
      mix(C.pearl, SHELL[i % SHELL.length], 0.45),
    );
  });
  const nut = s.part("hard.plain");
  nut.plate(slab(43.6, 6, 0, [0, NUT + 3]), 0, 8.6, C.nut, { bevel: 1 });
}

function head(s) {
  s.part("hard.plain", { crease: 28, place: onHead }).plate(mirrored(HEAD), -15, 0, C.black, {
    bevel: 1.4,
    below: true,
  });
  const pearl = s.part("accent.plain", { place: onHead });
  const z = 0.7;
  const both = (shape) => [shape, shape.map(([x, y]) => [-x, y]).reverse()];
  const lay = (shape, colour) =>
    pearl.cap(
      shape.map((v) => [...v, z]),
      colour,
    );
  LILY.slice(0, 2).forEach((q) => lay(q, C.pearl));
  LILY.slice(2)
    .flatMap(both)
    .forEach((q) => lay(q, C.pearl));
  both(SCROLL).forEach((q) => lay(q, mix(C.pearl, SHELL[2], 0.4)));
  // The name reads from the nut to the crown, the tops of its letters to the left
  let along = 60;
  NAME.forEach(([wide, ...strokes], i) => {
    const size = i ? 10.5 : 12.5;
    for (const q of strokes)
      pearl.line(
        q.map(([x, y]) => [5 - y * size, along + x * size]),
        i ? 1.9 : 2.3,
        z,
        C.pearl,
      );
    along += wide * size * 0.86;
  });
  const roll = dice(7);
  for (const k of [-1, 1]) for (const [px, y] of POSTS) tuner(s, k, px, y, (roll() - 0.5) * 1.5);
}

/** One machine head: washer and post before the headstock, its case behind, the button beside it */
function tuner(s, k, px, y, roll) {
  const metal = s.part("metal.plain", { crease: 42, place: onHead });
  metal.turned(
    [k * px, y, 0],
    [
      [7.6, 0], [7.6, 1], [5.2, 2.2],
    ],
    10,
    C.chrome,
  );
  metal.turned(
    [k * px, y, 2.2],
    [
      [3.2, 0], [2.7, 4], [3.3, 8],
    ],
    7,
    C.steel,
  );
  metal.plate(slab(17, 14, 3, [k * (px + 1), y], 1), -25, -15, C.chrome, { below: true });
  // Shaft and button, turned about the shaft
  const c = Math.cos(roll),
    q = Math.sin(roll);
  const rings = [
    [px + 6, 2.4, 2.4],
    [48, 2.4, 2.4], [49, 6.5, 3.2], [57, 10, 3.6], [64, 7, 2.8],
  ].map(([t, wide, thick]) =>
    circle(1, 6).map(([a, b]) => [
      k * t,
      y - 3 + a * wide * c - b * thick * q,
      -20 + a * wide * q + b * thick * c,
    ]),
  );
  metal.loft(k > 0 ? rings : rings.map((r) => [...r].reverse()), C.chrome, { ends: [false, true] });
}

function strings(s) {
  const wire = s.part("metal.plain", { crease: 70 });
  for (let i = 0; i < 6; i++) {
    const wound = i < 4;
    const [px, py] = i < 3 ? POSTS[i] : POSTS[5 - i];
    const side = i < 3 ? -1 : 1;
    const post = onHead([side * (px - 3), py, 5.5]);
    const line = [[stringX(i, SADDLE), SADDLE, 13.1], [stringX(i, NUT), NUT + 3, 9.1], post];
    const pin = [stringX(i, SADDLE), SADDLE - 12, 9];
    wire.wire(
      [pin, ...line],
      [1.05, 0.95, 0.85, 0.75, 0.62, 0.55][i],
      4,
      wound ? C.copper : C.steel,
    );
  }
}

/** The end pin, where the strap would go on */
function pin(s) {
  s.part("metal.plain", { place: ([x, y, z]) => [x, -z, y - depth(0) / 2] }).turned(
    [0, 0, 0],
    [
      [5, 0], [3.4, 4], [3.4, 7], [6, 9], [5, 12],
    ],
    8,
    C.chrome,
  );
}

export function crafter() {
  const s = sculpt();
  [body, front, neck, head, strings, pin].forEach((draw) => draw(s));
  return s.finish();
}

export const CRAFTER = {
  /** Its colours for whoever sees it from far off */
  far: { top: C.sage, rim: C.black },
  /** Points the site keeps by name */
  bridge: [0, SADDLE, 12.6],
  nut: [0, NUT, stringZ(NUT)],
  /** What it may stand on: the edge of its back, and the end pin */
  feet: [
    [0, 0, -depth(0)],
    [0, -12, -depth(0) / 2],
  ],
  /** The far edge of the crown, at the back: what comes to rest against the post */
  crown: onHead([0, 176, -15]),
};
