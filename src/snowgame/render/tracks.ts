/** The board's marks as one band lying in the snow, two points across at every mark. */
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh } from "three";
import type { RawShaderMaterial } from "three";
import type { Mountain } from "../sim/mountain";
import { MARK, MARKS } from "../sim/prints";
import type { Prints } from "../sim/prints";

export class TrackMesh {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  private readonly position = new BufferAttribute(new Float32Array(MARKS * 6), 3);
  private readonly normal = new BufferAttribute(new Float32Array(MARKS * 6), 3);
  private readonly lie = new BufferAttribute(new Float32Array(MARKS * 8), 4);
  private readonly groove = new BufferAttribute(new Float32Array(MARKS * 8), 4);
  private readonly index = new BufferAttribute(new Uint16Array(MARKS * 6), 1);
  private written = 0;
  private corners = 0;
  /** Marks that are not joined to the one before */
  private readonly begins = new Uint8Array(MARKS);

  constructor(
    private readonly mountain: Mountain,
    material: RawShaderMaterial,
  ) {
    const geometry = new BufferGeometry();
    for (const [name, attribute] of [
      ["position", this.position],
      ["normal", this.normal],
      ["lie", this.lie],
      ["groove", this.groove],
    ] as const) {
      attribute.setUsage(DynamicDrawUsage);
      geometry.setAttribute(name, attribute);
    }
    this.index.setUsage(DynamicDrawUsage);
    geometry.setIndex(this.index);
    geometry.setDrawRange(0, 0);
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 2;
  }

  /** Marks were wiped away: what lies beyond the end of the list was never drawn */
  private unwrite(from: number): void {
    while (this.written > from) {
      this.written -= 1;
      if (!this.begins[this.written]) this.corners -= 6;
    }
  }

  /** Brings the band up to date with the list */
  update(prints: Prints): void {
    this.unwrite(prints.fresh);
    prints.fresh = Infinity;
    if (prints.count === this.written) {
      this.mesh.geometry.setDrawRange(0, this.corners);
      return;
    }
    const from = this.written;
    const cornersFrom = this.corners;
    const ground = { y: 0, gx: 0, gz: 0 };
    for (let i = from; i < prints.count; i++) {
      const at = i * MARK;
      const d = prints.data;
      const [x, z, rx, rz, half, scrape, flat, metres, run] = d.subarray(at, at + MARK);
      const begins = metres < 0;
      for (const k of [0, 1] as const) {
        const s = k ? 1 : -1;
        const v = i * 2 + k;
        // The height where this side of the band will lie; the shader moves it out there
        this.mountain.ground(x + rx * s * half, z + rz * s * half, ground);
        const l = Math.hypot(ground.gx, 1, ground.gz);
        this.position.setXYZ(v, x, ground.y + 0.012, z);
        this.normal.setXYZ(v, -ground.gx / l, 1 / l, -ground.gz / l);
        this.lie.setXYZW(v, scrape, flat, begins ? -1 - metres : metres, run);
        this.groove.setXYZW(v, rx, rz, s, half);
      }
      this.begins[i] = begins || i === 0 ? 1 : 0;
      if (!begins && i > 0) {
        const a = (i - 1) * 2;
        const array = this.index.array;
        array.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], this.corners);
        this.corners += 6;
      }
    }
    for (const [attribute, size] of [
      [this.position, 3],
      [this.normal, 3],
      [this.lie, 4],
      [this.groove, 4],
    ] as const) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(from * 2 * size, (prints.count - from) * 2 * size);
      attribute.needsUpdate = true;
    }
    this.index.clearUpdateRanges();
    this.index.addUpdateRange(cornersFrom, this.corners - cornersFrom);
    this.index.needsUpdate = true;
    this.written = prints.count;
    this.mesh.geometry.setDrawRange(0, this.corners);
  }
}
