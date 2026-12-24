/**
 * Rustic two-rail fences: over the pasture, and beside the road where it falls away. A fence
 * follows a line of ground points with a post on every corner and about every 2.4 m between,
 * and two rails nailed to one side of the posts. Metres, world coordinates.
 */
import { Matrix4 } from "three";
import type { BufferGeometry, InstancedMesh, Material } from "three";
import type { ModelPack } from "../../models/load";
import { FENCE_ANCHORS } from "../anchors";
import { Geo, MAT, composeMatrix } from "../kit";
import type { Vec3 } from "../kit";
import { many, shapeOf } from "../models";
import { rng } from "../noise";
import { C, mix } from "../palette";
import { VIEWPOINT } from "../terrain";

const SPACING = FENCE_ANCHORS.to[0];
/** Neighbouring bays hang this much higher and lower by turns, so that their ends pass */
const STAGGER = 0.045;
/** From this far off the wide view's eye a post and a rail are plain sticks */
const NEAR = 62;

/** A turn sharper than this (radians) gets a post of its own */
const CORNER = 0.45;

function flatDistance(a: Vec3, b: Vec3): number {
  return Math.hypot(b[0] - a[0], b[2] - a[2]);
}

function turnAt(a: Vec3, b: Vec3, c: Vec3): number {
  const ab = flatDistance(a, b);
  const bc = flatDistance(b, c);
  const dot = ((b[0] - a[0]) * (c[0] - b[0]) + (b[2] - a[2]) * (c[2] - b[2])) / (ab * bc);
  return Math.acos(Math.max(-1, Math.min(1, dot)));
}

/** Split the polyline at sharp corners, dropping repeated points */
function stretchesOf(points: readonly Vec3[]): Vec3[][] {
  const clean = points.filter((p, i) => i === 0 || flatDistance(points[i - 1], p) > 1e-3);
  const stretches: Vec3[][] = [];
  let current: Vec3[] = [clean[0]];
  for (let i = 1; i < clean.length; i += 1) {
    current.push(clean[i]);
    if (i + 1 < clean.length && turnAt(clean[i - 1], clean[i], clean[i + 1]) > CORNER) {
      stretches.push(current);
      current = [clean[i]];
    }
  }
  stretches.push(current);
  return stretches.filter((stretch) => stretch.length > 1);
}

/**
 * Ground points of the posts: one on every sharp corner, and even steps of about SPACING
 * along each stretch between, so a densely sampled polyline still gets 2.4 m bays.
 */
function postPoints(points: readonly Vec3[]): Vec3[] {
  const posts: Vec3[] = [];
  for (const stretch of stretchesOf(points)) {
    const along = [0];
    for (let i = 1; i < stretch.length; i += 1) {
      along.push(along[i - 1] + flatDistance(stretch[i - 1], stretch[i]));
    }
    const total = along[along.length - 1];
    const bays = Math.max(1, Math.round(total / SPACING));
    let j = 0;
    for (let k = 0; k < bays; k += 1) {
      const s = (total * k) / bays;
      while (j + 2 < along.length && along[j + 1] < s) j += 1;
      const t = (s - along[j]) / (along[j + 1] - along[j]);
      const [ax, ay, az] = stretch[j];
      const [bx, by, bz] = stretch[j + 1];
      posts.push([ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t]);
    }
    posts.push(stretch[stretch.length - 1]);
  }
  // Each stretch ends on the corner the next one starts from
  return posts.filter((p, i) => i === 0 || flatDistance(posts[i - 1], p) > 1e-3);
}

export interface FenceParts {
  posts: Matrix4[];
  rails: Matrix4[];
}

/** Where the posts and the rails of a fence along `points` go */
export function fenceAlong(points: readonly Vec3[]): FenceParts {
  const parts: FenceParts = { posts: [], rails: [] };
  if (points.length < 2) return parts;
  const at = postPoints(points);
  const random = rng(at.length * 977 + 5);
  const over = new Matrix4().makeRotationX(Math.PI);
  at.forEach((post, i) => {
    const [a, b] = i + 1 < at.length ? [post, at[i + 1]] : [at[i - 1], post];
    const yaw = Math.atan2(a[2] - b[2], b[0] - a[0]);
    const tip = (): number => (random() - 0.5) * 0.07;
    parts.posts.push(composeMatrix({ at: post, rot: [tip(), yaw, tip()] }));
    if (i + 1 >= at.length) return;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const climb = Math.asin((b[1] - a[1]) / length);
    [FENCE_ANCHORS.railLow, FENCE_ANCHORS.railHigh].forEach(([, height, out], k) => {
      const rail = composeMatrix({
        at: [
          a[0] + Math.sin(yaw) * out,
          a[1] + height + (i % 2 === 0 ? STAGGER : -STAGGER) / 2,
          a[2] + Math.cos(yaw) * out,
        ],
        rot: [0, yaw, climb],
        scale: [length / SPACING, 1, 1],
      });
      // Every other one is turned over, so that the same cracks never lie side by side
      parts.rails.push((i + k) % 2 === 0 ? rail : rail.multiply(over));
    });
  });
  return parts;
}

/** The same lines, broken off wherever `open` says that someone passes through */
export function withGates(
  lines: readonly (readonly Vec3[])[],
  open: (point: Vec3) => boolean
): Vec3[][] {
  const parts = lines.flatMap((line) =>
    line.reduce<Vec3[][]>(
      (runs, point) =>
        open(point) ? [...runs, []] : [...runs.slice(0, -1), [...runs[runs.length - 1], point]],
      [[]]
    )
  );
  // What is left over is not worth a post when it is shorter than half a bay
  return parts.filter(
    (part) => part.length > 1 && flatDistance(part[0], part[part.length - 1]) > SPACING / 2
  );
}

/** A post and a rail as plain sticks, for the distance */
function sticks(): { post: BufferGeometry; rail: BufferGeometry } {
  const wood = { mat: MAT.wood, flat: true } as const;
  const [, top] = FENCE_ANCHORS.head;
  // Deep enough for the hollows a small device's wide squares cut across
  const root = 0.5;
  return {
    post: new Geo()
      .cyl(0.07, 0.075, top + root, {
        ...wood, at: [0, (top - root) / 2, 0], seg: 5, color: mix(C.woodDark, C.rockDark, 0.32),
      })
      .build(),
    rail: new Geo()
      .bar([-0.1, 0, 0], [SPACING + 0.1, 0, 0], 0.055, {
        ...wood, seg: 4, color: mix(C.log, C.rock, 0.3),
      })
      .build(),
  };
}

/** The fences along `lines`; on a `small` device all of them are plain sticks */
export function buildFences(
  models: ModelPack,
  material: Material,
  lines: readonly (readonly Vec3[])[],
  small: boolean
): InstancedMesh[] {
  const runs = lines.map(fenceAlong);
  const rough = sticks();
  const near = (matrix: Matrix4): boolean =>
    !small &&
    Math.hypot(matrix.elements[12] - VIEWPOINT.x, matrix.elements[14] - VIEWPOINT.z) < NEAR;
  return (["posts", "rails"] as const).flatMap((part) => {
    const all = runs.flatMap((run) => run[part]);
    const single = part === "posts" ? "post" : "rail";
    return [
      many(`fence-${single}`, shapeOf(models, `fence-${single}`), material, all.filter(near)),
      many(`fence-${single}-far`, rough[single], material, all.filter((m) => !near(m))),
    ].filter((mesh) => mesh.count > 0);
  });
}
