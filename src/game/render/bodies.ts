import {
  type BufferGeometry,
  Group,
  Mesh,
  RingGeometry,
  type ShaderMaterial,
  SphereGeometry,
} from "three";
import { LAYER_CASTER } from "./light";
import { FLAT_ID, type IdAllocator, toonMaterial } from "./materials";
import { INK, PLANET_INK } from "./palette";
import { type BodyRole, planetMaterial, ringMaterial, setMaterialRole } from "./planet-material";
import { type MoonPaint, PLANET_PAINT, type PlanetPaint } from "./planet-paint";
import { THIN_RING_VERTEX } from "./shaders/planet";
import { RING_INNER, RING_OUTER } from "../sim/ringcourt";

export { PLANET_PAINT, type PlanetPaint } from "./planet-paint";
export type { BodyRole } from "./planet-material";

/** Deterministic pseudo-random numbers for geometry that must look the same on every load. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sides of a planet round its waist and from pole to pole: round even when it fills the frame. */
const SIDES = { around: 128, down: 80 };
const RING_SIDES = 160;
const MOON_SIDES = { around: 24, down: 16 };
/** Half the breadth of a thin ring, in radii of its planet. */
const THIN_RING = 0.01;
/** Radians a second the clouds move over the ground. */
const CLOUD_PACE = 0.035;

interface Moon {
  mesh: Mesh;
  paint: MoonPaint;
}

/** A planet, in the sky or in play: a unit sphere and what goes round it, scaled by the caller. */
export class Planet {
  readonly group = new Group();
  private readonly body: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly rings: Mesh<BufferGeometry, ShaderMaterial> | null = null;
  private readonly moons: Moon[] = [];
  /** What only stands in the sky: moons and a thin ring. */
  private readonly company = new Group();
  private role: BodyRole | null = null;

  constructor(ids: IdAllocator, paint: PlanetPaint, role: BodyRole = "planet") {
    this.body = new Mesh(
      new SphereGeometry(1, SIDES.around, SIDES.down),
      planetMaterial(paint, ids.take()),
    );
    this.group.add(this.body, this.company);
    if (paint.rings) {
      const disk = new RingGeometry(RING_INNER, RING_OUTER, RING_SIDES, 1);
      this.rings = new Mesh(disk, ringMaterial(ids.take()));
      this.rings.rotation.x = Math.PI / 2;
      this.group.add(this.rings);
    }
    if (paint.thinRing !== undefined) this.company.add(thinRing(paint.thinRing));
    for (const moon of paint.moons ?? []) this.addMoon(ids, moon);
    this.setRole(role);
    this.turn(0);
  }

  /** Makes it one of the sky, or the ball in play: lit by the key, and throwing a shadow. */
  setRole(role: BodyRole): void {
    if (role === this.role) return;
    this.role = role;
    setMaterialRole(this.body.material, role);
    if (this.rings) setMaterialRole(this.rings.material, role);
    if (role === "ball") this.body.layers.enable(LAYER_CASTER);
    else this.body.layers.disable(LAYER_CASTER);
    this.company.visible = role === "planet";
  }

  /** Moves clouds and moons to time `t`, whatever the spin of the ground under them. */
  turn(t: number): void {
    this.body.material.uniforms.uTurn.value = t * CLOUD_PACE;
    this.company.rotation.y = -this.group.rotation.y;
    for (const { mesh, paint } of this.moons) {
      const at = paint.start + t * paint.pace;
      mesh.position.set(Math.cos(at) * paint.away, 0, -Math.sin(at) * paint.away);
    }
  }

  dispose(): void {
    this.group.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      part.geometry.dispose();
      (part.material as ShaderMaterial).dispose();
    });
    this.group.removeFromParent();
  }

  private addMoon(ids: IdAllocator, paint: MoonPaint): void {
    const material = planetMaterial(moonGround(paint), ids.take());
    setMaterialRole(material, "planet");
    const mesh = new Mesh(new SphereGeometry(1, MOON_SIDES.around, MOON_SIDES.down), material);
    mesh.scale.setScalar(paint.radius);
    this.company.add(mesh);
    this.moons.push({ mesh, paint });
  }
}

/** The ground of a moon: the craters of Mercury, in inks between the two of the moon. */
export function moonGround({ color, shade }: MoonPaint): PlanetPaint {
  const { mercury } = PLANET_PAINT;
  const tones = [
    mixedInk(shade, INK.black, 0.45), mixedInk(shade, INK.black, 0.2), shade,
    mixedInk(shade, color, 0.5), color, mixedInk(color, INK.white, 0.5),
  ] as const;
  const light = tones[5];
  return { ...mercury, inks: { tones, mark: light, core: light, cap: light, air: light } };
}

/** An ink `share` of the way from `a` to `b`, all of them 0xrrggbb. */
function mixedInk(a: number, b: number, share: number): number {
  const at = (ink: number, shift: number): number => (ink >> shift) & 255;
  const mix = (shift: number): number =>
    Math.round(at(a, shift) + (at(b, shift) - at(a, shift)) * share) << shift;
  return mix(16) | mix(8) | mix(0);
}

function thinRing(away: number): Mesh {
  const material = toonMaterial({
    color: PLANET_INK.uranusRing, id: FLAT_ID, lit: false, doubleSided: true,
  });
  material.vertexShader = THIN_RING_VERTEX;
  material.uniforms.uMiddle = { value: away };
  material.uniforms.uHalf = { value: THIN_RING };
  const ring = new Mesh(
    new RingGeometry(away - THIN_RING, away + THIN_RING, RING_SIDES, 1),
    material,
  );
  ring.rotation.x = Math.PI / 2;
  return ring;
}
