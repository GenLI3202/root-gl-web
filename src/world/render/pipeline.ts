/**
 * Runs the passes for one frame: the shadows; the G-buffer; the valley upside down and the lake
 * that holds it; and the drawing pass. While nothing in the valley moves, only the last two run,
 * over the pictures of the frame before.
 */
import {
  DepthTexture,
  LinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  Scene,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import type {
  DataArrayTexture,
  Object3D,
  PerspectiveCamera,
  RawShaderMaterial,
  Texture,
} from "three";
import { createCompositeMaterial } from "./composite";
import type { CompositeMaterial } from "./composite";
import { fullscreenTriangle } from "./fullscreen";
import { PASS, createGBufferMaterials } from "./gbuffer";
import type { GBufferMaterials, RoomUniforms } from "./gbuffer";
import type { VerseState } from "./inscription";
import { CrackPicture } from "./cracks";
import { RINGS, createLakeMaterial } from "./lake";
import type { LakeMaterial } from "./lake";
import {
  applyLamps,
  applyLight,
  createLightUniforms,
  createShear,
  createSkyUniforms,
} from "./light";
import type { Lamp } from "./light";
import { Shadows } from "./shadows";
import type { Carving } from "./sheets";
import { signpostMatrix } from "./signboard";
import { LAMPS } from "./chunks";
import { createHatchTexture, createNoiseTexture } from "./textures";
import type { Vec3 } from "../camera";
import type { CrackPiece } from "../cracks";
import type { Light } from "../daylight";
import type { Shrine } from "../layout";
import { unpaced } from "../pace";
import type { Pace } from "../pace";
import { LAKE_DEEP, LAKE_DEEP_AFAR } from "../palette";
import { BEYOND_LAMPS, BEYOND_SHRINE, PASS_LAMPS, lightOn, sideOf } from "../pass/look";
import type { Side } from "../pass/look";
import type { StyleWeights } from "../style";
import type { Fold } from "../views";
import type { WeatherLook } from "../weather";

/** Objects on this layer are drawn in the main view only (the water surface itself) */
export const LAYER_MAIN_ONLY = 1;
/** Objects on this layer exist only in the lake's reflection (the rough stand-ins) */
export const LAYER_MIRROR_ONLY = 2;
/** Objects on this layer live under the lake: the stars plucked in the game */
export const LAYER_LAKE = 3;

/**
 * On small devices: how many pictures pass before the reflection is drawn again, while the
 * camera moves and while it stands still
 */
const MIRROR_MOVING = 1;
const MIRROR_REST = 8;

/** Looks a soft shadow edge takes, on a laptop and on a small device */
const SHADE_TAPS = 10;
const SHADE_TAPS_LEAN = 5;

/** Points of the reflection to one of the page, on a laptop and on a small device */
const MIRROR_FINE = 1.5;
const MIRROR_FINE_LEAN = 1;
/** How clearly the stars brought back from the game are seen in the deep */
const SUNK_STARS = 0.5;

export interface PipelineOptions {
  canvas: HTMLCanvasElement;
  /** Upper limit for the device pixel ratio (quality tier) */
  maxPixelRatio: number;
  /** Keep the last frame readable for canvas.toBlob (the cover-shot tool needs it) */
  preserveDrawingBuffer?: boolean;
  /**
   * Redraw the valley's reflection on every second picture only, and on every ninth while
   * the camera stands still. For small devices, and only when pictures come continuously:
   * a lone picture would keep a stale reflection.
   */
  lean?: boolean;
  /** A small device: smaller shadow pictures with fewer looks */
  small?: boolean;
}

/** A round place on the water, and how much of what happens there has happened */
export interface LakeOpening {
  x: number;
  z: number;
  radius: number;
  /** 0..1 */
  amount: number;
}

/** How long the first picture may wait for its programs, and how often to look, in ms */
const COMPILE_WAIT_MS = 8000;
/** Longest wait for the graphics card to catch up before the canvas is given its size */
const CATCH_UP_MS = 1000;
const COMPILE_POLL_MS = 16;

/** three's program object says when its compilation has finished; its types do not */
interface PendingProgram {
  isReady?: () => boolean;
}

const small = (depthBuffer: boolean): WebGLRenderTarget =>
  new WebGLRenderTarget(4, 4, {
    type: UnsignedByteType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthBuffer,
  });

/** How near the eye, in metres, leaves are left out while someone walks through the valley */
const RUB = 2.7;
/** Device pixels to a CSS pixel, at most, while someone walks through the valley */
const SWIFT_PIXEL_RATIO = 1.5;
/** The same, step by step, on a machine that cannot keep up */
const EASED = [Infinity, 1, 0.8, 0.6] as const;
export const EASE_MOST = EASED.length - 1;

export class Pipeline {
  readonly renderer: WebGLRenderer;
  /** Shared by every mesh in the world; `crowd` is for instanced ones */
  readonly materials: GBufferMaterials;
  private readonly composite: CompositeMaterial;
  private readonly lakeMaterial: LakeMaterial;
  private readonly shadows: Shadows;
  private readonly lights = { ...createLightUniforms(), ...createSkyUniforms() };
  private readonly shear = createShear();
  /** The room one walks into, for what is drawn otherwise under its roof */
  private readonly room: RoomUniforms = {
    uRoom: { value: new Matrix4() },
    uRoomSize: { value: new Vector4(0, 0, 0, 0) },
    uRoomSag: { value: 0 },
    uIndoors: { value: 0 },
  };
  private readonly clock = { value: 0 };
  private readonly noiseSlot: { value: Texture | null } = { value: null };
  private readonly gbuffer: WebGLRenderTarget;
  private readonly reflection: WebGLRenderTarget;
  private readonly cosmos = small(true);
  private readonly lake = small(false);
  /** Takes the pictures nobody sees, drawn to get the programs ready */
  private readonly scrap = small(false);
  private readonly cracks = new CrackPicture();
  /** When the cracks are looked at, and how much wider than drawn they stand open */
  private crackNow = 0;
  private crackThick = 1;
  private lean: boolean;
  /** Points of the reflection to one of the page */
  private readonly mirrorFine: number;
  /** Pictures since the reflection was last drawn, and the view it was drawn from */
  private mirrorAge = MIRROR_REST;
  private readonly mirrorView = new Matrix4();
  private readonly mirrorLens = new Matrix4();
  private readonly hatchSlot: { value: Texture | null } = { value: null };
  private readonly screen = new Scene();
  private readonly screenCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: Mesh;
  private readonly maxPixelRatio: number;
  private swift = false;
  private readonly forward = new Vector3();
  private cssWidth = 1;
  private cssHeight = 1;
  private pixelRatio = 1;
  private ease = 0;
  private style: StyleWeights = { spatial: 1, ink: 0 };
  private time = 0;
  private ringSlot = 0;
  /** Whether something hangs under the lake that has to be drawn for it */
  private sunk = false;
  /** Which part of the world the eye is in, and what the valley's own light, lamps and cliff are */
  private side: Side = "valley";
  private light: Light | null = null;
  private lamps: readonly Lamp[] = [];
  private shrine: Shrine | null = null;

  constructor(options: PipelineOptions) {
    this.maxPixelRatio = options.maxPixelRatio;
    this.lean = options.lean ?? false;
    this.mirrorFine = options.small ? MIRROR_FINE_LEAN : MIRROR_FINE;
    this.renderer = new WebGLRenderer({
      canvas: options.canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: options.preserveDrawingBuffer ?? false,
    });
    this.renderer.autoClear = false;
    // Reading each program's logs back holds the first picture; they are for development
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;

    this.shadows = new Shadows(options.small ?? false);
    const light = this.lights;
    const shade = this.shadows.uniforms;
    const room = this.room;
    this.materials = createGBufferMaterials({ ...light, ...shade, ...room, uShear: this.shear });
    this.composite = createCompositeMaterial(
      {
        ...light,
        ...shade,
        ...room,
        tNoise: this.noiseSlot,
        tHatch: this.hatchSlot,
        uTime: this.clock,
        uGust: this.materials.plain.uniforms.uGust,
      },
      options.small ? SHADE_TAPS_LEAN : SHADE_TAPS
    );
    this.lakeMaterial = createLakeMaterial({
      ...light,
      uShear: this.shear,
      uAhead: this.materials.plain.uniforms.uAhead,
      uFarLight: this.materials.plain.uniforms.uFarLight,
      tNoise: this.noiseSlot,
      tHatch: this.hatchSlot,
      uTime: this.clock,
    });
    // Smoothed at its edges, and between its points when the lake looks it up
    this.reflection = new WebGLRenderTarget(4, 4, {
      type: UnsignedByteType,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      depthBuffer: true,
      samples: options.small ? 0 : 4,
    });

    this.gbuffer = new WebGLRenderTarget(4, 4, {
      count: 3,
      type: UnsignedByteType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      depthBuffer: true,
      depthTexture: new DepthTexture(4, 4),
    });

    const u = this.composite.uniforms;
    u.tColor.value = this.gbuffer.textures[0];
    u.tNormal.value = this.gbuffer.textures[1];
    u.tExtra.value = this.gbuffer.textures[2];
    u.tDepth.value = this.gbuffer.depthTexture;
    u.tLake.value = this.lake.texture;
    const l = this.lakeMaterial.uniforms;
    l.tKind.value = this.gbuffer.textures[1];
    l.tRefl.value = this.reflection.texture;
    l.tCosmos.value = this.cosmos.texture;
    l.tCrack.value = this.cracks.texture;

    this.quad = new Mesh(fullscreenTriangle(), this.composite);
    this.quad.frustumCulled = false;
    this.screen.add(this.quad);
  }

  /**
   * Resolves once the graphics card has done what it was given so far, after a second at most.
   * Changing the canvas waits for that too, but holds the page meanwhile
   */
  async caughtUp(): Promise<void> {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const until = performance.now() + CATCH_UP_MS;
    while (done && performance.now() < until && gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED) {
      await new Promise((resolve) => setTimeout(resolve, 4));
    }
    if (done) gl.deleteSync(done);
  }

  /**
   * Make the paper's grain and the pencil's strokes. Call once before the first picture; the
   * making is paced, so it can share the thread with the page.
   */
  async prepare(pace: Pace = unpaced): Promise<void> {
    this.noiseSlot.value = await createNoiseTexture(pace);
    await pace();
    this.hatchSlot.value = createHatchTexture();
    await pace();
  }

  setSize(cssWidth: number, cssHeight: number): void {
    this.cssWidth = Math.max(1, Math.floor(cssWidth));
    this.cssHeight = Math.max(1, Math.floor(cssHeight));
    const most = this.swift ? Math.min(SWIFT_PIXEL_RATIO, this.maxPixelRatio) : this.maxPixelRatio;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, most, EASED[this.ease]);
    // Both at once: each change of the canvas waits for the graphics card
    this.renderer.setDrawingBufferSize(this.cssWidth, this.cssHeight, this.pixelRatio);
    this.mirrorAge = MIRROR_REST;
  }

  /** Somebody is about in the valley: their shadow goes with them. Null when nobody is */
  goWith(place: readonly [number, number, number] | null): void {
    this.shadows.goWith(place);
    if (this.ease === EASE_MOST) this.shadows.uniforms.uShadeMoves.value = 0;
    this.materials.plain.uniforms.uRub.value = place ? RUB : 0;
  }

  /**
   * On a machine that cannot keep up, 0 to `EASE_MOST`: fewer points, which the browser draws
   * out smoothly, a reflection drawn less often, in the end no shadow under whoever walks. The
   * hand it is all drawn in stays the same
   */
  setEase(ease: number): void {
    this.ease = Math.min(EASE_MOST, Math.max(0, ease));
    this.lean ||= this.ease > 0;
    if (this.ease === EASE_MOST) this.shadows.uniforms.uShadeMoves.value = 0;
    this.setSize(this.cssWidth, this.cssHeight);
  }

  /** While the whole view is on the move: fewer, larger pixels, so that it keeps flowing */
  setSwift(swift: boolean): void {
    if (this.swift === swift) return;
    this.swift = swift;
    this.setSize(this.cssWidth, this.cssHeight);
  }

  setStyle(style: StyleWeights): void {
    this.style = style;
  }

  /** The one light over both banks */
  setLight(light: Light): void {
    this.light = light;
    applyLight(this.lights, lightOn(this.side, light));
    this.mirrorAge = MIRROR_REST;
  }

  /** The Buddha's face with the lights of its own, and those that burn in the niches at night */
  setShrine(shrine: Shrine): void {
    this.shrine = shrine;
    this.applyShrine(this.side === "beyond" ? BEYOND_SHRINE : shrine);
  }

  private applyShrine({ face, reach, waterFrom, kindly, niches }: Shrine): void {
    const u = this.composite.uniforms;
    u.uShrine.value.set(...face, reach);
    this.materials.plain.uniforms.uShrine.value.set(...face, reach);
    u.uWaterSide.value.set(...waterFrom).normalize();
    u.uKindly.value.set(...kindly).normalize();
    u.uNiche.value.forEach((light, i) => light.set(...(niches[i] ?? [0, 0, 0, 0])));
  }

  /**
   * The room under a roof that is walked into: the way from the world into its own frame, half its
   * width and length, the height under its ridge, what a straight roof would lose for each metre
   * aside, and how far the real one sags under that line. No snow lies in it, and its windows' lit
   * panes keep no sun out
   */
  setRoom(toRoom: Matrix4, halfWide: number, halfLong: number, ridge: number, pitch: number, sag = 0): void {
    this.room.uRoom.value.copy(toRoom);
    this.room.uRoomSize.value.set(halfWide, halfLong, ridge, pitch);
    this.room.uRoomSag.value = sag;
    this.shadows.invalidate();
    this.mirrorAge = MIRROR_REST;
  }

  /** Whether the eye is in that room: it then looks out through the panes, and no snow falls before it */
  setIndoors(indoors: boolean): void {
    this.room.uIndoors.value = indoors ? 1 : 0;
  }

  /** The names painted on the signpost */
  setSigns(picture: Texture): void {
    const u = this.composite.uniforms;
    u.tSigns.value = picture;
    u.uSignpost.value.copy(signpostMatrix());
    u.uSigned.value = 1;
  }

  /** The words that can come out of the rock beside the face, and where they stand on it */
  setVerse(picture: Texture, at: Matrix4): void {
    const u = this.composite.uniforms;
    u.tVerse.value = picture;
    u.uVerseAt.value.copy(at);
  }

  /** How far they are written and how clearly they stand there */
  showVerse({ written, clear }: VerseState): void {
    this.composite.uniforms.uVerse.value.set(written, clear);
  }

  /** Smoke over a chimney while its stove burns */
  setSmoke([x, y, z]: Vec3, lit: boolean): void {
    this.composite.uniforms.uSmoke.value.set(x, y, z, lit ? 1 : 0);
  }

  /** Where the sun or the moon is drawn */
  setOrb(direction: Vec3): void {
    this.lights.uOrb.value.set(...direction);
  }

  /** The windows and lanterns that light their surroundings after dark */
  setLamps(lamps: readonly Lamp[]): void {
    this.lamps = lamps;
    const beyond = this.side === "beyond";
    // The tunnel's come after the valley's own, and only once one is on the way there
    const burning = this.side === "pass" ? [...lamps.slice(0, LAMPS - PASS_LAMPS.length), ...PASS_LAMPS] : lamps;
    applyLamps(this.lights, beyond ? BEYOND_LAMPS : burning);
  }

  /** The eye has gone over to another part of the world: its light, lamps and shadows go along */
  private setSide(side: Side): void {
    if (side === this.side) return;
    this.side = side;
    this.shadows.setSide(side);
    this.composite.uniforms.uBeyond.value = side === "beyond" ? 1 : 0;
    this.lakeMaterial.uniforms.uAfar.value = side === "beyond" ? 1 : 0;
    this.lakeMaterial.uniforms.uDeep.value.set(...(side === "beyond" ? LAKE_DEEP_AFAR : LAKE_DEEP));
    this.setLamps(this.lamps);
    if (this.light) this.setLight(this.light);
    if (this.shrine) this.setShrine(this.shrine);
    this.mirrorAge = MIRROR_REST;
  }

  /** The fireflies: places in xyz and brightness in w, read anew for every picture */
  setGlows(glows: readonly Vector4[]): void {
    this.composite.uniforms.uFly.value = [...glows];
  }

  /** The hand-drawn sheets and cut-outs; `sizes` gives the metres one tile covers, by surface */
  setSheets(sheets: DataArrayTexture | null, sizes: ReadonlyMap<number, number>): void {
    const u = this.materials.plain.uniforms;
    u.tSurfaces.value = sheets;
    u.uSheet.value.fill(0);
    for (const [surface, metres] of sizes) u.uSheet.value[surface] = metres;
  }

  /** The Buddha's two pictures for a near look */
  setCarving({ form, colour }: Carving): void {
    const u = this.materials.plain.uniforms;
    u.tCarvedForm.value = form;
    u.tCarvedColour.value = colour;
    u.uCarved.value = 1;
  }

  setCards(cards: Texture | null): void {
    this.materials.plain.uniforms.tCards.value = cards;
    this.stillChanged();
  }

  /** Something that stands still was added or taken away: its shadow and reflection are due */
  stillChanged(): void {
    this.shadows.invalidate();
    this.mirrorAge = MIRROR_REST;
  }

  /**
   * How the lake folds the wide view: `amount` 0..1 lowers far things in the reflection until
   * the picture folds along the shore `shore` metres away; 0 is a plain mirror.
   */
  setFold({ amount, shore }: Fold, eyeHeight: number): void {
    this.shear.value.set((amount * 2 * eyeHeight) / Math.max(shore, 1), shore);
  }

  /**
   * The entry's dials: `hush` 0..1 turns the finished picture down to its quiet model, and
   * `reveal` 0..1 sweeps the light in over it from the left.
   */
  setEntry(entry: { hush: number; reveal: number }): void {
    const u = this.composite.uniforms;
    u.uHush.value = entry.hush;
    u.uReveal.value = entry.reveal;
  }

  /** The colour of the page around the drawing, so that its ragged edge melts into the page */
  setPage(color: readonly [number, number, number]): void {
    this.composite.uniforms.uPage.value.set(...color);
  }

  /** Seconds since a gust came in over the west bank, or a negative number while the air is still */
  setGust(since: number): void {
    this.materials.plain.uniforms.uGust.value = since;
  }

  /** Whether what grows bends to the wind at all */
  setSway(on: boolean): void {
    this.materials.plain.uniforms.uSway.value = on ? 1 : 0;
  }

  /** The weather over the picture: fog, what falls, snow on the ground, cloud */
  setWeather(look: WeatherLook): void {
    const c = this.composite.uniforms;
    c.uWeather.value.set(look.fog, look.snow, look.rain);
    this.lights.uCloudy.value = look.cloudy;
    c.uWind.value = look.wind;
    this.lakeMaterial.uniforms.uRain.value = look.rain;
    const g = this.materials.plain.uniforms;
    if (g.uSnowCover.value !== look.cover) {
      g.uSnowCover.value = look.cover;
      // The reflection has to be drawn again with or without its snow
      this.mirrorAge = MIRROR_REST;
    }
  }

  /** A hairline ring on the lake about a world point, running out to `reach` metres */
  ring(x: number, z: number, reach: number): void {
    this.lakeMaterial.uniforms.uRings.value[this.ringSlot].set(x, z, this.time, reach);
    this.ringSlot = (this.ringSlot + 1) % RINGS;
  }

  /** The cracks on the water at a moment of their own clock, in seconds */
  setCracks(pieces: readonly CrackPiece[], version: number, now: number): void {
    this.cracks.setPieces(pieces, version);
    this.crackNow = now;
    this.lakeMaterial.uniforms.uCracked.value = pieces.length > 0 ? 1 : 0;
  }

  /**
   * A press held on the water, or `null`: `amount` 0..1 is how far it has gathered, `flash` 0..1
   * the light of all the cracks at once when it has run its course.
   */
  setGather(gather: LakeOpening | null, flash = 0): void {
    const l = this.lakeMaterial.uniforms;
    if (gather) l.uGather.value.set(gather.x, gather.z, gather.radius, gather.amount);
    else l.uGather.value.set(0, 0, 1, 0);
    l.uFlash.value = flash;
    this.crackThick = 1 + 0.45 * (gather?.amount ?? 0);
    this.composite.uniforms.uDeepen.value = gather?.amount ?? 0;
  }

  /** How far the water has given way where the press was held, 0..1 */
  setOpening(amount: number): void {
    this.lakeMaterial.uniforms.uOpen.value = amount;
  }

  /** Whether stars from the game hang under the lake, to be seen dimly through the water */
  setSunk(any: boolean): void {
    this.sunk = any;
    this.lakeMaterial.uniforms.uSunk.value = any ? SUNK_STARS : 0;
  }

  /**
   * The dive into the lake: `amount` 0..1 tears the picture open from the screen point `at`
   * (0..1 from the lower left) onto the blue of the fall; at 1 the fall fills the screen.
   */
  setDive(amount: number, at?: readonly [number, number]): void {
    this.composite.uniforms.uDive.value = amount;
    if (at) this.composite.uniforms.uDiveAt.value.set(at[0], at[1]);
  }

  /** 1 leaves the sheet's unpainted margin, 0 paints to the edge */
  setBorder(amount: number): void {
    this.composite.uniforms.uBorder.value = amount;
  }

  /** What the last picture cost, over all of its passes */
  get cost(): { calls: number; triangles: number } {
    const { calls, triangles } = this.renderer.info.render;
    return { calls, triangles };
  }

  /**
   * Draw one picture. With `still` nothing in the valley and nothing about the camera has changed
   * since the last one: only the water and the drawing are laid anew.
   */
  render(scene: Scene, camera: PerspectiveCamera, time: number, still = false): void {
    const { renderer, style } = this;
    this.setSide(sideOf([camera.position.x, camera.position.y, camera.position.z]));
    // Over there the lake is a plain mirror, however high one stands above it
    if (this.side === "beyond") this.shear.value.set(0, 40);
    // Count over every pass of this picture, not just the last one
    renderer.info.autoReset = false;
    renderer.info.reset();
    const width = Math.floor(this.cssWidth * this.pixelRatio);
    const height = Math.floor(this.cssHeight * this.pixelRatio);
    let kept = still;
    if (this.gbuffer.width !== width || this.gbuffer.height !== height) {
      kept = false;
      this.gbuffer.setSize(width, height);
      this.lake.setSize(width, height);
      this.cosmos.setSize(width, height);
      this.cracks.setSize(width, height);
      const share = Math.min(1, (this.mirrorFine * this.cssHeight) / height);
      this.reflection.setSize(Math.round(width * share), Math.round(height * share));
      this.mirrorAge = MIRROR_REST;
    }

    camera.updateMatrixWorld();
    const g = this.materials.plain.uniforms;
    g.uTime.value = time;
    this.clock.value = time;
    g.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    this.forward.set(0, 0, -1).transformDirection(camera.matrixWorld);
    this.forward.y = 0;
    g.uAhead.value.copy(this.forward.normalize());

    if (!kept) {
      // 0 · Shadows: what stands still is kept from picture to picture
      const sway = g.uSway.value;
      this.shadows.render(renderer, scene, g.uSunDir.value, g.uEye.value, (on) => {
        g.uPass.value = on ? PASS.depth : PASS.main;
        g.uSway.value = on ? 0 : sway;
      });

      // 1 · G-buffer
      camera.layers.set(0);
      camera.layers.enable(LAYER_MAIN_ONLY);
      renderer.setRenderTarget(this.gbuffer);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      renderer.render(scene, camera);
    }

    // 2 · The valley upside down, seen by the same camera. A lean device draws it less often, but
    // never leaves an old view of it lying there once the camera has come to rest
    const sameView =
      this.mirrorView.equals(camera.matrixWorld) &&
      this.mirrorLens.equals(camera.projectionMatrix);
    const due = this.lean ? this.mirrorAge >= (sameView ? MIRROR_REST : MIRROR_MOVING) : true;
    if (kept ? !sameView || this.mirrorAge >= MIRROR_REST : due) {
      this.mirrorAge = 0;
      this.mirrorView.copy(camera.matrixWorld);
      this.mirrorLens.copy(camera.projectionMatrix);
      g.uPass.value = PASS.mirror;
      camera.layers.set(0);
      camera.layers.enable(LAYER_MIRROR_ONLY);
      renderer.setRenderTarget(this.reflection);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      renderer.render(scene, camera);
    } else if (!kept) {
      this.mirrorAge += 1;
    }
    // The stars brought back from the game, when there are any
    const l = this.lakeMaterial.uniforms;
    if (this.sunk && !kept) {
      g.uPass.value = PASS.lake;
      camera.layers.set(LAYER_LAKE);
      renderer.setRenderTarget(this.cosmos);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      renderer.render(scene, camera);
    }
    g.uPass.value = PASS.main;
    camera.layers.set(0);

    if (l.uCracked.value > 0) {
      this.cracks.render(renderer, camera, this.crackNow, height / this.cssHeight, this.crackThick);
    }

    // 3 · The lake
    const u = this.composite.uniforms;
    u.uInvViewProj.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    l.uInvViewProj.value.copy(u.uInvViewProj.value);
    u.uEye.value.copy(g.uEye.value);
    l.uEye.value.copy(g.uEye.value);
    l.uRes.value.set(width, height);
    l.uPx.value = height / this.cssHeight;
    this.pass(this.lakeMaterial, this.lake);

    // 4 · Draw
    u.uNearFar.value.set(camera.near, camera.far);
    u.uRes.value.set(width, height);
    u.uPx.value = height / this.cssHeight;
    this.time = time;
    u.uSpatial.value = style.spatial;
    u.uInkAll.value = style.ink;
    this.pass(this.composite, null);
  }

  /** One flat pass over the whole of a picture */
  private pass(material: RawShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.screen, this.screenCamera);
  }

  /** The flat passes' programs, for getting ready before the first picture */
  private get flat(): readonly RawShaderMaterial[] {
    return [this.lakeMaterial, this.composite, this.cracks.material];
  }

  /** Size of the picture the drawing pass last produced, in pixels */
  get drawSize(): Vector2 {
    return new Vector2(this.gbuffer.width, this.gbuffer.height);
  }

  /**
   * Compile every program a picture needs, before the first picture. Where the browser
   * compiles off the main thread this waits for it there, so the first frame does not stall
   * on it; elsewhere it returns at once and the first frame compiles as it draws.
   */
  async compile(scene: Scene, camera: PerspectiveCamera): Promise<void> {
    const { renderer } = this;
    renderer.setRenderTarget(this.gbuffer);
    renderer.compile(scene, camera);
    for (const material of this.flat) {
      this.quad.material = material;
      renderer.compile(this.screen, this.screenCamera);
    }
    this.quad.material = this.composite;
    renderer.setRenderTarget(null);
    const programs = (renderer.info.programs ?? []) as readonly PendingProgram[];
    const until = performance.now() + COMPILE_WAIT_MS;
    while (performance.now() < until && programs.some((program) => program.isReady?.() === false)) {
      await new Promise((resolve) => setTimeout(resolve, COMPILE_POLL_MS));
    }
  }

  /**
   * Hand the scene to the graphics card piece by piece before the first picture, which would
   * otherwise send every geometry and take up every program in one go. Each object is drawn
   * on its own into the smallest of pictures, then each of the flat programs, with the page
   * given its turn in between.
   */
  async warm(scene: Scene, camera: PerspectiveCamera, pace: Pace = unpaced): Promise<void> {
    const { renderer } = this;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    const drawn: Object3D[] = [];
    scene.traverse((object) => {
      if ("geometry" in object) drawn.push(object);
    });
    const layers = camera.layers.mask;
    camera.layers.enableAll();
    this.materials.plain.uniforms.uPass.value = PASS.main;
    for (const object of drawn) {
      // Out of the camera's sight it would be skipped now and sent in a later picture
      const culled = object.frustumCulled;
      object.frustumCulled = false;
      renderer.setRenderTarget(this.gbuffer);
      renderer.render(object, camera);
      object.frustumCulled = culled;
      await pace();
    }
    camera.layers.mask = layers;
    for (const material of this.flat) {
      this.quad.material = material;
      renderer.setRenderTarget(this.scrap);
      renderer.render(this.screen, this.screenCamera);
      await pace();
    }
    this.quad.material = this.composite;
    renderer.setRenderTarget(null);
  }

  /**
   * How long the graphics card takes over one picture, in milliseconds: draws two and times
   * the second, without holding up the page. Gives up waiting after `limit`.
   */
  async timePicture(scene: Scene, camera: PerspectiveCamera, limit: number, time = 0): Promise<number> {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    let took = 0;
    for (let i = 0; i < 2; i += 1) {
      const began = performance.now();
      this.render(scene, camera, time);
      const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      // The first picture also readies the programs: it may take a few times as long
      const until = began + limit * (i === 0 ? 4 : 1);
      while (done && performance.now() < until) {
        const state = gl.clientWaitSync(done, 0, 0);
        if (state !== gl.TIMEOUT_EXPIRED) break;
        await new Promise((resolve) => setTimeout(resolve, 4));
      }
      if (done) gl.deleteSync(done);
      took = performance.now() - began;
      if (performance.now() >= until) return Math.max(took, limit);
    }
    return took;
  }

  dispose(): void {
    this.gbuffer.depthTexture?.dispose();
    for (const target of [this.gbuffer, this.reflection, this.cosmos, this.lake, this.scrap]) {
      target.dispose();
    }
    this.shadows.dispose();
    this.cracks.dispose();
    this.noiseSlot.value?.dispose();
    this.hatchSlot.value?.dispose();
    for (const material of Object.values(this.materials)) material.dispose();
    for (const material of [this.composite, this.lakeMaterial]) material.dispose();
    this.quad.geometry.dispose();
    this.renderer.dispose();
  }
}
