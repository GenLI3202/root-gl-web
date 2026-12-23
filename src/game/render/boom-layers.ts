import { Mesh, PlaneGeometry, type ShaderMaterial, Vector3 } from "three";
import { seeded } from "./bodies";
import { flatLayerMaterial } from "./materials";
import { INK, rgb } from "./palette";
import { CLOUD_BODY, FLASH_BODY, MAX_LOBES } from "./shaders/boom";

const QUAD = new PlaneGeometry(1, 1);
/** Weight of the ink round clouds and splinters, and pitch of their dots, in picture heights. */
const LINE = 0.0062;
const PITCH = 0.0135;

/** A puff of a cloud: its middle and radius in halves of the cloud, and when it swells up. */
export interface Lobe {
  x: number;
  y: number;
  r: number;
  delay: number;
}

/** A bank of cloud: puffs in a heap, broad at the foot. */
export function heap(seed: number, count = 12): Lobe[] {
  const random = seeded(seed);
  const lobes: Lobe[] = [];
  for (let i = 0; i < count; i++) {
    const angle = ((i + random() * 0.6) / count) * Math.PI * 2;
    const x = Math.cos(angle) * (0.52 + random() * 0.14);
    const y = Math.sin(angle) * (0.42 + random() * 0.12);
    lobes.push({ x, y, r: 0.2 + random() * 0.12, delay: 0.15 + random() * 0.4 });
  }
  lobes.push({ x: -0.22, y: -0.05, r: 0.42, delay: 0.05 }, { x: 0.24, y: 0.02, r: 0.45, delay: 0 });
  return fromRimToHeart(lobes);
}

/** A ring of cloud thrown out by a dunk, heaviest on the lower right. */
export function wreath(seed: number, count = 13): Lobe[] {
  const random = seeded(seed);
  const lobes: Lobe[] = [];
  for (let i = 0; i < count; i++) {
    const angle = ((i + random() * 0.5) / count) * Math.PI * 2;
    // 0 on the upper left, 1 on the lower right
    const heavy = 0.5 + 0.5 * Math.cos(angle + Math.PI * 0.2);
    const reach = 0.56 + 0.12 * random();
    lobes.push({
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach * 0.86,
      r: 0.15 + 0.13 * heavy + random() * 0.05,
      delay: 0.1 + random() * 0.45,
    });
  }
  for (const [x, y, r] of [[-0.24, 0.1, 0.36], [0.24, 0.14, 0.38], [0.16, -0.24, 0.4], [-0.2, -0.2, 0.32]]) {
    lobes.push({ x, y, r, delay: 0 });
  }
  return fromRimToHeart(lobes);
}

function fromRimToHeart(lobes: Lobe[]): Lobe[] {
  return [...lobes]
    .sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y))
    .slice(0, MAX_LOBES);
}

/** A flat layer of the print of a dunk; `heights` is its size in heights of the picture. */
abstract class BoomLayer {
  readonly mesh: Mesh;
  protected readonly uniforms: ShaderMaterial["uniforms"];

  constructor(body: string, uniforms: ShaderMaterial["uniforms"]) {
    const material = flatLayerMaterial(body, uniforms);
    this.uniforms = material.uniforms;
    this.mesh = new Mesh(QUAD, material);
    this.mesh.visible = false;
  }

  setPaint(fill: number, ink: number): void {
    repaint(this.uniforms, fill, ink);
  }

  dispose(): void {
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}

/** Repaints a layer of the print. */
function repaint(uniforms: ShaderMaterial["uniforms"], fill: number, ink: number): void {
  (uniforms.uFill.value as Vector3).copy(rgb(fill));
  (uniforms.uInk.value as Vector3).copy(rgb(ink));
}

/** A cartoon cloud: puffs that swell up one after another. */
export class Cloud extends BoomLayer {
  constructor(private readonly lobes: readonly Lobe[], seed: number, fill: number = INK.cream) {
    super(CLOUD_BODY, {
      uLobes: { value: Array.from({ length: MAX_LOBES }, () => new Vector3()) },
      uFill: { value: rgb(fill) },
      uInk: { value: rgb(INK.black) },
      uLine: { value: 0.03 },
      uPitch: { value: 0.05 },
      uSeed: { value: seed },
    });
  }

  setSize(heights: number): void {
    this.uniforms.uLine.value = (2 * LINE) / heights;
    this.uniforms.uPitch.value = (2 * PITCH) / heights;
  }

  /** 0 hides the cloud, 1 shows it fully grown. */
  setGrowth(growth: number): void {
    const shown = this.uniforms.uLobes.value as Vector3[];
    this.lobes.forEach((lobe, i) => {
      const t = Math.min(1, Math.max(0, (growth - lobe.delay * 0.6) / 0.4));
      const pop = t <= 0 ? 0 : 1 + 0.25 * Math.sin(t * Math.PI) * (1 - t);
      const out = Math.min(1, t * 1.4);
      shown[i].set(lobe.x * out, lobe.y * out, lobe.r * t * pop);
    });
    this.mesh.visible = growth > 0.01;
  }
}

/** How a burst of splinters is laid out, in heights of the picture. */
export interface FlashShape {
  count: number;
  /** Where the splinters start, how far they run and how broad they get. */
  inner: number;
  reach: number;
  width: number;
}

/** White splinters of light flying off the hoop. */
export class Flash extends BoomLayer {
  constructor(seed: number) {
    super(FLASH_BODY, {
      uFill: { value: rgb(INK.white) },
      uInk: { value: rgb(INK.black) },
      uSize: { value: 1 },
      uInner: { value: 0.2 },
      uReach: { value: 0.5 },
      uWidth: { value: 0.03 },
      uCount: { value: 14 },
      uGrow: { value: 1 },
      uSeed: { value: seed },
      uLine: { value: LINE * 0.62 },
    });
  }

  setSize(heights: number): void {
    this.uniforms.uSize.value = heights;
  }

  setShape(shape: FlashShape): void {
    this.uniforms.uCount.value = shape.count;
    this.uniforms.uInner.value = shape.inner;
    this.uniforms.uReach.value = shape.reach;
    this.uniforms.uWidth.value = shape.width;
  }

  setGrowth(growth: number): void {
    this.uniforms.uGrow.value = Math.max(0.001, growth);
    this.mesh.visible = growth > 0.01;
  }
}
