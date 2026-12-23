/**
 * An orbit as a plucked string, for the close picture of a pluck: a few bright strands running
 * through the planet into the hand. When the planet comes loose the string breaks there; one
 * half slides back out of the picture, the other whips away in waves. Laid out flat in the space
 * of the camera it is shown to.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, type ShaderMaterial, Vector3 } from "three";
import { FLAT_ID, toonMaterial } from "./materials";
import { INK } from "./palette";

/** Points along the string, and its strands: how far off the middle, how broad, which ink. */
const POINTS = 180;
const STRANDS: readonly { off: number; breadth: number; ink: number }[] = [
  { off: -1, breadth: 0.7, ink: INK.orange },
  { off: -0.45, breadth: 1, ink: INK.yellow },
  { off: 0.1, breadth: 1.25, ink: INK.yellowPale },
  { off: 0.55, breadth: 0.9, ink: INK.yellow },
  { off: 1.05, breadth: 0.6, ink: INK.orange },
];
/** Distance between strands and breadth of one, as shares of the distance from the eye. */
const SPREAD = 0.017;
const BREADTH = 0.0042;

/** Where the middle of the string runs: at 0 its far end, at `hand` the hand, at 1 its other end. */
export interface StringPath {
  at: (s: number, out: Vector3) => Vector3;
  hand: number;
}

/** How far the string is off its path at `s`, `since` seconds after it broke (below 0: whole). */
export function stringWave(s: number, hand: number, since: number): number {
  if (since < 0) return 0.012 * Math.sin(s * 34) * Math.sin(Math.PI * s);
  const from = s - hand;
  if (from < 0) return 0.05 * Math.sin(from * 50 - since * 40) * Math.exp(-since * 5);
  // The loose half: a wave that grows toward its end and runs out of it
  const reach = Math.min(1, from / 0.16);
  return 0.2 * reach * Math.sin(from * 44 - since * 20) * Math.exp(-since * 0.8);
}

/** The stretch of the string still in the picture: the far half slides back once it broke. */
export function stringEnds(hand: number, since: number): { from: number; to: number; loose: number } {
  if (since < 0) return { from: 0, to: 1, loose: hand };
  return { from: 0, to: 1, loose: Math.max(0, hand - since * 1.6) };
}

export class OrbitString {
  readonly group = new Group();
  private readonly strands: { mesh: Mesh; positions: BufferAttribute }[] = [];
  private readonly middle = Array.from({ length: POINTS }, () => new Vector3());
  private readonly next = new Vector3();

  constructor() {
    const index: number[] = [];
    for (let i = 0; i < POINTS - 1; i++) {
      index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    for (const { ink } of STRANDS) {
      const positions = new BufferAttribute(new Float32Array(POINTS * 2 * 3), 3);
      const geometry = new BufferGeometry().setAttribute("position", positions).setIndex(index);
      geometry.setAttribute("normal", new BufferAttribute(new Float32Array(POINTS * 2 * 3), 3));
      const material = toonMaterial({ color: ink, id: FLAT_ID, lit: false, doubleSided: true });
      const mesh = new Mesh(geometry, material);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.strands.push({ mesh, positions });
    }
  }

  /** Draws the string along `path`, `since` seconds after it broke; below 0 it is whole. */
  draw(path: StringPath, since: number): void {
    const { loose } = stringEnds(path.hand, since);
    for (let k = 0; k < STRANDS.length; k++) {
      this.swing(path, since, k);
      const { positions } = this.strands[k];
      for (let i = 0; i < POINTS; i++) {
        const s = i / (POINTS - 1);
        const at = this.middle[i];
        // Across the strand as it swings, so a steep wave stays as broad as a flat one
        this.next.copy(this.middle[Math.min(POINTS - 1, i + 1)]).sub(this.middle[Math.max(0, i - 1)]);
        const l = Math.hypot(this.next.x, this.next.y) || 1;
        const gone = since >= 0 && s > loose && s < path.hand;
        const half = gone ? 0 : STRANDS[k].breadth * BREADTH * Math.abs(at.z);
        const nx = (-this.next.y / l) * half;
        const ny = (this.next.x / l) * half;
        positions.setXYZ(i * 2, at.x - nx, at.y - ny, at.z);
        positions.setXYZ(i * 2 + 1, at.x + nx, at.y + ny, at.z);
      }
      positions.needsUpdate = true;
    }
  }

  /** Where strand `k` runs down its middle this instant, written to `middle`. */
  private swing(path: StringPath, since: number, k: number): void {
    for (let i = 0; i < POINTS; i++) {
      const s = i / (POINTS - 1);
      const at = path.at(s, this.middle[i]);
      path.at(Math.min(1, s + 0.01), this.next).sub(at);
      if (this.next.lengthSq() < 1e-10) this.next.set(1, 0, 0);
      const l = Math.hypot(this.next.x, this.next.y) || 1;
      const phase = since < 0 ? 0 : k * 0.006;
      const wave = stringWave(s + phase, path.hand, since);
      const lift = (wave + STRANDS[k].off * SPREAD) * Math.abs(at.z);
      at.x += (-this.next.y / l) * lift;
      at.y += (this.next.x / l) * lift;
    }
  }

  dispose(): void {
    for (const { mesh } of this.strands) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
    this.group.removeFromParent();
  }
}
