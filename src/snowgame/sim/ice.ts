/**
 * Sheets of ice across a piste. An edge finds no hold on them: whoever brakes or steers there only
 * slips, and after a moment the board shoots away. Whoever lets go of everything glides across.
 */
export interface Sheet {
  /** The middle of its upper end, which way the piste runs there, its length and half its width */
  x: number;
  z: number;
  yaw: number;
  long: number;
  wide: number;
}

export const ICE = {
  /** Slower than this, m/s, nobody slips */
  calm: 1,
  /** Seconds of braking or steering until the board shoots away, and for whoever knows ice */
  slips: 0.55,
  learned: 1.1,
  /** Hands off, it is worked off so many times as fast */
  over: 3,
  /** So much of an edge's hold is left */
  holds: 0.16,
  /** Hands off across the hill one keeps the speed one came with: it changes by so much, m/s² */
  keeps: 0.4,
} as const;

/** Metres of ice that still lie ahead at a place, or null where there is none */
export function iceLeft(sheets: readonly Sheet[], x: number, z: number): number | null {
  for (const { x: ax, z: az, yaw, long, wide } of sheets) {
    const [dx, dz] = [x - ax, z - az];
    if (Math.abs(dx) + Math.abs(dz) > long + wide) continue;
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    const along = dx * sin - dz * cos;
    if (along >= 0 && along <= long && Math.abs(dx * cos + dz * sin) <= wide) return long - along;
  }
  return null;
}

/** The next sheet on somebody's way: metres to it along the way they go, within `far` */
export function iceAhead(sheets: readonly Sheet[], x: number, z: number, course: number, far: number): { sheet: Sheet; far: number } | null {
  if (iceLeft(sheets, x, z) !== null) return null;
  const [dx, dz] = [Math.sin(course), -Math.cos(course)];
  for (const sheet of sheets) {
    if (Math.hypot(sheet.x - x, sheet.z - z) > far + sheet.long + sheet.wide) continue;
    for (let d = 0.5; d <= far; d += 0.5) {
      if (iceLeft([sheet], x + dx * d, z + dz * d) !== null) return { sheet, far: d };
    }
  }
  return null;
}
