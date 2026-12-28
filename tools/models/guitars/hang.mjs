/**
 * Puts the two guitars into the site's model packs: the Crafter against a post of the pavilion,
 * the PRS on the west wall of the study. Whatever guitar is there comes out first, so it can be
 * run again after a change to either.
 *
 *   node tools/models/guitars/hang.mjs [folder to read the packs from]
 */
import { fileURLToPath } from "node:url";
import { crafter, CRAFTER } from "./crafter.mjs";
import { foldNormals, openPack, tidy } from "./pack.mjs";
import { prs, WALL } from "./prs.mjs";
import { openness, thicket } from "./rays.mjs";
import { clamp, matter, mix } from "./sculpt.mjs";

const MODELS = fileURLToPath(new URL("../../../public/models/", import.meta.url));
const from = process.argv[2] ? `${process.argv[2]}/` : MODELS;
/** Both stand a little larger than life, as the things about them do */
const SCALE = 1.1 / 1000;

const within =
  ([lo, hi]) =>
  (p) =>
    p.every((v, k) => v >= lo[k] && v <= hi[k]);
const round = (p) => p.map((v) => +v.toFixed(3));

// ---- where they are ----

/** Against the post at the back: turned to the middle, leaned until its crown touches the wood */
const PAVILION = (() => {
  const post = { at: [-0.86, -1.49], radius: 0.085 },
    floor = 0.54;
  const lean = 0.24,
    yaw = Math.PI / 6;
  const [c, s] = [Math.cos(lean), Math.sin(lean)];
  const upright = ([x, y, z]) => [x * SCALE, (y * c + z * s) * SCALE, (z * c - y * s) * SCALE];
  const away = post.radius + 0.004 - upright(CRAFTER.crown)[2];
  const foot = Math.min(...CRAFTER.feet.map((p) => upright(p)[1]));
  return ([x, y, z]) => {
    const [u, v, w] = upright([x, y, z]);
    const out = away + w;
    return [
      post.at[0] + u * Math.cos(yaw) + out * Math.sin(yaw),
      floor + v - foot,
      post.at[1] + out * Math.cos(yaw) - u * Math.sin(yaw),
    ];
  };
})();

/** On the wall of the study, its strings to the room */
const STUDY = ([x, y, z]) => [-3.43 + (z - WALL) * SCALE, 1.3 + y * SCALE, 1.85 - x * SCALE];

/** What the lantern in the pavilion throws on a thing that faces it, by night */
const LANTERN = [0, 2.42, 0];
const byLantern = (meets) => (p, n) => {
  const d = LANTERN.map((v, k) => v - p[k]);
  const far = Math.hypot(...d);
  const to = d.map((v) => v / far);
  const facing = to[0] * n[0] + to[1] * n[1] + to[2] * n[2];
  if (
    facing < 0.02 ||
    meets(
      p.map((v, k) => v + n[k] * 0.0015),
      to,
      far - 0.5,
    )
  )
    return 0;
  return (64 * facing) / far ** 2;
};
/** The lamps of the study light all of that wall about alike, less toward the roof */
const byLamps = () => (p, n) => 143 - 6 * n[2] - 10 * (p[1] - 1.8);

// ---- taking down and putting up ----

/** The mesh's corners grouped by the surfaces they hang together in */
function pieces(mesh) {
  const up = Uint32Array.from({ length: mesh.count }, (_, i) => i);
  const find = (a) => {
    while (up[a] !== a) a = up[a] = up[up[a]];
    return a;
  };
  const seen = new Map();
  for (let i = 0; i < mesh.count; i++) {
    const key = mesh
      .at(i)
      .map((v) => Math.round(v * 5000))
      .join();
    if (seen.has(key)) up[find(i)] = find(seen.get(key));
    else seen.set(key, i);
  }
  for (let i = 0; i < mesh.index.length; i += 3) {
    up[find(mesh.index[i])] = find(mesh.index[i + 1]);
    up[find(mesh.index[i + 2])] = find(mesh.index[i]);
  }
  return find;
}

/** Swaps the guitar that lies wholly in `box` for another */
function swap(mesh, { box, belongs = () => true, guitar, place, reach, glow }) {
  const inside = within(box);
  const find = pieces(mesh);
  const stays = new Set();
  for (let i = 0; i < mesh.count; i++)
    if (!inside(mesh.at(i)) || !belongs(mesh, i)) stays.add(find(i));

  const keep = [],
    to = new Int32Array(mesh.count).fill(-1);
  for (let i = 0; i < mesh.count; i++)
    if (stays.has(find(i))) {
      to[i] = keep.length;
      keep.push(i);
    }
  const old = [...mesh.index].filter((i) => to[i] >= 0).map((i) => to[i]);
  const gone = (mesh.index.length - old.length) / 3;

  const position = guitar.position.map(place);
  const origin = place([0, 0, 0]);
  const normal = guitar.normal.map((n) => {
    const v = place(n.map((c) => c * 1000)).map((c, k) => c - origin[k]);
    const l = Math.hypot(...v);
    return v.map((c) => c / l);
  });
  const { index, remap, count } = tidy(guitar.index, position.length);

  const total = keep.length + count;
  const next = {
    position: new Int16Array(total * 4),
    normal: new Int8Array(total * 4),
    color: new Uint8Array(total * 4),
    fx: new Uint8Array(total * 4),
  };
  for (const [name, list] of Object.entries(next))
    keep.forEach((v, i) => list.set(mesh.data[name].subarray(v * 4, v * 4 + 4), i * 4));

  // All that stands about it, and the guitar itself, keep the light from its corners
  const triangles = new Float32Array((old.length + index.length) * 3);
  old.forEach((v, i) => triangles.set(mesh.at(keep[v]), i * 3));
  guitar.index.forEach((v, i) => triangles.set(position[v], (old.length + i) * 3));
  const meets = thicket(triangles);
  const shine = glow(meets);
  const folded = foldNormals(normal);
  for (let i = 0; i < count; i++) {
    const at = (keep.length + remap[i]) * 4;
    next.position.set(mesh.stepsOf(position[i]), at);
    next.normal.set(folded.subarray(i * 4, i * 4 + 4), at);
    const open = openness(meets, position[i], normal[i], reach);
    next.color.set(
      [...guitar.color[i], open].map((v) => Math.round(v * 255)),
      at,
    );
    const [kind, surface, ridge] = guitar.fx[i];
    next.fx.set(
      [kind, surface, ridge, Math.round(clamp(shine(position[i], normal[i]), 0, 255))],
      at,
    );
  }
  const joined = new Uint16Array(old.length + index.length);
  joined.set(old);
  index.forEach((v, i) => {
    joined[old.length + i] = v + keep.length;
  });
  mesh.replace(next, joined);
  return `${gone} triangles out, ${index.length / 3} in, ${total} vertices`;
}

/**
 * From far off the pavilion is one rough skin with all that stands in it, and the guitar a few
 * folds of that: those take the Crafter's colours
 */
function tint(mesh, box) {
  const inside = within(box);
  const { data } = mesh;
  let n = 0;
  for (let i = 0; i < mesh.count; i++) {
    const p = mesh.at(i);
    if (!inside(p) || !plain(mesh, i)) continue;
    const front = clamp(mesh.normalOf(i)[2] * 0.866 + mesh.normalOf(i)[0] * 0.5);
    const open = p[1] < 1.05 ? 0.25 + 0.6 * front : 0;
    data.color.set(
      mix(CRAFTER.far.rim, CRAFTER.far.top, open).map((v) => Math.round(v * 255)),
      i * 4,
    );
    n++;
  }
  mesh.replace(data, mesh.index);
  return `${n} vertices take the new colours`;
}

/** The guitars are of plain materials; wood and stone about them have their grain */
const PLAIN = ["wood", "hard", "metal", "accent"].map((kind) => matter(`${kind}.plain`)[0]);
const plain = (mesh, i) => mesh.data.fx[i * 4 + 1] === 0 && PLAIN.includes(mesh.data.fx[i * 4]);

const CORNER = [
  [-1.12, 0.5, -1.75],
  [-0.33, 1.8, -0.85],
];
const WALL_BOX = [
  [-3.45, 1, 1.4],
  [-3.1, 2.6, 2.25],
];

const jobs = [
  [
    "world-near",
    "pavilion",
    (mesh) =>
      swap(mesh, {
        box: CORNER,
        belongs: plain,
        guitar: crafter(),
        place: PAVILION,
        reach: 0.6,
        glow: byLantern,
      }),
  ],
  ["world-near-lite", "pavilion", (mesh) => tint(mesh, CORNER)],
  [
    "world-cabin",
    "cabin-room",
    (mesh) => swap(mesh, { box: WALL_BOX, guitar: prs(), place: STUDY, reach: 0.3, glow: byLamps }),
  ],
  [
    "world-cabin-lite",
    "cabin-room",
    (mesh) =>
      swap(mesh, {
        box: WALL_BOX,
        guitar: prs({ fine: false }),
        place: STUDY,
        reach: 0.3,
        glow: byLamps,
      }),
  ],
];

const anchors = {
  guitar: round(PAVILION([0, 240, 0])),
  guitarBridge: round(PAVILION(CRAFTER.bridge)),
  guitarNut: round(PAVILION(CRAFTER.nut)),
};
for (const [file, model, work] of jobs) {
  const pack = await openPack(`${from}${file}.glb`);
  const done = work(pack.mesh(model));
  const { extras } = pack.json.nodes.find((n) => n.extras?.model === model);
  if (extras.anchors?.guitar) Object.assign(extras.anchors, anchors);
  pack.save(`${MODELS}${file}.glb`);
  console.log(`${file} · ${model}: ${done}`);
}
console.log("PAVILION_ANCHORS", anchors);
