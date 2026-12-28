/** The mountain as meshes: square pieces of the height grid, drawn coarser the further they are. */
import { BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from "three";
import type { RawShaderMaterial } from "three";
import { FIELD } from "../sim/map";
import type { Mountain } from "../sim/mountain";

const SIZE = 30;
const SIDE = SIZE + 1;
/** Metres between the points that are drawn, and how far each spacing reaches */
const STEPS = [1, 2, 5, 10] as const;
const REACH = [62, 130, 260] as const;
/** The rim of a piece hangs down this far, so that no gap shows where two spacings meet */
const SKIRT = 1.6;
/** Which of the spacings the last picture is drawn with */
const UNFOLDED = 2;

/** The triangles of a piece for one spacing: the grid, then the hanging rim */
function weave(step: number): BufferAttribute {
  const index: number[] = [];
  const at = (ix: number, iz: number): number => iz * SIDE + ix;
  for (let iz = 0; iz < SIZE; iz += step) {
    for (let ix = 0; ix < SIZE; ix += step) {
      const a = at(ix, iz);
      const b = at(ix + step, iz);
      const c = at(ix, iz + step);
      const d = at(ix + step, iz + step);
      index.push(a, b, c, b, d, c);
    }
  }
  const rim = SIDE * SIDE;
  const edges: ((i: number) => number)[] = [
    (i) => at(i, 0),
    (i) => at(i, SIZE),
    (i) => at(0, i),
    (i) => at(SIZE, i),
  ];
  edges.forEach((edge, k) => {
    for (let i = 0; i < SIZE; i += step) {
      const low = rim + k * SIDE;
      const [a, b, c, d] = [edge(i), edge(i + step), low + i, low + i + step];
      index.push(a, c, b, b, c, d);
    }
  });
  return new BufferAttribute(new Uint16Array(index), 1);
}

/** The points looked at round each one for a jump from one piste's ridges to the next one's */
const AROUND = [-2, -1, 0, 1, 2].flatMap((dx) =>
  [-2, -1, 0, 1, 2].flatMap((dz) => (dx || dz ? [[dx, dz] as const] : [])),
);

interface Piece {
  mesh: Mesh<BufferGeometry>;
  centre: Vector3;
  level: number;
}

/** Four pieces far away are drawn as one, with a point every ten metres */
const FAR = { side: 2, step: 10 } as const;

export class GroundMesh {
  readonly group = new Group();
  private readonly pieces: Piece[] = [];
  private readonly blocks: { mesh: Mesh<BufferGeometry>; centre: Vector3; of: Piece[] }[] = [];
  private whole = false;
  private readonly weaves = STEPS.map(weave);

  constructor(mountain: Mountain, material: RawShaderMaterial) {
    const across = Math.floor((mountain.nx - 1) / SIZE);
    const along = Math.floor((mountain.nz - 1) / SIZE);
    for (let kz = 0; kz < along; kz++) {
      for (let kx = 0; kx < across; kx++) this.cut(mountain, material, kx, kz);
    }
    const at = (kx: number, kz: number): Piece => this.pieces[kz * across + kx];
    for (let kz = 0; kz + FAR.side <= along; kz += FAR.side) {
      for (let kx = 0; kx + FAR.side <= across; kx += FAR.side) {
        this.join(mountain, material, kx, kz, [at(kx, kz), at(kx + 1, kz), at(kx, kz + 1), at(kx + 1, kz + 1)]);
      }
    }
  }

  /** Four pieces as one coarse one: its points are some of theirs, so the edges meet */
  private join(m: Mountain, material: RawShaderMaterial, kx: number, kz: number, of: Piece[]): void {
    const cells = (FAR.side * SIZE) / FAR.step;
    const side = cells + 1;
    const [position, normal, lie]: [number[], number[], number[]] = [[], [], []];
    const index: number[] = [];
    const add = (ix: number, iz: number, drop: number): number => {
      const [px, pz] = [Math.min(FAR.side - 1, Math.floor((ix * FAR.step) / SIZE)), Math.min(FAR.side - 1, Math.floor((iz * FAR.step) / SIZE))];
      const { geometry } = of[pz * FAR.side + px].mesh;
      const from = (iz * FAR.step - pz * SIZE) * SIDE + ix * FAR.step - px * SIZE;
      const [p, n, l] = ["position", "normal", "lie"].map((name) => geometry.getAttribute(name));
      position.push(p.getX(from), p.getY(from) - drop, p.getZ(from));
      normal.push(n.getX(from), n.getY(from), n.getZ(from));
      lie.push(l.getX(from), l.getY(from), l.getZ(from), l.getW(from));
      return position.length / 3 - 1;
    };
    for (let iz = 0; iz < side; iz++) for (let ix = 0; ix < side; ix++) add(ix, iz, 0);
    for (let iz = 0; iz < cells; iz++) {
      for (let ix = 0; ix < cells; ix++) {
        const a = iz * side + ix;
        index.push(a, a + 1, a + side, a + 1, a + side + 1, a + side);
      }
    }
    for (const [x, z, dx, dz] of [[0, 0, 1, 0], [0, cells, 1, 0], [0, 0, 0, 1], [cells, 0, 0, 1]]) {
      for (let i = 0; i < cells; i++) {
        const [ax, az, bx, bz] = [x + dx * i, z + dz * i, x + dx * (i + 1), z + dz * (i + 1)];
        const [a, b, c, d] = [az * side + ax, bz * side + bx, add(ax, az, SKIRT * 2), add(bx, bz, SKIRT * 2)];
        index.push(a, c, b, b, c, d);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
    geometry.setAttribute("lie", new BufferAttribute(new Float32Array(lie), 4));
    geometry.setIndex(index);
    geometry.computeBoundingSphere();
    const mesh = new Mesh(geometry, material);
    mesh.matrixAutoUpdate = false;
    mesh.visible = false;
    const half = (FAR.side * SIZE) / 2;
    const centre = new Vector3(FIELD.west + kx * SIZE + half, of[0].centre.y, FIELD.south - kz * SIZE - half);
    this.blocks.push({ mesh, centre, of });
    this.group.add(mesh);
  }

  private cut(m: Mountain, material: RawShaderMaterial, kx: number, kz: number): void {
    const count = SIDE * SIDE + 4 * SIDE;
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    const lie = new Float32Array(count * 4);
    let low = Infinity;
    let high = -Infinity;
    const ground = { y: 0, gx: 0, gz: 0 };
    const put = (to: number, ix: number, iz: number, drop: number): void => {
      const gx = kx * SIZE + ix;
      const gz = kz * SIZE + iz;
      const at = gz * m.nx + gx;
      const x = FIELD.west + gx * FIELD.cell;
      const z = FIELD.south - gz * FIELD.cell;
      m.ground(x, z, ground);
      const y = m.high[at];
      low = Math.min(low, y);
      high = Math.max(high, y);
      position.set([x, y - drop, z], to * 3);
      const l = Math.hypot(ground.gx, 1, ground.gz);
      normal.set([-ground.gx / l, 1 / l, -ground.gz / l], to * 3);
      // Two pistes meet where the distance from the middle jumps from one point to the next
      const t = m.across[at];
      let seam = 0;
      for (const [dx, dz] of AROUND) {
        const [bx, bz] = [gx + dx, gz + dz];
        if (bx < 0 || bz < 0 || bx >= m.nx || bz >= m.nz) continue;
        const step = Math.hypot(dx, dz);
        if (Math.abs(m.across[bz * m.nx + bx] - t) > step * 1.35) seam = 1;
      }
      const pressed = 1 - Math.min(1, m.fresh[at] * 2);
      const on = pressed * (1 - Math.min(1, Math.max(0, (m.beyond[at] + 1.2) / 1.4)));
      // Less than nothing of the groomer: so deep is the untouched snow
      const deep = m.fresh[at] * (1 - Math.min(1, Math.max(0, m.beyond[at] / 3)));
      lie.set([t, on - deep, m.icy[at] * on, seam], to * 4);
    };
    for (let iz = 0; iz < SIDE; iz++) {
      for (let ix = 0; ix < SIDE; ix++) put(iz * SIDE + ix, ix, iz, 0);
    }
    const rim = SIDE * SIDE;
    for (let i = 0; i < SIDE; i++) {
      put(rim + i, i, 0, SKIRT);
      put(rim + SIDE + i, i, SIZE, SKIRT);
      put(rim + 2 * SIDE + i, 0, i, SKIRT);
      put(rim + 3 * SIDE + i, SIZE, i, SKIRT);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setAttribute("normal", new BufferAttribute(normal, 3));
    geometry.setAttribute("lie", new BufferAttribute(lie, 4));
    geometry.setIndex(this.weaves[2]);
    const centre = new Vector3(
      FIELD.west + (kx + 0.5) * SIZE,
      (low + high) / 2,
      FIELD.south - (kz + 0.5) * SIZE,
    );
    geometry.boundingSphere = new Sphere(centre, Math.hypot(SIZE * 0.71, (high - low) / 2 + SKIRT));
    const mesh = new Mesh(geometry, material);
    mesh.matrixAutoUpdate = false;
    this.pieces.push({ mesh, centre, level: 2 });
    this.group.add(mesh);
  }

  /** One spacing for all pieces, and none left out: for the picture they are moved elsewhere */
  spread(on: boolean): void {
    this.whole = on;
    if (on) for (const block of this.blocks) this.show(block, false);
    for (const piece of this.pieces) {
      piece.mesh.frustumCulled = !on;
      if (!on || piece.level === UNFOLDED) continue;
      piece.level = UNFOLDED;
      piece.mesh.geometry.setIndex(this.weaves[UNFOLDED]);
    }
  }

  private show({ mesh, of }: { mesh: Mesh; of: readonly Piece[] }, joined: boolean): void {
    if (mesh.visible === joined) return;
    mesh.visible = joined;
    for (const piece of of) piece.mesh.visible = !joined;
  }

  /** Chooses each piece's spacing for an eye at this place */
  look(eye: Vector3): void {
    if (!this.whole) {
      for (const block of this.blocks) this.show(block, block.centre.distanceTo(eye) - SIZE * 1.5 > REACH[2]);
    }
    for (const piece of this.pieces) {
      const far = Math.max(0, piece.centre.distanceTo(eye) - SIZE * 0.7);
      let level = REACH.findIndex((reach) => far < reach);
      if (level < 0) level = STEPS.length - 1;
      if (level === piece.level) continue;
      piece.level = level;
      piece.mesh.geometry.setIndex(this.weaves[level]);
    }
  }
}
