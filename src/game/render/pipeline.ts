import {
  type Camera,
  CustomBlending,
  HalfFloatType,
  Matrix3,
  Mesh,
  NearestFilter,
  type Object3D,
  OneMinusSrcAlphaFactor,
  type OrthographicCamera,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  SrcAlphaFactor,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import type { Look } from "./look";
import { FigureLight, LAYER_CASTER, LIGHT, type StagedKey } from "./light";
import { HATCH_GAP } from "./materials";
import { INK, rgb } from "./palette";
import { COMPOSITE_FRAGMENT, FULLSCREEN_VERTEX } from "./shaders/composite";
import { PANEL_FRAGMENT, PANEL_VERTEX } from "./shaders/panel";
import { PlanetMaps } from "./planet-maps";
import { PLANET_PRINT } from "./planet-material";
import { SkyMap } from "./sky-map";

/** Scene layer of everything printed normally. */
export const LAYER_MAIN = 0;
/** Scene layer of afterimages, drawn as coloured outlines only. */
export const LAYER_GHOST = 1;

/**
 * Draw order of a way into another universe, a door or a wall of the tunnel open for a figure
 * passing through it: after the world, so it covers what is behind it, and writing no depth.
 */
export const ORDER_DOORWAY = 1;
/** Draw order of the player's figure: after the doorways, so a limb through one shows in it. */
export const ORDER_FIGURE = 2;

/** Distance at which the pen has its plain breadth: nearer things are drawn with a broader one. */
const PEN_REACH = 6.5;
/** Breadth of the gutter beside an inset picture and of the ink along it, in CSS pixels. */
const GUTTER = 9;
const INK_EDGE = 2;
/** CSS pixels between two lines of the hatching. */
const HATCH_PITCH = 4.6;
/** Width of the map of the night sky, and on a small screen. */
const SKY_WIDTH = 2048;
const SKY_WIDTH_SMALL = 1024;

export type ImpactFrame = 0 | 1 | 2 | 3;

/** Values that change every frame without belonging to a look. */
export interface FrameParams {
  /** Reseeds line wobble and speed lines; change it on the animation beat. */
  seed: number;
  /** 0 prints normally; 1..3 replace the picture by a two-tone impact frame. */
  impact: ImpactFrame;
  /** Where speed lines converge, in 0..1 screen coordinates, origin bottom left. */
  focus: Vector2;
  /** Distance at which the pen has its plain breadth, for a picture taken from close by. */
  penReach?: number;
  /** The key light of a staged picture; the sun has it otherwise. */
  key?: StagedKey | null;
  /** Direction the colour plates drift apart in, in radians. */
  misregAngle: number;
  /** Seconds on the wall clock: what runs smoothly whatever the animation beat (the streaks under water). */
  clock?: number;
}

/** A captured panel placed on screen: centre and size in CSS pixels, origin bottom left. */
export interface PanelPlacement {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  margin: number;
  tear: number;
  alpha: number;
}

/** A second picture on the right of the canvas. */
export interface InsetCut {
  /** Its breadth in CSS pixels, and how much of it (0..1) has come in from the right. */
  width: number;
  shown: number;
  /** How far its left edge leans over its height, as a share of its breadth; right if positive. */
  lean: number;
}

export interface PipelineOptions {
  /** Device pixels per CSS pixel to render at. */
  pixelRatio: number;
}

/**
 * Renders a scene into a G-buffer and prints it with the comic pass. Owns the WebGL renderer
 * and every render target; `dispose` releases all of it.
 */
export class ComicPipeline {
  readonly renderer: WebGLRenderer;
  /** What the key light follows: the player's figure. */
  subject: Object3D | null = null;
  /** Where the light comes from: the sun, wherever a picture has it. */
  sun: Object3D | null = null;
  /** Draws what the picture needs before it is begun: nothing may break into it halfway. */
  prelude: ((renderer: WebGLRenderer, camera: Camera, size: Vector2) => void) | null = null;
  private readonly light = new FigureLight();
  private readonly sky: SkyMap;
  private readonly planets: PlanetMaps;
  private readonly gbuffer: WebGLRenderTarget;
  private readonly ghost: WebGLRenderTarget;
  private readonly panel: WebGLRenderTarget;
  private readonly composite: ShaderMaterial;
  private readonly panelMaterial: ShaderMaterial;
  private readonly quad: FullScreenQuad;
  private readonly panelQuad: FullScreenQuad;
  /** The buffers of a picture let into the page; made when there first is one. */
  private inset: WebGLRenderTarget | null = null;
  private readonly size = new Vector2(1, 1);
  private pixelRatio: number;

  constructor(canvas: HTMLCanvasElement, options: PipelineOptions) {
    this.pixelRatio = options.pixelRatio;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0x000000, 0);

    this.gbuffer = this.makeBuffer();
    this.sky = new SkyMap(this.renderer, innerWidth < 820 ? SKY_WIDTH_SMALL : SKY_WIDTH);
    this.planets = new PlanetMaps(innerWidth < 820 ? 0.5 : 1);
    // A phone takes the graphics memory back while the page is out of sight. three.js loads its
    // own things again by itself; what was painted on the card has to be painted once more
    canvas.addEventListener("webglcontextrestored", this.repaint);
    this.ghost = new WebGLRenderTarget(1, 1, {
      depthBuffer: true,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
    });
    this.panel = new WebGLRenderTarget(1, 1, { depthBuffer: false });

    this.composite = new ShaderMaterial({
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader: COMPOSITE_FRAGMENT,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tColor: { value: this.gbuffer.textures[0] },
        tAux: { value: this.gbuffer.textures[1] },
        tInfo: { value: this.gbuffer.textures[2] },
        tGhost: { value: this.ghost.texture },
        tSky: { value: this.sky.texture },
        uRes: { value: new Vector2(1, 1) },
        uPx: { value: 1 },
        uSeed: { value: 0 },
        uClock: { value: 0 },
        uStreaks: { value: 0 },
        uWater: { value: rgb(INK.fall) },
        uFlatten: { value: 0 },
        uHatching: { value: 1 },
        uLineW: { value: 1.5 },
        uPenReach: { value: PEN_REACH },
        uOrtho: { value: 0 },
        uLineColor: { value: new Vector3() },
        uTint: { value: new Vector3(1, 1, 1) },
        uShadow: { value: new Vector3() },
        uPaper: { value: new Vector3(1, 1, 1) },
        uGrain: { value: 0 },
        uDuo: { value: 0 },
        uDuoDark: { value: new Vector3() },
        uDuoLight: { value: new Vector3() },
        uAccent: { value: new Vector3() },
        uAccentOwn: { value: 0 },
        uFlatInk: { value: 0 },
        uWash: { value: 0 },
        uSplit: { value: 0 },
        uMaskPass: { value: 0 },
        uPixel: { value: 0 },
        uGrid: { value: 0 },
        uScrap: { value: 0 },
        uSplitAt: { value: 0.5 },
        uSplitLean: { value: 0 },
        uSplitDark: { value: new Vector3() },
        uSplitLight: { value: new Vector3() },
        uDotPitch: { value: 5 },
        uOffC: { value: new Vector2() },
        uOffM: { value: new Vector2() },
        uOffY: { value: new Vector2() },
        uOffRim: { value: new Vector2(-1, 0) },
        uRim: { value: 0 },
        uRimA: { value: new Vector3() },
        uRimB: { value: new Vector3() },
        uFringe: { value: 0 },
        uHalo: { value: 0 },
        uNebula: { value: 0 },
        uNebA: { value: new Vector3() },
        uNebB: { value: new Vector3() },
        uCut: { value: new Vector4() },
        uBloom: { value: 0 },
        uBloomA: { value: new Vector3() },
        uBloomB: { value: new Vector3() },
        uBgTop: { value: new Vector3() },
        uBgBottom: { value: new Vector3() },
        uBgDot: { value: new Vector3() },
        uBgDotAmt: { value: 0 },
        uStars: { value: 1 },
        uLines: { value: 0 },
        uLinesColor: { value: new Vector3() },
        uShards: { value: 0 },
        uShardColor: { value: new Vector3() },
        uFocus: { value: new Vector2(0.5, 0.5) },
        uBand: { value: new Vector4() },
        uImpact: { value: 0 },
        uGhost: { value: 0 },
        uBorder: { value: 0 },
        uCamBasis: { value: new Matrix3() },
        uTanHalf: { value: new Vector2(1, 1) },
        uPixAngle: { value: 0.001 },
      },
    });
    this.quad = new FullScreenQuad(this.composite);

    this.panelMaterial = new ShaderMaterial({
      vertexShader: PANEL_VERTEX,
      fragmentShader: PANEL_FRAGMENT,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: CustomBlending,
      blendSrc: SrcAlphaFactor,
      blendDst: OneMinusSrcAlphaFactor,
      uniforms: {
        tPanel: { value: this.panel.texture },
        uRect: { value: new Vector4() },
        uAngle: { value: 0 },
        uRes: { value: new Vector2(1, 1) },
        uMargin: { value: 0 },
        uTear: { value: 0 },
        uAlpha: { value: 1 },
      },
    });
    this.panelQuad = new FullScreenQuad(this.panelMaterial);
  }

  /** Device pixels per CSS pixel the picture is rendered at. */
  get scale(): number {
    return this.pixelRatio;
  }

  setPixelRatio(pixelRatio: number): void {
    this.pixelRatio = pixelRatio;
  }

  setSize(cssWidth: number, cssHeight: number): void {
    const width = Math.max(2, Math.round(cssWidth * this.pixelRatio));
    const height = Math.max(2, Math.round(cssHeight * this.pixelRatio));
    this.size.set(width, height);
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.gbuffer.setSize(width, height);
    this.ghost.setSize(width, height);
    this.panel.setSize(width, height);
    this.composite.uniforms.uRes.value.copy(this.size);
    this.composite.uniforms.uPx.value = this.pixelRatio;
    HATCH_GAP.value = HATCH_PITCH * this.pixelRatio;
    this.panelMaterial.uniforms.uRes.value.set(cssWidth, cssHeight);
  }

  private readonly repaint = (): void => {
    this.sky.paint(this.renderer);
    this.planets.again();
  };

  /**
   * Gets everything ready that would hold up the first pictures: compiles what `scene` and the
   * printing need, away from the main thread where the browser can, and paints the planets.
   */
  async warm(scene: Scene, camera: Camera): Promise<void> {
    const { renderer } = this;
    // A program is made for the kind of target it draws into
    renderer.setRenderTarget(this.gbuffer);
    const solids = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    const sheet = new Mesh(new PlaneGeometry(2, 2), this.composite);
    const prints = renderer.compileAsync(sheet, camera);
    await Promise.all([solids, prints]);
    sheet.geometry.dispose();
    while (!this.planets.done) {
      this.planets.step(renderer);
      await new Promise((next) => setTimeout(next, 4));
    }
  }

  /**
   * Prints the scene to the canvas. With `across`, what is drawn across a door (the limbs of a
   * figure half through one) is printed in that look, and the rest in `look`.
   */
  render(
    scene: Scene,
    camera: Camera,
    look: Look,
    frame: FrameParams,
    across: Look | null = null,
  ): void {
    this.planets.step(this.renderer);
    camera.updateMatrixWorld();
    this.prelude?.(this.renderer, camera, this.size);
    LIGHT.uSunShare.value = look.sun;
    PLANET_PRINT.uPrint.value = look.flatten;
    PLANET_PRINT.uMono.value = look.duo;
    PLANET_PRINT.uCoarse.value = Math.max(1, look.pixel * this.pixelRatio * 0.5);
    this.light.update(this.renderer, scene, this.subject, this.sun, camera, frame.key);
    this.fillBuffers(scene, camera, look.ghost > 0.003);
    const u = this.composite.uniforms;
    this.applyLook(look, frame, camera);
    u.uMaskPass.value = across ? 1 : 0;
    this.renderer.setRenderTarget(null);
    this.quad.render(this.renderer);
    if (!across) return;
    this.applyLook(across, frame, camera);
    u.uMaskPass.value = 2;
    this.quad.render(this.renderer);
    // A panel captured from this picture is printed whole, in `look`
    u.uMaskPass.value = 0;
    this.applyLook(look, frame, camera);
  }

  /**
   * Prints a second picture over the right of the canvas, from the bottom to the top, cut along
   * a leaning line on its left. Call after `render`. Draws only what throws shadows: the figure
   * and the ball.
   */
  renderInset(scene: Scene, camera: Camera, look: Look, frame: FrameParams, cut: InsetCut): void {
    const { renderer } = this;
    const width = Math.max(2, Math.round(cut.width * this.pixelRatio));
    const height = this.size.y;
    this.inset ??= this.makeBuffer();
    if (this.inset.width !== width || this.inset.height !== height) this.inset.setSize(width, height);
    this.light.update(renderer, scene, this.subject, this.sun, camera, frame.key);
    camera.layers.set(LAYER_CASTER);
    renderer.setRenderTarget(this.inset);
    renderer.clear(true, true, false);
    renderer.render(scene, camera);
    camera.layers.set(LAYER_MAIN);
    const u = this.composite.uniforms;
    const whole = this.size.clone();
    this.size.set(width, height);
    this.applyLook(look, frame, camera);
    this.size.copy(whole);
    this.printFrom(this.inset);
    u.uRes.value.set(width, height);
    u.uCut.value.set(cut.lean > 0 ? 0 : -cut.lean, cut.lean, GUTTER * this.pixelRatio, INK_EDGE * this.pixelRatio);
    renderer.setRenderTarget(null);
    renderer.setViewport(whole.x - Math.round(width * cut.shown), 0, width, height);
    this.quad.render(renderer);
    renderer.setViewport(0, 0, whole.x, whole.y);
    u.uCut.value.set(0, 0, 0, 0);
    u.uRes.value.copy(whole);
    this.printFrom(this.gbuffer);
  }

  private makeBuffer(): WebGLRenderTarget {
    const buffer = new WebGLRenderTarget(1, 1, {
      count: 3,
      depthBuffer: true,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
    });
    // Ids, normals and distances need more than eight bits
    buffer.textures[1].type = HalfFloatType;
    return buffer;
  }

  /** Has the comic pass read `buffer`. */
  private printFrom(buffer: WebGLRenderTarget): void {
    const u = this.composite.uniforms;
    [u.tColor.value, u.tAux.value, u.tInfo.value] = buffer.textures;
  }

  /** Prints the picture of the last `render` call once more, into the panel texture. */
  capturePanel(): void {
    this.renderer.setRenderTarget(this.panel);
    this.quad.render(this.renderer);
    this.renderer.setRenderTarget(null);
  }

  /** Draws the captured panel over the canvas as a sheet of paper. */
  drawPanel(place: PanelPlacement): void {
    const u = this.panelMaterial.uniforms;
    u.uRect.value.set(place.x, place.y, place.width, place.height);
    u.uAngle.value = place.angle;
    u.uMargin.value = place.margin;
    u.uTear.value = place.tear;
    u.uAlpha.value = place.alpha;
    this.renderer.setRenderTarget(null);
    this.panelQuad.render(this.renderer);
  }

  /** Reads the captured panel back as RGBA bytes, bottom row first. */
  readPanel(): { data: Uint8Array; width: number; height: number } {
    const width = this.size.x;
    const height = this.size.y;
    const data = new Uint8Array(width * height * 4);
    this.renderer.readRenderTargetPixels(this.panel, 0, 0, width, height, data);
    return { data, width, height };
  }

  dispose(): void {
    this.light.dispose();
    this.renderer.domElement.removeEventListener("webglcontextrestored", this.repaint);
    this.sky.dispose();
    this.planets.dispose();
    this.gbuffer.dispose();
    this.inset?.dispose();
    this.ghost.dispose();
    this.panel.dispose();
    this.composite.dispose();
    this.panelMaterial.dispose();
    this.quad.dispose();
    this.panelQuad.dispose();
    this.renderer.dispose();
  }

  private fillBuffers(scene: Scene, camera: Camera, withGhosts: boolean): void {
    const renderer = this.renderer;
    camera.layers.set(LAYER_MAIN);
    renderer.setRenderTarget(this.gbuffer);
    renderer.clear(true, true, false);
    renderer.render(scene, camera);
    renderer.setRenderTarget(this.ghost);
    renderer.clear(true, true, false);
    if (withGhosts) {
      camera.layers.set(LAYER_GHOST);
      renderer.render(scene, camera);
      camera.layers.set(LAYER_MAIN);
    }
  }

  private applyLook(look: Look, frame: FrameParams, camera: Camera): void {
    const u = this.composite.uniforms;
    u.uSeed.value = frame.seed;
    u.uClock.value = frame.clock ?? 0;
    u.uStreaks.value = look.streaks;
    u.uImpact.value = frame.impact;
    u.uFocus.value.copy(frame.focus);
    u.uFlatten.value = look.flatten;
    u.uHatching.value = look.hatch;
    u.uLineW.value = look.lineWidth;
    u.uPenReach.value = frame.penReach ?? PEN_REACH;
    u.uLineColor.value.copy(look.lineColor);
    u.uTint.value.copy(look.tint);
    u.uShadow.value.copy(look.shadow);
    u.uPaper.value.copy(look.paper);
    u.uGrain.value = look.grain;
    u.uDuo.value = look.duo;
    u.uDuoDark.value.copy(look.duoDark);
    u.uDuoLight.value.copy(look.duoLight);
    u.uDotPitch.value = look.dotPitch;
    const m = look.misreg * this.pixelRatio;
    const a = frame.misregAngle;
    u.uOffC.value.set(Math.cos(a) * m, Math.sin(a) * m);
    u.uOffM.value.set(Math.cos(a + 2.1) * m * 0.7, Math.sin(a + 2.1) * m * 0.7);
    u.uOffY.value.set(Math.cos(a + 4.2) * m * 0.5, Math.sin(a + 4.2) * m * 0.5);
    // Rim light and the slipped plates lie the way the misprint runs
    u.uOffRim.value.set(Math.cos(a + Math.PI), Math.sin(a + Math.PI));
    u.uRim.value = look.rim;
    u.uRimA.value.copy(look.rimA);
    u.uRimB.value.copy(look.rimB);
    u.uFringe.value = look.fringe;
    u.uHalo.value = look.halo;
    u.uNebula.value = look.nebula;
    u.uNebA.value.copy(look.nebA);
    u.uNebB.value.copy(look.nebB);
    u.uBloom.value = look.bloom;
    u.uBloomA.value.copy(look.bloomA);
    u.uBloomB.value.copy(look.bloomB);
    u.uBgTop.value.copy(look.bgTop);
    u.uBgBottom.value.copy(look.bgBottom);
    u.uBgDot.value.copy(look.bgDot);
    u.uBgDotAmt.value = look.bgDotAmount;
    u.uStars.value = look.stars;
    u.uLines.value = look.lines;
    u.uLinesColor.value.copy(look.linesColor);
    u.uShards.value = look.shards;
    u.uShardColor.value.copy(look.shardColor);
    u.uBand.value.set(look.band.x, look.band.y, look.band.z, look.bandHeight);
    u.uGhost.value = look.ghost;
    u.uBorder.value = look.border;
    u.uAccent.value.copy(look.accent);
    u.uAccentOwn.value = look.accentOwn;
    u.uFlatInk.value = look.flatInk;
    u.uWash.value = look.wash;
    u.uSplit.value = look.split;
    u.uPixel.value = look.pixel;
    u.uGrid.value = look.grid;
    u.uScrap.value = look.scrap;
    u.uSplitAt.value = look.splitAt;
    u.uSplitLean.value = look.splitLean;
    u.uSplitDark.value.copy(look.splitDark);
    u.uSplitLight.value.copy(look.splitLight);

    camera.updateMatrixWorld();
    (u.uCamBasis.value as Matrix3).setFromMatrix4(camera.matrixWorld);
    const perspective = camera as PerspectiveCamera;
    u.uOrtho.value = perspective.isPerspectiveCamera ? 0 : 1;
    if (perspective.isPerspectiveCamera) {
      const tan = Math.tan((perspective.fov * Math.PI) / 360);
      u.uTanHalf.value.set(tan * perspective.aspect, tan);
      u.uPixAngle.value = Math.max(1e-6, (2 * tan) / this.size.y);
    } else {
      const ortho = camera as OrthographicCamera;
      u.uTanHalf.value.set(0, 0);
      u.uPixAngle.value = Math.max(1e-6, (ortho.top - ortho.bottom) / this.size.y / 1e4);
    }
  }
}
