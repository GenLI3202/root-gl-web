/** Two small things to find, turned on a lathe: a mug of cocoa and a helmet. Metres, y up. */
import { BufferAttribute, BufferGeometry, Vector3 } from "three";
import { GADGET, channels } from "./tones";

class Turned {
  readonly position: number[] = [];
  readonly color: number[] = [];
  readonly index: number[] = [];

  /** Points (radius, height) turned round the y axis; `from`, `to`: only a part of the round */
  lathe(profile: readonly (readonly [number, number])[], paint: string, from = 0, to = Math.PI * 2): this {
    const cuts = 24;
    const first = this.position.length / 3;
    const [r, g, b] = channels(paint);
    for (const [radius, y] of profile) {
      for (let i = 0; i <= cuts; i++) {
        const a = from + ((to - from) * i) / cuts;
        this.position.push(Math.sin(a) * radius, y, Math.cos(a) * radius);
        this.color.push(r, g, b, 1);
      }
    }
    for (let k = 0; k + 1 < profile.length; k++) {
      for (let i = 0; i < cuts; i++) {
        const a = first + k * (cuts + 1) + i;
        this.index.push(a, a + 1, a + cuts + 1, a + 1, a + cuts + 2, a + cuts + 1);
      }
    }
    return this;
  }

  /** A bent rod: the middle of its bend, how wide it bends, how thick it is */
  handle(at: Vector3, bend: number, thick: number, paint: string): this {
    const [round, cuts] = [12, 8];
    const first = this.position.length / 3;
    const [r, g, b] = channels(paint);
    for (let i = 0; i <= round; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / round;
      for (let k = 0; k < cuts; k++) {
        const c = (k / cuts) * Math.PI * 2;
        const out = bend + thick * Math.cos(c);
        this.position.push(at.x + Math.cos(a) * out, at.y + Math.sin(a) * out, at.z + thick * Math.sin(c));
        this.color.push(r, g, b, 1);
      }
    }
    for (let i = 0; i < round; i++) {
      for (let k = 0; k < cuts; k++) {
        const [a, c] = [first + i * cuts + k, first + i * cuts + ((k + 1) % cuts)];
        this.index.push(a, c, a + cuts, c, c + cuts, a + cuts);
      }
    }
    return this;
  }

  done(): BufferGeometry {
    const geometry = new BufferGeometry();
    const count = this.position.length / 3;
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.position), 3));
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(this.color), 4));
    // What the models of the pack say about each point: nothing special here
    geometry.setAttribute("_fx", new BufferAttribute(new Float32Array(count * 4), 4));
    geometry.setIndex(this.index);
    geometry.computeVertexNormals();
    return geometry;
  }
}

export function mug(): BufferGeometry {
  const { mug: clay, cocoa, cream, band } = GADGET;
  const shape = new Turned()
    .lathe([[0, -0.4], [0.3, -0.4], [0.34, -0.34], [0.36, 0.38], [0.33, 0.4], [0.31, 0.36], [0.31, 0.26]], clay)
    .lathe([[0.351, -0.06], [0.362, -0.05], [0.364, 0.12], [0.354, 0.13]], band)
    .lathe([[0.315, 0.27], [0, 0.29]], cocoa)
    .handle(new Vector3(0.33, 0.02, 0), 0.21, 0.045, clay);
  // Cream in three soft heaps
  for (const [x, z, r] of [[0.08, 0.06, 0.13], [-0.1, 0.05, 0.11], [0.02, -0.12, 0.1]] as const) {
    const heap = new Turned().lathe([[r, 0.27], [r * 0.95, 0.33], [r * 0.6, 0.39], [0, 0.41]], cream).done();
    heap.translate(x, 0, z);
    merge(shape, heap);
  }
  return shape.done();
}

export function helmet(): BufferGeometry {
  const { shell, glass, strap } = GADGET;
  const dome: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2) * 1.12;
    dome.push([0.46 * Math.sin(a), 0.44 * Math.cos(a) + 0.02]);
  }
  return new Turned()
    .lathe(dome, shell)
    .lathe([[0.462, -0.07], [0.5, -0.09], [0.48, -0.14], [0.44, -0.13]], strap)
    .lathe([[0.47, 0.16], [0.51, 0.12], [0.515, -0.06], [0.47, -0.1]], glass, -1.1, 1.1)
    .done();
}

/** Adds another shape's triangles */
function merge(to: Turned, from: BufferGeometry): void {
  const first = to.position.length / 3;
  to.position.push(...from.getAttribute("position").array);
  to.color.push(...from.getAttribute("color").array);
  for (const i of from.getIndex()?.array ?? []) to.index.push(first + i);
}
