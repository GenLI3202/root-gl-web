/** Boulders of the mountain's own granite, strewn beside the road and over the slopes about it */
import type { InstancedMesh, Material, Matrix4 } from "three";
import { Color } from "three";
import { Geo, MAT, SURFACE, composeMatrix } from "../kit";
import { many } from "../models";
import { rng, smoothstep } from "../noise";
import type { Pace } from "../pace";
import { FRAME } from "./below";
import { STONE } from "./bore";
import { groundOf, onRun } from "./land";
import { swell } from "./relief";
import { HUT, MOUTH_HEIGHT, toFrame } from "./way";

const SHAPES = 3;
const hutAt = toFrame(HUT.at[0], HUT.at[2]);

const boulder = (kind: number): Geo =>
  new Geo().ball(1, {
    color: [STONE.warm, STONE.pale, STONE.grey][kind],
    mat: MAT.rock,
    surface: SURFACE.granite,
    detail: 2,
    scale: [1, 0.66 + 0.1 * kind, 0.78],
    rot: [0.1 * kind, kind * 1.3, 0.12],
    jitter: 0.42,
    jitterFreq: 0.85 + kind * 0.16,
  });

export async function strewRocks(material: Material, small: boolean, pace: Pace): Promise<InstancedMesh[]> {
  const random = rng(907);
  const sets: Matrix4[][] = Array.from({ length: SHAPES }, () => []);
  const wanted = small ? 70 : 260;
  let placed = 0;
  for (let i = 0; i < 9000 && placed < wanted; i += 1) {
    if (i % 60 === 0) await pace();
    const u = -84 + random() * 134;
    const v = -34 + random() * 160;
    const chance = random();
    const size = 0.28 + 1.5 * random() ** 3;
    const { height, offRoad } = groundOf(u, v);
    if (offRoad < 2.9 + size || offRoad > 26) continue;
    const up = height - MOUTH_HEIGHT;
    // Beside the road the snow covers them
    if (up > 34 && offRoad < 7 + size) continue;
    // None in the hut, nor on the snow behind it
    if (Math.hypot(u - hutAt.u, v - hutAt.v) < 16 || onRun(u, v) > 0) continue;
    const rocky = 0.25 + 0.75 * smoothstep(8, 30, up) - 0.8 * smoothstep(48, 58, up);
    // They lie in falls, a few big ones with their crumbs about them
    const fall = smoothstep(0.02, 0.3, swell(u / 17 + 4.4, v / 17 + 6.1, 2));
    if (chance > rocky * (0.12 + 0.88 * fall)) continue;
    placed += 1;
    sets[placed % SHAPES].push(
      FRAME.clone().multiply(
        composeMatrix({
          at: [u, height + size * 0.12, v],
          rot: [(random() - 0.5) * 0.5, random() * 6.283, (random() - 0.5) * 0.5],
          scale: size,
        })
      )
    );
  }
  const tone = new Color();
  return sets.map((matrices, kind) => {
    const mesh = many(`pass-rock-${kind}`, boulder(kind).build(), material, matrices);
    matrices.forEach((_, n) => mesh.setColorAt(n, tone.setScalar(0.92 + ((n * 0.618) % 1) * 0.16)));
    return mesh;
  });
}
