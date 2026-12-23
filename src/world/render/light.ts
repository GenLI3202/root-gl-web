/** The light's uniforms, shared by every pass: one sun, one sky, the lamps */
import { Vector2, Vector3, Vector4 } from "three";
import { LIGHTS, orbAt } from "../daylight";
import type { Light } from "../daylight";
import type { RGB } from "../palette";
import type { Vec3 } from "../camera";
import { LAMPS } from "./chunks";

/** A lamp of the valley: where it hangs, how far it reaches and what colour it gives */
export interface Lamp {
  at: Vec3;
  /** Metres its light carries */
  reach: number;
  color: RGB;
  strength: number;
  /** The way a window faces; a lantern shines all round and has none */
  facing?: Vec3;
  /** 0..1, how much the air about it glows; below 0 it is no lamp but daylight thrown back */
  halo?: number;
}

export interface LightUniforms {
  uSunDir: { value: Vector3 };
  uSunTint: { value: Vector3 };
  uShadeTint: { value: Vector3 };
  uGrade: { value: Vector3 };
  uNight: { value: number };
  uLampOn: { value: number };
  uLampAt: { value: Vector4[] };
  uLampCol: { value: Vector4[] };
  uLampDir: { value: Vector3[] };
}

export interface SkyUniforms {
  uSkyTop: { value: Vector3 };
  uSkyMid: { value: Vector3 };
  uSkyLow: { value: Vector3 };
  uCloudLit: { value: Vector3 };
  uCloudWarm: { value: Vector3 };
  uCloudShade: { value: Vector3 };
  uMistCol: { value: Vector3 };
  uCloudy: { value: number };
  /** Which way the drawn sun or moon lies */
  uOrb: { value: Vector3 };
}

export function createLightUniforms(): LightUniforms {
  return {
    uSunDir: { value: new Vector3(0, 1, 0) },
    uSunTint: { value: new Vector3(1, 1, 1) },
    uShadeTint: { value: new Vector3(0.5, 0.5, 0.7) },
    uGrade: { value: new Vector3(1, 1, 1) },
    uNight: { value: 0 },
    uLampOn: { value: 0 },
    uLampAt: { value: Array.from({ length: LAMPS }, () => new Vector4(0, 0, 0, 0)) },
    uLampCol: { value: Array.from({ length: LAMPS }, () => new Vector4()) },
    uLampDir: { value: Array.from({ length: LAMPS }, () => new Vector3()) },
  };
}

export function createSkyUniforms(): SkyUniforms {
  const sky: SkyUniforms = {
    uSkyTop: { value: new Vector3() },
    uSkyMid: { value: new Vector3() },
    uSkyLow: { value: new Vector3() },
    uCloudLit: { value: new Vector3() },
    uCloudWarm: { value: new Vector3() },
    uCloudShade: { value: new Vector3() },
    uMistCol: { value: new Vector3() },
    uCloudy: { value: 0 },
    uOrb: { value: new Vector3(...orbAt(0)) },
  };
  setSky(sky, LIGHTS.afternoon);
  return sky;
}

function setSky(sky: SkyUniforms, light: Light): void {
  sky.uSkyTop.value.set(...light.skyTop);
  sky.uSkyMid.value.set(...light.skyMid);
  sky.uSkyLow.value.set(...light.skyLow);
  sky.uCloudLit.value.set(...light.cloudLit);
  sky.uCloudWarm.value.set(...light.cloudWarm);
  sky.uCloudShade.value.set(...light.cloudShade);
  sky.uMistCol.value.set(...light.mist);
}

/** Writes a light into the shared uniforms */
export function applyLight(uniforms: LightUniforms & SkyUniforms, light: Light): void {
  uniforms.uSunDir.value.set(...light.sunDir).normalize();
  uniforms.uSunTint.value.set(...light.sun);
  uniforms.uShadeTint.value.set(...light.shade);
  uniforms.uGrade.value.set(...light.grade);
  uniforms.uNight.value = light.night;
  uniforms.uLampOn.value = light.lamps;
  setSky(uniforms, light);
}

export function applyLamps(uniforms: LightUniforms, lamps: readonly Lamp[]): void {
  for (let i = 0; i < LAMPS; i += 1) {
    const lamp = lamps[i];
    if (!lamp) {
      uniforms.uLampAt.value[i].set(0, 0, 0, 0);
      continue;
    }
    const [r, g, b] = lamp.color;
    uniforms.uLampAt.value[i].set(...lamp.at, lamp.reach);
    uniforms.uLampCol.value[i].set(r * lamp.strength, g * lamp.strength, b * lamp.strength,
      lamp.halo ?? 0);
    uniforms.uLampDir.value[i].set(...(lamp.facing ?? [0, 0, 0]));
  }
}

export const createShear = (): { value: Vector2 } => ({ value: new Vector2(0, 40) });
