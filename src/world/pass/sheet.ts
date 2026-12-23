/**
 * Building meshes out of sheets of corners: a grid of points, rows by columns, each with its
 * colour and kind. Shared by the mountain's ground, the road, the snow walls and the tunnel.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { Paint } from "../kit";
import type { MatId, SurfaceId, Vec3 } from "../kit";
import type { RGB } from "../palette";

export interface Corner {
  at: Vec3;
  color: RGB;
  mat: MatId;
  surface: SurfaceId;
  open?: number;
  ridge?: number;
  glow?: number;
}

/** Rows of corners as one smooth sheet; `skip` leaves out the square after a row and a column */
export function sheetOf(
  rows: readonly (readonly Corner[])[],
  { flip = false, skip }: { flip?: boolean; skip?: (row: number, column: number) => boolean } = {}
): BufferGeometry {
  const wide = rows[0].length;
  const count = rows.length * wide;
  const position = new Float32Array(count * 3);
  const paint = new Paint(count);
  rows.forEach((row, j) => {
    row.forEach((corner, i) => {
      const n = j * wide + i;
      position.set(corner.at, n * 3);
      paint.set(n, corner.color, corner.mat, corner);
    });
  });
  const index: number[] = [];
  for (let j = 0; j < rows.length - 1; j += 1) {
    for (let i = 0; i < wide - 1; i += 1) {
      if (skip?.(j, i)) continue;
      const a = j * wide + i;
      const [b, c, d] = [a + 1, a + wide, a + wide + 1];
      if (flip) index.push(a, b, c, b, d, c);
      else index.push(a, c, b, b, c, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  paint.apply(geometry);
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Several geometries with the site's attributes as one */
export function together(parts: readonly BufferGeometry[]): BufferGeometry {
  const count = parts.reduce((sum, part) => sum + part.getAttribute("position").count, 0);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const paint = new Paint(count);
  const index: number[] = [];
  let from = 0;
  for (const part of parts) {
    const place = part.getAttribute("position");
    const [n, c, f] = ["normal", "color", "_fx"].map((name) => part.getAttribute(name));
    position.set(place.array as Float32Array, from * 3);
    normal.set(n.array as Float32Array, from * 3);
    paint.color.set(c.array as Uint8Array, from * 4);
    paint.fx.set(f.array as Uint8Array, from * 4);
    const own = part.getIndex();
    for (let i = 0; i < (own ? own.count : place.count); i += 1) {
      index.push(from + (own ? own.getX(i) : i));
    }
    from += place.count;
    part.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}
