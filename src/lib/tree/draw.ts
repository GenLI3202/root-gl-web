import type { Place, SkillTree } from "@/data/tree/types";
import type { TrainingText } from "@/data/training-sessions";
import { layFields, type Field } from "./fields";
import { curve, evenly, f, type Point } from "./geometry";
import { layLinks, type Link, type LinkStyle } from "./links";
import { placeTree, type Shape, type ShapeKind, type Solid, type TreeMap } from "./place";

/**
 * Draws a tree's picture while the site is built: the ground, the branches' fields and the lines.
 * The signs lie on it as links and buttons of the page (SkillTree.astro), at places given in
 * percent of the picture. What the ground looks like is up to the course: a `Look`.
 *
 * Two marks in the picture are the page's script's to use: an element with `data-done="a>b"` is
 * shown once both ends are ticked off, and one with `data-way="a>b"` is the line that lights up
 * when the way has just opened.
 */
export interface Scene {
  tree: SkillTree;
  map: TreeMap;
  links: Link[];
  fields: Field[];
  /** for the ids of gradients and the like: both pictures stand in one page */
  name: string;
}

export interface Word {
  id: string;
  text: TrainingText;
  at: Point;
}

export interface Look {
  shape(kind: ShapeKind): Shape;
  links: LinkStyle;
  /** what stands on the ground that lines go round */
  solids?(map: TreeMap): Solid[];
  /** places that belong to a branch besides its signs: where a field should reach further */
  beyond?(shape: Shape): { branch: string; at: Place }[];
  /** words written on the ground, besides the branches' names */
  words?(map: TreeMap): Word[];
  /**
   * the strokes of one line from the lowest up; the first strokes of all lines lie under the second
   * ones. `line` is the address of its path, for a `<use>`: it is written into the page once
   */
  strokes(link: Link, open: boolean, line: string): string[];
  /** what lies under the lines, and what stands over them */
  ground(scene: Scene): { defs: string; back: string; front: string };
}

export interface TreePicture {
  shape: Shape;
  svg: string;
  /** in percent of the picture, for the page */
  spots: Map<string, [left: string, top: string]>;
  labels: Map<string, [left: string, top: string]>;
  words: (Omit<Word, "at"> & { at: [left: string, top: string] })[];
  /** for the tests */
  scene: Scene;
}

export function drawTree(tree: SkillTree, course: readonly string[], look: Look, kind: ShapeKind): TreePicture {
  const shape = look.shape(kind);
  const map = placeTree(tree, shape);
  map.solids.push(...(look.solids?.(map) ?? []));
  const words = look.words?.(map) ?? [];
  const beyond = (look.beyond?.(shape) ?? []).map(({ branch, at }) => {
    const [x, y] = shape.at(at);
    return { branch, x, y };
  });
  const links = layLinks(tree, map, look.links);
  const scene: Scene = { tree, map, links, fields: layFields(tree, map, beyond), name: `${tree.course}-${kind}` };
  const { defs, back, front } = look.ground(scene);

  const name = (l: Link): string => `${scene.name}-way-${links.indexOf(l)}`;
  const lines = links.map((l) => `<path id="${name(l)}" d="${curve(evenly(l.pts, 18))}"/>`).join("");
  const layers = (open: boolean): string => {
    const all = links.filter((l) => course.includes(l.to) === open).map((l) => look.strokes(l, open, `#${name(l)}`));
    const most = Math.max(0, ...all.map((s) => s.length));
    return Array.from({ length: most }, (_, i) => all.map((s) => s[i] ?? "").join("")).join("");
  };
  const { W, H, bleed } = shape;
  const share = (x: number, y: number): [string, string] => [`${((x / W) * 100).toFixed(2)}%`, `${((y / H) * 100).toFixed(2)}%`];
  return {
    shape,
    svg: `<svg viewBox="${-bleed} 0 ${W + 2 * bleed} ${f(H)}" aria-hidden="true"><defs>${defs}${lines}</defs>${back}<g class="shut">${layers(false)}</g>${layers(true)}${front}</svg>`,
    spots: new Map([...map.spots.values()].map((s) => [s.id, share(s.x, s.y)])),
    labels: new Map(map.labels.map((s) => [s.id, share(s.x, s.y)])),
    words: words.map(({ id, text, at }) => ({ id, text, at: share(...at) })),
    scene,
  };
}
