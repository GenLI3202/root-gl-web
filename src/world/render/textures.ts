/**
 * Textures the composite shader draws with, generated in the browser at start-up so the world
 * ships no image files for them: a tiling noise sheet and a tonal art map of pencil strokes.
 */
import {
  CanvasTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  RGBAFormat,
  UnsignedByteType,
} from "three";
import type { Texture } from "three";
import { rng } from "../noise";
import { unpaced } from "../pace";
import type { Pace } from "../pace";

const NOISE_SIZE = 256;

/** Tiling value noise: `period` lattice cells across the sheet */
function tilingNoise(size: number, period: number, seed: number): Float32Array {
  const random = rng(seed);
  const lattice = new Float32Array(period * period);
  for (let i = 0; i < lattice.length; i += 1) lattice[i] = random();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const fx = (x / size) * period;
      const fy = (y / size) * period;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const tx = fx - ix;
      const ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const x1 = (ix + 1) % period;
      const y1 = (iy + 1) % period;
      const a = lattice[iy * period + ix];
      const b = lattice[iy * period + x1];
      const c = lattice[y1 * period + ix];
      const d = lattice[y1 * period + x1];
      out[y * size + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    }
  }
  return out;
}

function tilingFbm(size: number, basePeriod: number, octaves: number, seed: number): Float32Array {
  const out = new Float32Array(size * size);
  let amplitude = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    const layer = tilingNoise(size, basePeriod * 2 ** o, seed + o * 101);
    for (let i = 0; i < out.length; i += 1) out[i] += layer[i] * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
  }
  for (let i = 0; i < out.length; i += 1) out[i] /= norm;
  return out;
}

/**
 * RGBA noise sheet. R and G: two independent smooth fractal fields (wobble, washes, mist).
 * B: fine grain (paper tooth). A: a mid-frequency field (line pressure, dry brush).
 */
export async function createNoiseTexture(pace: Pace = unpaced): Promise<DataTexture> {
  const r = tilingFbm(NOISE_SIZE, 4, 5, 11);
  await pace();
  const g = tilingFbm(NOISE_SIZE, 4, 5, 57);
  await pace();
  const b = tilingFbm(NOISE_SIZE, 64, 2, 91);
  await pace();
  const a = tilingFbm(NOISE_SIZE, 16, 3, 133);
  await pace();
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
  for (let i = 0; i < NOISE_SIZE * NOISE_SIZE; i += 1) {
    data[i * 4] = Math.round(r[i] * 255);
    data[i * 4 + 1] = Math.round(g[i] * 255);
    data[i * 4 + 2] = Math.round(b[i] * 255);
    data[i * 4 + 3] = Math.round(a[i] * 255);
  }
  const texture = new DataTexture(data, NOISE_SIZE, NOISE_SIZE, RGBAFormat, UnsignedByteType);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const HATCH_SIZE = 512;

interface StrokeLayer {
  /** CSS colour whose channels say which tone levels the strokes belong to */
  channel: string;
  count: number;
  alpha: number;
}

/**
 * Tonal art map of pencil strokes running along u. R holds a few strokes (light tone), G adds
 * more, B is nearly solid, and each lighter level's strokes stay in the darker ones so tones
 * blend without strokes popping. Tiles in both directions.
 */
export function createHatchTexture(): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = HATCH_SIZE;
  canvas.height = HATCH_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas is not available for the hatch texture");

  context.fillStyle = "#000";
  context.fillRect(0, 0, HATCH_SIZE, HATCH_SIZE);
  context.globalCompositeOperation = "lighter";
  context.lineCap = "round";

  const random = rng(2026);
  const layers: StrokeLayer[] = [
    { channel: "255,255,255", count: 230, alpha: 0.85 },
    { channel: "0,255,255", count: 520, alpha: 0.8 },
    { channel: "0,0,255", count: 1500, alpha: 0.75 },
  ];
  for (const layer of layers) {
    for (let i = 0; i < layer.count; i += 1) {
      const x = random() * HATCH_SIZE;
      const y = random() * HATCH_SIZE;
      const length = 70 + random() * 210;
      const angle = (random() - 0.5) * 0.22;
      const dx = Math.cos(angle) * length;
      const dy = Math.sin(angle) * length;
      const bow = (random() - 0.5) * 10;
      const width = 1.1 + random() * 2.4;
      const alpha = layer.alpha * (0.45 + random() * 0.55);
      context.strokeStyle = `rgba(${layer.channel},${alpha})`;
      context.lineWidth = width;
      // Draw the stroke nine times around the tile so it wraps across every edge
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          const sx = x + ox * HATCH_SIZE;
          const sy = y + oy * HATCH_SIZE;
          if (sx + length < -20 || sx > HATCH_SIZE + 20) continue;
          if (sy < -60 || sy > HATCH_SIZE + 60) continue;
          context.beginPath();
          context.moveTo(sx, sy);
          context.quadraticCurveTo(sx + dx / 2, sy + dy / 2 + bow, sx + dx, sy + dy);
          context.stroke();
        }
      }
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.colorSpace = NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}
