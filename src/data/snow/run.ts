import type { SnowLevelId } from "./types";

/**
 * The run as a place: how steep each part is, and what the rider shows at each stop. The lessons
 * and their order are course.ts's; a lesson without an entry here has no rider (the four in the
 * hut are things on its walls).
 */
export interface RunRider {
  /** the animation, by its name in the engine */
  scene: string;
  /** from where the rider is seen: 270 from behind, down the hill; 180 and 360 from either side */
  yaw: number;
  /** the stretch of the animation that is repeated on the run, in seconds; all of it when left out */
  part?: readonly [number, number];
  /** what the snow is like under this stop */
  snow?: "ice";
  /** steeper or flatter than the rest of its part, degrees */
  slope?: number;
}

/** Average slope of each part, degrees */
export const RUN_SLOPE: Readonly<Record<SnowLevelId, number>> = {
  lodge: 0,
  flat: 6,
  gentle: 11,
  leaf: 14,
  lift: 8,
  turn: 15,
  next: 16,
};

export const RUN_RIDERS: Readonly<Record<string, RunRider>> = {
  stance: { scene: "stance", yaw: 20 },
  fall: { scene: "fall_back", yaw: 28 },
  "get-up": { scene: "up_heel", yaw: 28 },
  skate: { scene: "skate", yaw: 235 },
  straight: { scene: "straight", yaw: 235 },
  "slip-heel": { scene: "slip_heel", yaw: 235 },
  "slip-toe": { scene: "slip_toe", yaw: 235 },
  "leaf-heel": { scene: "leaf_heel", yaw: 238 },
  "leaf-toe": { scene: "leaf_toe", yaw: 305 },
  traverse: { scene: "dip_heel", yaw: 215 },
  chairlift: { scene: "chair", yaw: 20 },
  draglift: { scene: "tbar", yaw: 20 },
  glide: { scene: "flats", yaw: 232, slope: 7 },
  "turn-heel": { scene: "turn_heel", yaw: 215 },
  "turn-toe": { scene: "turn_toe", yaw: 310 },
  "edge-catch": { scene: "slip_toe", yaw: 235 },
  link: { scene: "link", yaw: 312 },
  shape: { scene: "round", yaw: 312 },
  steeper: { scene: "steep", yaw: 215, slope: 22 },
  snow: { scene: "snow_ice", yaw: 230, snow: "ice" },
  flats: { scene: "flats", yaw: 232, slope: 4 },
  switch: { scene: "switch_link", yaw: 312 },
  carve: { scene: "carve", yaw: 312 },
};
