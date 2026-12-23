/** The needles and petals over the lake as meshes that move, and where the fireflies glow */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Euler,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  Vector4,
} from "three";
import type { Material } from "three";
import { FIREFLIES, LEAVES, fireflyAt, leafAt } from "../drift";
import type { Leaf } from "../drift";
import { MAT, Paint, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { smoothstep } from "../noise";
import table from "../render/drawn.json";

/** The cut-outs each kind takes, and how long one is in metres: larger than life, to be seen */
const KINDS: readonly { kind: Leaf; cards: readonly (keyof typeof table.cards)[]; size: number; tint: Color }[] = [
  {
    kind: "needles",
    cards: ["drift-needles-1", "drift-needles-3"],
    size: 0.42,
    tint: new Color(1.12, 1.02, 0.86),
  },
  {
    kind: "petal",
    cards: ["drift-petal-1", "drift-petal-2", "drift-petal-3"],
    size: 0.27,
    // Held well on the pink side: a white petal on the water is a sad thing
    tint: new Color(0.98, 0.34, 0.5),
  },
];

/** One flat cut-out, lying level about its own middle */
function flatCard(name: keyof typeof table.cards, length: number): BufferGeometry {
  const { uv, aspect } = table.cards[name];
  const half = length / 2;
  const wide = half / aspect;
  const geometry = new BufferGeometry();
  const corners = [-half, 0, -wide, half, 0, -wide, -half, 0, wide, half, 0, wide];
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(corners), 3));
  geometry.setAttribute(
    "normal",
    new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3)
  );
  const [l, t, r, b] = uv;
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array([l, t, r, t, l, b, r, b]), 2));
  const paint = new Paint(4);
  for (let i = 0; i < 4; i += 1) {
    // Not a growing thing: it must not sway about a root it no longer has
    paint.set(i, [1, 1, 1], MAT.cloth, { surface: SURFACE.needles });
  }
  paint.apply(geometry);
  geometry.setIndex([0, 2, 1, 1, 2, 3]);
  return geometry;
}

/** Metres before the eye that stay clear of leaves */
const CLEAR = 3.5;

export interface Drifting {
  meshes: InstancedMesh[];
  /** Place of each firefly, and in w how brightly it glows: the drawing pass makes the light */
  glows: readonly Vector4[];
  /**
   * Returns whether a leaf has moved. `landed` is called with a place on the water where one has
   * just come down. What drifts right before the `eye` is left out: a petal there would hide half
   * the valley.
   */
  update(
    seconds: number,
    wind: number,
    night: number,
    landed: (x: number, z: number) => void,
    eye?: Vec3 | null
  ): boolean;
}

export function buildDrifting(material: Material): Drifting {
  const flocks = KINDS.flatMap(({ kind, cards, size, tint }) =>
    cards.map((card, turn) => {
      const mesh = new InstancedMesh(flatCard(card, size), material, LEAVES);
      mesh.name = card;
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      mesh.visible = false;
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      for (let i = 0; i < LEAVES; i += 1) mesh.setColorAt(i, tint);
      return { kind, turn, of: cards.length, mesh };
    })
  );
  const glows = Array.from({ length: FIREFLIES }, () => new Vector4());

  const matrix = new Matrix4();
  const at = new Vector3();
  const turn = new Quaternion();
  const euler = new Euler();
  const scale = new Vector3();
  /** Each leaf as it was last drawn: its flight, whether it lay on the water, and its size */
  const last = Array.from({ length: LEAVES }, () => ({ flight: -1, afloat: false, size: 0 }));
  return {
    meshes: flocks.map(({ mesh }) => mesh),
    glows,
    update(seconds, wind, night, landed, eye): boolean {
      let moved = false;
      const leaves = last.map((before, index) => {
        const leaf = leafAt(index, seconds, wind);
        const size = leaf.size;
        const lying = leaf.afloat && before.afloat && before.flight === leaf.flight;
        if ((size > 0 || before.size > 0) && !(lying && before.size === size)) moved = true;
        // The first look at a leaf already lying there is no landing
        if (leaf.afloat && !before.afloat && before.flight === leaf.flight && size > 0.1) {
          landed(leaf.at[0], leaf.at[2]);
        }
        Object.assign(before, { flight: leaf.flight, afloat: leaf.afloat, size });
        return leaf;
      });
      if (moved) {
        for (const flock of flocks) {
          flock.mesh.visible = false;
          leaves.forEach((leaf, index) => {
            const own = leaf.kind === flock.kind && Math.floor(leaf.flight / LEAVES) % flock.of === flock.turn;
            turn.setFromEuler(euler.set(...leaf.turn));
            at.set(...leaf.at);
            const off = eye ? Math.hypot(at.x - eye[0], at.y - eye[1], at.z - eye[2]) : Infinity;
            const shown = own ? leaf.size * smoothstep(CLEAR, CLEAR * 2, off) : 0;
            if (shown > 0) flock.mesh.visible = true;
            flock.mesh.setMatrixAt(index, matrix.compose(at, turn, scale.setScalar(shown)));
          });
          flock.mesh.instanceMatrix.needsUpdate = true;
        }
      }
      for (let i = 0; i < FIREFLIES; i += 1) {
        const { at: place, glow } = fireflyAt(i, seconds);
        glows[i].set(...place, glow * night);
      }
      return moved;
    },
  };
}
