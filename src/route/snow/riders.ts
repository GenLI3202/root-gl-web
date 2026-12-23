/** The riders on the run, one at each stop (figures.ts draws and moves them) */
import { Vector3 } from "three";
import { RUN_RIDERS } from "@/data/snow/run";
import { makeFigures } from "../figures";
import type { Figures } from "../figures";
import type { Inks } from "../ink";
import type { Land } from "./land";

/** the picture leans less than the eye: from right above, a helmet hides its own face */
const PITCH = [14, 27] as const;
/** metres a rider who crosses the run goes to either side */
const SWAY = 0.7;
const WIDE: Readonly<Record<string, number>> = { chair: 400, tbar: 400 };

export function makeRiders(inks: Inks, land: Land, atOf: (id: string) => number, wake: () => void): Figures {
  return makeFigures({
    inks,
    wake,
    figures: land.places
      .filter((p) => p.kind === "stop" && RUN_RIDERS[p.id])
      .map((p) => {
        const { scene, yaw } = RUN_RIDERS[p.id];
        const spot = new Vector3(p.x, land.run(p.z) + 0.02, p.z);
        const [x, z] = land.beside(p.x, p.z, SWAY, 0);
        return { id: p.id, at: atOf(p.id), spot, scene, yaw, box: WIDE[scene], sway: new Vector3(x, spot.y, z).sub(spot) };
      }),
    worker: () => new Worker(new URL("./rider-worker.ts", import.meta.url), { type: "module" }),
    painter: async () => (await import("./rider-paint")).paintRider,
    pitch: (above) => Math.min(PITCH[1], Math.max(PITCH[0], above * 0.8)),
    foot: 0.76,
    /* a little taller than life beside the trees, to be read from up here */
    size: 1.45,
    /* the lower half would else be under the slope */
    near: 2.2,
  });
}
