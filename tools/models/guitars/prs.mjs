/**
 * The PRS SE Swamp Ash Special: charcoal stain that lets the ash grain through, a maple neck with
 * the birds in abalone, two humbuckers with a single coil between them, and a chrome tremolo.
 *
 * Millimetres. The middle of the body's foot is the origin, the neck runs along +y, the strings
 * lie toward +z and the treble side is +x. The top of the body is z = 0.
 */
import {
  circle,
  clamp,
  curve,
  cut,
  dice,
  flow,
  inset,
  lift,
  mix,
  sculpt,
  slab,
  smooth,
  thin,
} from "./sculpt.mjs";

const SCALE = 647.7;
const SADDLE = 145;
const NUT = SADDLE + SCALE;
const BOARD = { from: SADDLE + 180, under: 3, top: 9 };
const THICK = 44;
const HEAD_TILT = (10 * Math.PI) / 180;

/** The body as measured from the front, seen a little from the side; y from the saddles */
const SEEN = [
  [-121, 279], [-129, 263], [-132, 246], [-130, 228], [-125, 210], [-118, 192], [-112, 177],
  [-110, 158], [-112, 140], [-118, 120], [-126, 100], [-138, 81], [-151, 63], [-163, 43],
  [-173, 24], [-177, 4], [-178, -16], [-174, -36], [-167, -58], [-157, -79], [-145, -98],
  [-128, -115], [-106, -128], [-79, -138], [-54, -143], [-28, -145], [2, -142], [35, -136],
  [64, -124], [90, -107], [112, -86], [127, -58], [134, -28], [133, 1], [125, 31], [112, 57],
  [96, 84], [84, 109], [79, 132], [80, 151], [89, 170], [100, 190], [106, 210], [101, 224],
  [90, 228], [66, 228], [46, 225], [38, 217], [31, 206], [29, 193], [-39, 210], [-50, 212],
  [-67, 220], [-80, 232], [-89, 245], [-95, 261], [-99, 280], [-109, 284],
];
/** Set square before the eye */
const square = ([x, y]) => [(x + 5 + (15 * (210 - y)) / 355) * 1.035, y + SADDLE];
const BODY = SEEN.map(square);

const C = {
  char: [0.145, 0.14, 0.15],
  grain: [0.33, 0.3, 0.29],
  pore: [0.095, 0.09, 0.1],
  edge: [0.105, 0.1, 0.11],
  maple: [0.83, 0.58, 0.31],
  board: [0.92, 0.69, 0.4],
  black: [0.075, 0.075, 0.085],
  bobbin: [0.13, 0.13, 0.14],
  ink: [0.16, 0.12, 0.1],
  chrome: [0.8, 0.82, 0.85],
  steel: [0.88, 0.89, 0.9],
  wire: [0.56, 0.54, 0.53],
  white: [0.93, 0.93, 0.91],
  walnut: [0.4, 0.25, 0.16],
};
const SHELL = [
  [0.3, 0.6, 0.55], [0.22, 0.45, 0.55], [0.5, 0.66, 0.52], [0.6, 0.46, 0.5], [0.28, 0.52, 0.42],
];

const fret = (n) => NUT - SCALE * (1 - 2 ** (-n / 12));
const boardWidth = (y) => 43 + ((NUT - y) / (NUT - BOARD.from)) * 13.6;
const stringX = (i, y) => (i - 2.5) * (7 + ((NUT - y) / SCALE) * 3.5);
const stringZ = (y) => 10.4 + ((NUT - y) / SCALE) * 5.2;

const onHead = ([x, y, z]) => [
  x,
  NUT + y * Math.cos(HEAD_TILT) + z * Math.sin(HEAD_TILT),
  BOARD.top - 2.5 - y * Math.sin(HEAD_TILT) + z * Math.cos(HEAD_TILT),
];

const HEAD = [
  [21.4, -3.6], [25, 7], [36, 15.7], [50.4, 25], [40.7, 48], [36.5, 76], [34.7, 112], [34.7, 159.6],
  [19, 155], [0, 153.8], [-16, 158], [-31.8, 167.5], [-47.5, 180], [-51, 181], [-48, 137],
  [-45, 112], [-44.5, 66.5], [-48.7, 42], [-54, 19], [-39, 12], [-25.8, 6], [-21.5, -3.6],
];
/** Where the strings are wound, from the bass, and how far out the headstock reaches there */
const POSTS = [
  [-32, 36, 50], [-27.5, 78.6, 45], [-25.5, 123, 47], [22, 123, 35], [25.5, 78.6, 37],
  [31.5, 36, 46],
];

/** The birds as they lie in the board, across the neck and along it, each about 26 wide */
const BIRDS = {
  rising: [
    [-13.5, 2.1], [-9.1, -2.5], [-7, -5.2], [-3.9, -5.5], [-0.9, -3], [-0.4, -6.8], [0.9, -8.1],
    [2.6, -4.4], [4.3, -5.5], [9.6, -2.2], [12.9, 4], [7, 0.9], [3.9, 0.4], [3, 9], [2.2, 9.3],
    [1, 7.3], [0.4, 2.6], [-1.7, 1.1], [-7, 0.5], [-10.4, 1.5],
  ],
  swooping: [
    [-16.1, 0.1], [-15.7, -2.6], [-10, -5.1], [-3.9, -5.3], [-0.9, -3.8], [0, -7.5], [1.3, -9.1],
    [2.2, -6.7], [3, -1.7], [6.1, 0.9], [8.7, 6.3], [10.4, 12.2], [7.4, 8.1], [6.1, 5.3],
    [3.5, 3.1], [2.6, 5.1], [3.9, 10.2], [2.6, 10.6], [1.3, 7.5], [0.9, 2.1], [-2.2, 0.6],
    [-9.1, 0.8],
  ],
  landing: [
    [-12.7, 8.4], [-11.3, 4.3], [-8.9, 1.1], [-7, -3.5], [-5.6, -4.8], [-0.9, -3.4], [1.9, -3.7],
    [1.9, -6.5], [3.8, -7.6], [6.6, -8.2], [6.6, -5.7], [9.4, -3.5], [11.1, 0.1], [8.5, -0.9],
    [5.6, -1.2], [6.6, 3.4], [8.3, 10.1], [6.1, 10.6], [4.7, 6.1], [3.3, 1.4], [1.9, 1.4],
    [-5.6, 0.3], [-6.6, 1.6], [-8.5, 6.2], [-11.3, 8.7],
  ],
  soaring: [
    [-14.7, -1.7], [-13.8, -4.3], [-10.9, -4.4], [-6.2, -4.5], [-1.4, -3.5], [0.5, -4.4],
    [3.3, -2.4], [7.1, -4.1], [10.9, -4.5], [13.8, -3.4], [14.5, 0.3], [11.9, 1.8], [7.1, 2.6],
    [3.8, 2.6], [4.8, 8.7], [3.3, 9.5], [1.4, 8], [0.5, 2.9], [-4.3, 2.2], [-8.1, 0.7],
    [-11.9, -0.1],
  ],
  hovering: [
    [-12.5, 0.5], [-11.8, -2.2], [-10, -3.2], [-4, -2.7], [-3, -5.6], [-1, -4.7], [1, -3.2],
    [4, -3.7], [8, -2.9], [11, -1.6], [12.5, 0.2], [9, 0.3], [3, -0.5], [2.5, 2.2], [5, 3.1],
    [7.2, 6.5], [5.5, 6.2], [3.5, 3.5], [4, 6.6], [2.5, 6.4], [1, 2.6], [1, 1.4], [-8, 0.1],
  ],
};
const PERCH = [
  [3, "rising"],
  [5, "swooping"],
  [7, "rising", -1],
  [9, "landing"],
  [12, "soaring"],
  [15, "hovering"],
  [17, "swooping", -1],
  [19, "rising"],
  [21, "soaring", -1],
];

/** Script on the headstock: along it, and up from the line */
const SPECIAL = [
  [
    [6, 6], [3, 7], [1.6, 5], [4.6, 2], [3, -0.4], [0, 0.6],
  ],
  [
    [8, 3],
    [7.6, -4],
  ],
  [
    [8, 2.4], [10.4, 3], [10.6, 0.6], [8, 0],
  ],
  [
    [12.6, 1.4], [15, 2.2], [13.4, 3], [12.6, 1], [15.2, 0],
  ],
  [
    [19.4, 2.6], [17.2, 2.4], [17, 0.4], [19.6, 0],
  ],
  [
    [21.4, 3],
    [21.2, 0],
  ],
  [
    [26, 2.6], [23.6, 2.6], [23.6, 0.2], [26, 1.6], [26.4, 0],
  ],
  [
    [28.8, 7], [28.4, 0], [30, 0],
  ],
];

/** The maker's hand, along the headstock and up from the line */
const SIGNED = [
  [
    [8, -7], [2, -5], [0, 1], [3, 8], [9, 9], [12, 5], [9, 1], [5, 2],
  ],
  [
    [6, 8], [5, 0], [4, -5],
  ],
  [
    [16, 2], [13, 1], [12, -2], [14, -4], [17, 1], [17, -3], [20, 1], [20, -3], [23, 1], [23, -3],
    [26, 1], [28, 10], [26, 3], [26, -3], [28, -3],
  ],
  [
    [33, -5], [34, 2], [35, 9],
  ],
  [
    [31, 6], [35, 10], [39, 7], [35, 2], [38, -2], [41, -5],
  ],
  [
    [41, -1], [45, 1], [43, 3], [41, 0], [44, -4], [47, -1], [50, 1], [48, 3], [46, 0], [49, -4],
    [55, 1], [52, 2], [51, -2], [54, -3], [58, 10], [56, 0], [57, -4],
  ],
  [
    [68, 9], [64, 10], [62, 7], [66, 2], [65, -4], [60, -4],
  ],
  [
    [69, -4], [70, 1], [71, -3], [73, 1], [74, -3], [76, 1], [77, -4], [79, 1], [80, -4], [82, 1],
    [85, 10], [83, 0], [84, -4], [87, 1], [90, 10], [88, 0], [90, 1], [92, -4],
  ],
  [
    [81, 5],
    [88, 6],
  ],
];

/** How the ash was sawn: the lines of its grain belly out down the middle of the body */
const belly = (x, y) => 16 * Math.exp(-(((y - 150) / 120) ** 2)) * Math.tanh((x + 8) / 46);

function body(s, fine) {
  const outline = curve(BODY, fine ? 0.5 : 1.6);
  const lacquer = s.part("wood.plain", { crease: 40 });
  lacquer.cap(lift(inset(outline, 5), -THICK), C.char, { down: true });
  lacquer.band(lift(inset(outline, 5), -THICK), lift(outline, -THICK + 5), C.char, C.edge);
  const shoulder = fine
    ? [
        [0, -11], [1.2, -6.2], [4.4, -2.6], [9, -0.6], [13, 0],
      ]
    : [
        [0, -9], [4, -2.4], [11, 0],
      ];
  lacquer.band(lift(outline, -THICK + 5), lift(outline, shoulder[0][1]), C.edge);
  // Down the sides and over the shoulder the stain is darkest
  const tone = (k) => mix(C.edge, C.char, k);
  shoulder.slice(1).forEach(([by, z], i) => {
    const n = shoulder.length - 1;
    lacquer.band(
      lift(inset(outline, shoulder[i][0]), shoulder[i][1]),
      lift(inset(outline, by), z),
      tone(i / n),
      tone((i + 1) / n),
    );
  });
  const field = inset(outline, shoulder.at(-1)[0]);
  // Under the staves lies the same wood once more, so that no light shows between them
  lacquer.cap(lift(field, -0.7), C.char);
  grain(lacquer, field, fine ? 5.2 : 13, fine ? 44 : 90);
}

/** The flat of the top, laid out in staves that follow the grain, no two of one shade */
function grain(pen, field, wide, tall) {
  const roll = dice(22);
  // Straightened, the grain runs along y and a stave is a plain strip
  const straight = field.map(([x, y]) => [x - belly(x, y), y]);
  const xs = straight.map(([x]) => x),
    ys = straight.map(([, y]) => y);
  const bent = ([u, y]) => {
    let x = u;
    for (let k = 0; k < 12; k++) x = u + belly(x, y);
    return [x, y, 0];
  };
  const end = Math.max(...xs),
    low = Math.min(...ys),
    high = Math.max(...ys);
  let dark = false;
  for (let u = Math.min(...xs); u < end;) {
    dark = !dark && roll() < 0.42;
    const w = wide * (dark ? 0.3 + 0.25 * roll() : 0.55 + 0.9 * roll());
    const shade = dark ? 0 : 0.18 + 0.5 * roll();
    const stave = cut(cut(straight, 0, u, -1), 0, u + w);
    const rows = Math.ceil((high - low) / tall);
    for (let r = 0; r < rows; r++) {
      const tile = cut(cut(stave, 1, low + r * tall, -1), 1, low + (r + 1) * tall);
      if (tile.length < 3) continue;
      const colour = ([x, y]) => {
        // Lighter in the open of the belly, burning down toward the rim
        const open = 1 - smooth(0.35, 1, Math.hypot((x - 5) / 165, (y - 150) / 165));
        const base = dark ? C.pore : mix(C.char, C.grain, shade * (0.35 + 0.65 * open));
        return dark ? mix(base, C.char, 0.25 * (1 - open)) : base;
      };
      pen.cap(tile, colour, { warp: bent });
    }
    u += w;
  }
}

/** A row of six, under the strings */
const six = (y, draw) => {
  for (let i = 0; i < 6; i++) draw(stringX(i, y), y, i);
};

function pickups(s, fine) {
  const box = s.part("hard.plain", { crease: 30 });
  const screw = s.part("metal.plain", { crease: 30 });
  const dome = (x, y, z, r) =>
    screw.cap(
      circle(r, fine ? 6 : 4, [x, y], 0.3).map((q) => [...q, z]),
      C.steel,
    );
  for (const y of [SADDLE + 152, SADDLE + 47]) {
    box.plate(slab(91, 46, fine ? 2.5 : 0, [0, y], 1), 0, 4, C.black, { bevel: fine ? 1 : 0 });
    for (const k of [-1, 1]) {
      const at = y + k * 9.4;
      box.plate(slab(69, 17.6, 7, [0, at], fine ? 3 : 1), 4, 8.6, C.bobbin, {
        bevel: fine ? 1.2 : 0,
      });
      six(at, (x) => dome(x, at, 9.2, 2.5));
      if (fine) for (const x of [-41, 41]) dome(x, y + k * 18.5, 4.6, 2);
    }
    if (fine) for (const x of [-41, 41]) dome(x, y, 4.6, 1.7);
  }
  const y = SADDLE + 99.5;
  box.plate(slab(83, 21, 10, [0, y], fine ? 4 : 2), 0, 7.4, C.black, { bevel: fine ? 1.4 : 0 });
  six(y, (x) => dome(x, y, 8, 2.6));
}

function hardware(s, fine) {
  const metal = s.part("metal.plain", { crease: 35 });
  const dark = s.part("hard.plain", { crease: 35 });
  // Tremolo: a plate on six screws, six saddles, their springs behind them
  const [y0, y1] = [SADDLE - 27, SADDLE + 15];
  metal.plate(slab(81, y1 - y0, 0, [0, (y0 + y1) / 2]), 0, 5, C.chrome, { bevel: fine ? 0.8 : 0 });
  if (fine) {
    metal.plate(slab(13, 15, 4, [44, SADDLE - 9]), 0, 4.6, C.chrome, { bevel: 0.6 });
    dark.cap(
      circle(3.6, 8, [45, SADDLE - 9]).map((q) => [...q, 5.2]),
      C.black,
    );
    six(SADDLE, (x, y) => {
      metal.plate(slab(9.4, 17, 0, [x, y - 4]), 5, 11.4, C.steel, { bevel: 1 });
      dark.cap(
        circle(2.2, 6, [x, y - 6]).map((q) => [...q, 12]),
        C.black,
      );
      dark.cap(
        slab(4.6, 7.4, 0, [x, y - 18.4]).map((q) => [...q, 5.6]),
        [0.3, 0.3, 0.32],
      );
      dark.cap(
        circle(1.9, 6, [x, y1 - 4]).map((q) => [...q, 5.6]),
        [0.34, 0.34, 0.36],
      );
    });
  } else {
    metal.plate(slab(62, 14, 0, [0, SADDLE]), 5, 10, C.steel);
  }
  // Two black knobs with their numbers round the skirt, and the switch
  for (const at of [
    [100, SADDLE + 23],
    [116, SADDLE - 58],
  ]) {
    dark.turned(
      at,
      fine
        ? [
            [13, 0], [13, 3], [9.6, 7], [8.8, 17], [7.6, 18.4],
          ]
        : [
            [12, 0],
            [9, 16],
          ],
      fine ? 14 : 8,
      C.bobbin,
    );
    if (!fine) continue;
    for (let i = 0; i < 9; i++) {
      const a = -0.6 + i * 0.52,
        c = Math.cos(a),
        q = Math.sin(a);
      dark.quad(
        ...[
          [12.4, -0.8, 4.2], [12.4, 0.8, 4.2], [10.5, 0.7, 6.6], [10.5, -0.7, 6.6],
        ].map(([r, t, z]) => [at[0] + r * c - t * q, at[1] + r * q + t * c, z]),
        C.white,
      );
    }
    metal.line(
      [
        [at[0] - 21, at[1]],
        [at[0] - 14.6, at[1]],
      ],
      [1, 2.6],
      0.8,
      C.steel,
    );
  }
  const knee = [61, SADDLE - 77];
  metal.turned(
    knee,
    fine
      ? [
          [8, 0], [8, 1.4], [5.6, 2.6], [5, 6],
        ]
      : [
          [7, 0],
          [5, 5],
        ],
    fine ? 10 : 6,
    C.chrome,
  );
  if (!fine) return;
  dark.wire(
    [
      [...knee, 5],
      [knee[0] + 3, knee[1] + 2.4, 12],
      [knee[0] + 7, knee[1] + 5, 19],
    ],
    2.6,
    6,
    C.black,
  );
  dark.turned(
    [knee[0] + 7, knee[1] + 5, 16.5],
    [
      [2.4, 0], [3.8, 2], [3.4, 5], [1.4, 6.4],
    ],
    6,
    C.black,
  );
  // Buttons for the strap, at the horn and the tail
  for (const [x, y, k] of [
    [-119, 424, 1],
    [4, 1, -1],
  ]) {
    s.part("metal.plain", {
      crease: 35,
      place: ([u, v, w]) => [x + u, y + k * w, -THICK / 2 - k * v],
    }).turned(
      [0, 0, 0],
      [
        [4, -1], [3.2, 5], [6.4, 8], [5, 10],
      ],
      8,
      C.chrome,
    );
  }
}

function neck(s, fine) {
  const wood = s.part("wood.plain", { crease: 45 });
  const sides = fine ? 8 : 4;
  const section = (y, deep, square = 0) =>
    Array.from({ length: sides + 1 }, (_, i) => {
      const a = Math.PI + (i / sides) * Math.PI;
      const c = Math.cos(a),
        q = Math.sin(a);
      const k = 1 - square;
      return [
        (boardWidth(y) / 2) * Math.sign(c) * Math.abs(c) ** k,
        y,
        BOARD.under - Math.abs(q) ** k * deep,
      ];
    });
  const sections = fine
    ? [
        [NUT + 1, 13.5],
        [NUT - 30, 14],
        [560, 16.5], [452, 17.5], [420, 20], [398, 30, 0.4], [384, 40, 0.6], [330, 40, 0.7],
      ]
    : [
        [NUT, 13.5],
        [420, 18], [390, 38, 0.5], [330, 40, 0.7],
      ];
  wood.loft(sections.map((r) => section(...r).reverse()).reverse(), C.maple, { open: true });

  const board = s.part("wood.plain", { crease: 30 });
  const { from, under, top } = BOARD;
  const w0 = boardWidth(from) / 2,
    w1 = 21.5,
    soft = fine ? 1.6 : 0;
  // In lengths, so that the shadow at its two ends stays there
  const rows = [from, from + 25, 560, NUT - 25, NUT];
  rows.slice(1).forEach((b, i) => {
    const a = rows[i],
      [u, v] = [a, b].map((y) => boardWidth(y) / 2 - soft);
    board.quad([-u, a, top], [u, a, top], [v, b, top], [-v, b, top], C.board);
  });
  for (const k of [-1, 1]) {
    const flip = (a, b, c, d) => (k > 0 ? [a, b, c, d] : [b, a, d, c]);
    const hip = top - soft;
    board.quad(
      ...flip(
        [k * w0, from, under - 1],
        [k * w1, NUT, under - 1],
        [k * w1, NUT, hip],
        [k * w0, from, hip],
      ),
      C.maple,
    );
    if (soft)
      board.quad(
        ...flip(
          [k * w0, from, hip],
          [k * w1, NUT, hip],
          [k * (w1 - soft), NUT, top],
          [k * (w0 - soft), from, top],
        ),
        C.board,
      );
  }
  board.quad(
    [-w0, from, 0],
    [w0, from, 0],
    [w0, from, top - soft],
    [-w0, from, top - soft],
    C.maple,
  );

  const wire = s.part("metal.plain", { crease: 20 });
  for (let n = 1; n <= 22; n++) {
    const y = fret(n),
      w = boardWidth(y) / 2 - 1;
    if (!fine) {
      wire.quad(
        [-w, y - 1.2, top + 0.6],
        [w, y - 1.2, top + 0.6],
        [w, y + 1.2, top + 0.6],
        [-w, y + 1.2, top + 0.6],
        C.wire,
      );
      continue;
    }
    wire.quad([-w, y - 1.3, top], [w, y - 1.3, top], [w, y, top + 1.2], [-w, y, top + 1.2], C.wire);
    wire.quad([-w, y, top + 1.2], [w, y, top + 1.2], [w, y + 1.3, top], [-w, y + 1.3, top], C.wire);
  }
  const shell = s.part("accent.plain");
  PERCH.forEach(([n, kind, flip = 1], i) => {
    const y = (fret(n) + fret(n - 1)) / 2;
    const size = clamp((fret(n - 1) - fret(n)) / 25, 0.55, 1) * 1.12;
    const bird = thin(BIRDS[kind], fine ? 0.1 : 0.9).map(([u, v]) => [
      flip * u * size,
      y + v * size,
      top + 0.6,
    ]);
    shell.cap(
      flip > 0 ? bird : bird.reverse(),
      ([x, v]) => SHELL[Math.abs(Math.round(x * 0.31 + v * 0.23 + i)) % SHELL.length],
    );
  });
  const nut = s.part("hard.plain");
  nut.plate(slab(43.4, 5, 0, [0, NUT + 2.4]), 1, 10.8, C.black, { bevel: fine ? 0.9 : 0 });
}

function head(s, fine) {
  const maple = s.part("wood.plain", { crease: 28, place: onHead });
  maple.plate(fine ? HEAD : thin(HEAD, 2), -14.5, 0, C.board, {
    side: C.maple,
    bevel: fine ? 1.2 : 0,
    below: true,
  });
  const cover = s.part("hard.plain", { crease: 28, place: onHead });
  cover.plate(
    [
      [13.6, 3], [13, 20], [9.6, 33], [4, 44], [0, 47], [-4, 44], [-9.6, 33], [-13, 20], [-13.6, 3],
    ],
    0,
    1.6,
    C.black,
    { bevel: fine ? 0.5 : 0 },
  );
  // "Special" up the cover, the maker's name above it, and "SE" beside its end
  const ink = s.part("hard.plain", { place: onHead });
  const script = (strokes, wide, foot, from, size, z, colour) => {
    for (const q of strokes)
      ink.line(
        flow(q, fine ? 3 : 1).map(([a, h]) => [foot - h * size, from + a * size]),
        wide,
        z,
        colour,
      );
  };
  script(SIGNED, 1.25, 1, 53, 0.78, 0.7, C.ink);
  if (fine) {
    script(SPECIAL, 0.95, 3.4, 6, 1, 2.2, C.white);
    script(
      [
        [
          [4, 6], [1, 6.2], [0.4, 4], [3.8, 2.6], [3.4, 0], [0, 0.2],
        ],
      ],
      1.1,
      16,
      100,
      1,
      0.7,
      C.ink,
    );
    for (const q of [
      [
        [11, 0], [7, 0], [7, 6], [11, 6],
      ],
      [
        [7, 3],
        [10, 3],
      ],
    ])
      ink.line(
        q.map(([a, h]) => [16 - h, 100 + a]),
        1.1,
        0.7,
        C.ink,
      );
  }
  const roll = dice(5);
  POSTS.forEach(([x, y, edge]) => tuner(s, fine, x, y, edge, (roll() - 0.5) * 1.3));
}

function tuner(s, fine, x, y, edge, roll) {
  const k = Math.sign(x);
  const metal = s.part("metal.plain", { crease: 42, place: onHead });
  if (fine) {
    metal.turned(
      [x, y, 0],
      [
        [6.6, 0], [6.6, 1], [4.8, 2.4],
      ],
      10,
      C.chrome,
    );
    metal.turned(
      [x, y, 2.4],
      [
        [3.1, 0], [2.6, 5], [3.3, 6], [3.3, 9.5],
      ],
      7,
      C.steel,
    );
    metal.plate(slab(18, 13, 3, [x + k, y], 1), -23, -14.5, C.chrome, { below: true });
  } else {
    metal.plate(slab(10, 10, 0, [x, y]), 0, 5, C.chrome);
  }
  const n = fine ? 6 : 4,
    c = Math.cos(roll),
    q = Math.sin(roll);
  const rows = fine
    ? [
        [Math.abs(x) + 6, 2.2, 2.2],
        [edge + 5, 2.2, 2.2],
        [edge + 6, 5.5, 3],
        [edge + 14, 9.6, 3.6],
        [edge + 21, 7.6, 3],
      ]
    : [
        [Math.abs(x), 2.4, 2.4],
        [edge + 6, 8, 3.6],
        [edge + 20, 8, 3.6],
      ];
  const rings = rows.map(([t, wide, thick]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2,
        u = Math.cos(a) * wide,
        v = Math.sin(a) * thick;
      return [k * t, y + u * c - v * q, -19 + u * q + v * c];
    }),
  );
  metal.loft(k > 0 ? rings : rings.map((r) => [...r].reverse()), C.chrome, { ends: [false, true] });
}

function strings(s, fine) {
  const wire = s.part("metal.plain", { crease: 70 });
  for (let i = 0; i < 6; i++) {
    const [px, py] = POSTS[i];
    const post = onHead([px - Math.sign(px) * 3, py, 6]);
    const line = [
      [stringX(i, SADDLE), SADDLE - 5, 12],
      [stringX(i, SADDLE), SADDLE, stringZ(SADDLE)],
      [stringX(i, NUT), NUT + 2.4, 11.4],
      post,
    ];
    wire.wire(
      fine ? line : line.slice(1),
      [0.95, 0.85, 0.75, 0.6, 0.55, 0.5][i] * (fine ? 1 : 1.4),
      fine ? 4 : 3,
      C.wire,
    );
  }
}

/** `fine` as one stands before it; otherwise lighter, for a phone */
export function prs({ fine = true } = {}) {
  const s = sculpt();
  [body, pickups, hardware, neck, head, strings].forEach((draw) => draw(s, fine));
  hanger(s, fine);
  return s.finish();
}

/** The wall stands behind the back of the body, this much clear of it */
export const WALL = -THICK - 5;

/** What it hangs from: a block of walnut on the wall, a fork under the ears of the headstock */
function hanger(s, fine) {
  const wood = s.part("wood.plain", { crease: 30 });
  const y = NUT + 2;
  wood.plate(slab(58, 96, fine ? 6 : 0, [0, y]), WALL - 1, WALL + 18, C.walnut, {
    bevel: fine ? 2 : 0,
  });
  const fork = s.part("hard.plain", { crease: 50 });
  for (const k of [-1, 1]) {
    fork.wire(
      [
        [k * 12, y, WALL + 17],
        [k * 32, y, WALL + 28],
        [k * 33, y, 6],
        [k * 33, y + 4, 14],
      ],
      3.8,
      fine ? 8 : 4,
      C.walnut,
    );
    fork.turned(
      [k * 33, y + 4, 12],
      [
        [3.8, 0], [4.8, 2.4], [2.6, 5],
      ],
      fine ? 8 : 4,
      C.walnut,
    );
  }
}
