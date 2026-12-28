/**
 * A small pen for hard-surface models. Shapes are drawn as triangles with a colour per corner;
 * `finish` works out the normals and welds corners that are alike into shared vertices.
 *
 * Millimetres throughout. A ring is a list of [x, y, z] in counter-clockwise order seen from +z;
 * an outline is the same in [x, y].
 */
import { ShapeUtils, Vector2 } from "three";
import materials from "../materials.json" with { type: "json" };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};

export const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** A repeatable stream of numbers in 0..1 */
export const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** "wood.plain" as the pair of ids the site's shader reads */
export const matter = (name) => {
  const [kind, surface] = name.split(".");
  return [materials.kinds[kind], materials.surfaces[surface]];
};

// ---- outlines ----

/** A closed curve through the points, thinned to what keeps it within `off` of the true one */
export function curve(points, off = 0.5) {
  const n = points.length;
  const dense = [];
  for (let i = 0; i < n; i++) {
    const [p, q, r, s] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    // Centripetal Catmull-Rom: no loops where the points crowd together
    const knot = (a, b) => Math.max(1e-6, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
    const t1 = knot(p, q),
      t2 = t1 + knot(q, r),
      t3 = t2 + knot(r, s);
    for (let j = 0; j < 12; j++) {
      const t = t1 + ((t2 - t1) * j) / 12;
      const at = (a, b, ta, tb) => a.map((v, k) => (v * (tb - t) + b[k] * (t - ta)) / (tb - ta));
      const a = at(p, q, 0, t1),
        b = at(q, r, t1, t2),
        c = at(r, s, t2, t3);
      dense.push(at(at(a, b, 0, t2), at(b, c, t1, t3), t1, t2));
    }
  }
  return thin(dense, off);
}

/** Leaves out the points of a closed outline that lie within `off` of the line between others */
export function thin(points, off) {
  const n = points.length;
  let far = 0;
  points.forEach((p, i) => {
    const d = (k) => Math.hypot(points[k][0] - points[0][0], points[k][1] - points[0][1]);
    if (d(i) > d(far)) far = i;
  });
  const keep = new Set([0, far]);
  const walk = (from, to) => {
    const a = points[from],
      b = points[to % n];
    const along = [b[0] - a[0], b[1] - a[1]];
    const len = Math.hypot(...along) || 1;
    let worst = off,
      at = -1;
    for (let i = from + 1; i < to; i++) {
      const d = Math.abs((points[i][0] - a[0]) * along[1] - (points[i][1] - a[1]) * along[0]) / len;
      if (d > worst) {
        worst = d;
        at = i;
      }
    }
    if (at < 0) return;
    keep.add(at);
    walk(from, at);
    walk(at, to);
  };
  walk(0, far);
  walk(far, n);
  return [...keep].sort((a, b) => a - b).map((i) => points[i]);
}

/** A half outline from the bottom to the top, made whole about the line x = 0 */
export const mirrored = (half) => [
  ...half,
  ...half
    .filter(([x]) => x > 0.01)
    .reverse()
    .map(([x, y]) => [-x, y]),
];

export const circle = (r, sides, [cx, cy] = [0, 0], turn = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const a = turn + (i / sides) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

/** A rectangle with round corners */
export const slab = (w, h, r = 0, [cx, cy] = [0, 0], steps = 2) => {
  if (!r)
    return [
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx - w / 2, cy + h / 2],
      [cx - w / 2, cy - h / 2],
    ];
  return [
    [1, -1, -1],
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
  ].flatMap(([sx, sy, q]) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((q + i / steps) * Math.PI) / 2;
      return [cx + sx * (w / 2 - r) + r * Math.cos(a), cy + sy * (h / 2 - r) + r * Math.sin(a)];
    }),
  );
};

/** The outline drawn in by `by` on all sides */
export function inset(outline, by) {
  const n = outline.length;
  return outline.map((p, i) => {
    const a = outline[(i + n - 1) % n],
      b = outline[(i + 1) % n];
    const u = unit([p[0] - a[0], p[1] - a[1]]),
      v = unit([b[0] - p[0], b[1] - p[1]]);
    const nx = -(u[1] + v[1]),
      ny = u[0] + v[0];
    const l = Math.max(0.35, (nx * nx + ny * ny) / 2) || 1;
    return [p[0] + (nx * by) / l, p[1] + (ny * by) / l];
  });
}

/** Keeps of a polygon what lies where axis `k` is at most `at`, or with `sign` -1 at least */
export function cut(polygon, k, at, sign = 1) {
  const out = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const da = sign * (at - a[k]),
      db = sign * (at - b[k]);
    if (da >= 0) out.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) out.push(mix(a, b, da / (da - db)));
  });
  return out;
}

/** A soft line through the points, for handwriting */
export const flow = (points, steps = 4) =>
  points.flatMap((q, i) => {
    if (i === points.length - 1) return [q];
    const p = points[Math.max(i - 1, 0)],
      r = points[i + 1],
      s = points[Math.min(i + 2, points.length - 1)];
    return Array.from({ length: steps }, (_, j) => {
      const t = j / steps;
      return q.map(
        (v, k) =>
          v +
          0.5 *
            t *
            (r[k] -
              p[k] +
              t * (2 * p[k] - 5 * v + 4 * r[k] - s[k] + t * (3 * (v - r[k]) + s[k] - p[k]))),
      );
    });
  });

export const lift = (outline, z) =>
  outline.map(([x, y]) => [x, y, typeof z === "function" ? z(x, y) : z]);

// ---- the pen ----

const paint = (c, p) => (typeof c === "function" ? c(p) : c);
const same = (p) => p;

export function sculpt() {
  const parts = [];

  /**
   * Everything drawn with one pen shares its normals wherever it bends less than `crease`. The
   * paper shines through where `ridge` stands above 128: on thin things and sharp edges
   */
  function part(material, { crease = 40, ridge = 128, place = same } = {}) {
    const own = { fx: [...matter(material), ridge], crease, at: [], col: [] };
    parts.push(own);
    const pen = {
      tri(a, b, c, ca, cb = ca, cc = ca) {
        for (const [p, k] of [
          [a, ca],
          [b, cb],
          [c, cc],
        ]) {
          own.at.push(place(p));
          own.col.push(paint(k, p));
        }
      },
      quad(a, b, c, d, ca, cb = ca, cc = ca, cd = ca) {
        pen.tri(a, b, c, ca, cb, cc);
        pen.tri(a, c, d, ca, cc, cd);
      },
      /** The band between two rings: faces out if the second lies above the first, up if within */
      band(from, to, cf, ct = cf, open = false) {
        for (let i = 0; i < from.length - (open ? 1 : 0); i++) {
          const j = (i + 1) % from.length;
          pen.quad(from[i], from[j], to[j], to[i], cf, cf, ct, ct);
        }
      },
      /** Fills a ring that faces +z, or with `down` the other way; `warp` moves the filling */
      cap(ring, colour, { holes = [], down = false, warp = same } = {}) {
        const flat = (r) => r.map((p) => new Vector2(p[0], p[1]));
        const all = [ring, ...holes].flat();
        for (const t of ShapeUtils.triangulateShape(flat(ring), holes.map(flat))) {
          const flatly = t.map((i) => all[i]);
          const [p, q, r] = flatly;
          const up = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
          if (Math.abs(up) < 1e-4) continue;
          const [a, b, c] = flatly.map(warp);
          if (up > 0 !== down) pen.tri(a, b, c, colour);
          else pen.tri(a, c, b, colour);
        }
      },
      /** A plate standing on `z0`, `z1` high, its upper edge broken by `bevel` */
      plate(outline, z0, z1, colour, { bevel = 0, side = colour, below = false } = {}) {
        const foot = lift(outline, z0);
        if (below) pen.cap(foot, side, { down: true });
        if (!bevel) {
          pen.band(foot, lift(outline, z1), side);
          pen.cap(lift(outline, z1), colour);
          return;
        }
        const waist = lift(outline, z1 - bevel),
          top = lift(inset(outline, bevel), z1);
        pen.band(foot, waist, side);
        pen.band(waist, top, side, colour);
        pen.cap(top, colour);
      },
      /** Turned on a lathe: `profile` is [radius, height] from the foot up, about +z at `at` */
      turned(at, profile, sides, colour, { turn = 0, foot = false, shut = true } = {}) {
        const ring = ([r, h]) =>
          circle(r, sides, at, turn).map(([x, y]) => [x, y, (at[2] ?? 0) + h]);
        profile.slice(1).forEach((p, i) => pen.band(ring(profile[i]), ring(p), colour));
        if (foot) pen.cap(ring(profile[0]), colour, { down: true });
        if (shut) pen.cap(ring(profile.at(-1)), colour);
      },
      /** A skin over cross-sections of equal length */
      loft(rings, colour, { ends = [false, false], open = false } = {}) {
        rings.slice(1).forEach((r, i) => pen.band(rings[i], r, colour, colour, open));
        const fan = (r, flip) => {
          const mid = [0, 1, 2].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
          r.forEach((p, i) => {
            const q = r[(i + 1) % r.length];
            pen.tri(mid, flip ? q : p, flip ? p : q, colour);
          });
        };
        if (ends[0]) fan(rings[0], true);
        if (ends[1]) fan(rings.at(-1), false);
      },
      /** A wire along a path */
      wire(path, radius, sides, colour) {
        const rings = path.map((p, i) => {
          const along = unit(sub(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]));
          const side = unit(cross(along, Math.abs(along[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]));
          const up = cross(side, along);
          return Array.from({ length: sides }, (_, k) => {
            const a = Math.PI / 2 - (k / sides) * Math.PI * 2;
            return p.map((v, m) => v + radius * (Math.cos(a) * side[m] + Math.sin(a) * up[m]));
          });
        });
        // Each ring runs so that the band between it and the next faces out
        const turn = dot(
          cross(sub(rings[0][1], rings[0][0]), sub(rings[1][0], rings[0][0])),
          sub(rings[0][0], path[0]),
        );
        pen.loft(turn > 0 ? rings : rings.map((r) => [...r].reverse()), colour);
      },
      /** A line drawn flat at height `z`, as wide as `width` says at each of its points */
      line(points, width, z, colour) {
        const w = (i) => (Array.isArray(width) ? width[i] : width) / 2;
        const rim = points.map((p, i) => {
          const a = points[Math.max(i - 1, 0)],
            b = points[Math.min(i + 1, points.length - 1)];
          const u = unit([b[0] - a[0], b[1] - a[1]]);
          return [
            [p[0] + u[1] * w(i), p[1] - u[0] * w(i), z],
            [p[0] - u[1] * w(i), p[1] + u[0] * w(i), z],
          ];
        });
        rim.slice(1).forEach(([r, l], i) => pen.quad(rim[i][0], r, l, rim[i][1], colour));
      },
    };
    return pen;
  }

  return { part, finish: () => finish(parts) };
}

/** Normals by crease, then one vertex for every set of corners that agree in all they carry */
function finish(parts) {
  const out = { position: [], normal: [], color: [], fx: [], index: [] };
  for (const { fx, crease, at, col } of parts) {
    const key = (p) => p.map((v) => Math.round(v * 200)).join();
    const faces = [];
    const round = new Map();
    for (let i = 0; i < at.length; i += 3) {
      const n = cross(sub(at[i + 1], at[i]), sub(at[i + 2], at[i]));
      if (Math.hypot(...n) < 1e-6) {
        faces.push(null);
        continue;
      }
      const f = { n, u: unit(n) };
      faces.push(f);
      for (let k = 0; k < 3; k++) {
        const id = key(at[i + k]);
        if (!round.has(id)) round.set(id, []);
        round.get(id).push(f);
      }
    }
    const seen = new Map();
    const limit = Math.cos((crease * Math.PI) / 180);
    for (let i = 0; i < at.length; i++) {
      const f = faces[Math.floor(i / 3)];
      if (!f) continue;
      const n = [0, 0, 0];
      for (const g of round.get(key(at[i])))
        if (dot(f.u, g.u) > limit) g.n.forEach((v, k) => (n[k] += v));
      const normal = unit(n);
      const id = [
        key(at[i]),
        ...normal.map((v) => Math.round(v * 60)),
        ...col[i].map((v) => Math.round(v * 255)),
      ].join();
      if (!seen.has(id)) {
        seen.set(id, out.position.length);
        out.position.push(at[i]);
        out.normal.push(normal);
        out.color.push(col[i].map((v) => clamp(v)));
        out.fx.push(fx);
      }
      out.index.push(seen.get(id));
    }
  }
  return out;
}
