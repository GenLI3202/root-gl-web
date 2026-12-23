import { DoubleSide, GLSL3, ShaderMaterial, Vector3, Vector4 } from "three";
import { LIGHT } from "./light";
import { FILL, HATCH_GAP } from "./materials";
import { PLANET_INK, rgb } from "./palette";
import { PLANET_MAPS } from "./planet-maps";
import type { GroundKind, PlanetPaint } from "./planet-paint";
import { tagOf } from "./shaders/gbuffer";
import { PLANET_FRAGMENT, PLANET_VERTEX, RING_FRAGMENT } from "./shaders/planet";

/** What a body is in the picture: one of the sky, or the ball in play, lit as the figure is. */
export type BodyRole = "planet" | "ball";

const KIND_CODE: Record<GroundKind, number> = { gas: 0, rock: 1, seas: 2 };

/** Share of the light that comes from the sun rather than from the camera's side. */
const SUN_LIGHT: Record<BodyRole, number> = { planet: 0.8, ball: 1 };

/** What a planet has to know of the look it is printed in; one object, shared by all of them. */
export const PLANET_PRINT = {
  /** How far the picture is flattened into a print, 0..1. */
  uPrint: { value: 0 },
  /** How far it is printed in two inks, where only brightness tells paints apart. */
  uMono: { value: 0 },
  /** How coarsely the picture is sampled: half as many pixels as a square of it is wide. */
  uCoarse: { value: 1 },
};

type Uniforms = ShaderMaterial["uniforms"];

function litUniforms(id: number): Uniforms {
  return {
    ...LIGHT,
    uId: { value: id },
    uLit: { value: 1 },
    uAcross: { value: 0 },
    uTag: { value: 0 },
    uFill: { value: FILL },
    uNear: { value: 0 },
    uSunLight: { value: 1 },
    uHatch: { value: new Vector4(0.36, 0.8, 0.48, 1) },
    uHatchGap: HATCH_GAP,
    ...PLANET_PRINT,
  };
}

/** Lights a planet's material as one of the sky or as the ball in play. */
export function setMaterialRole(material: ShaderMaterial, role: BodyRole): void {
  const u = material.uniforms;
  u.uNear.value = role === "ball" ? 1 : 0;
  u.uSunLight.value = SUN_LIGHT[role];
  u.uTag.value = tagOf(role, "plain");
}

export function planetMaterial(paint: PlanetPaint, id: number): ShaderMaterial {
  const slot = PLANET_MAPS[paint.map];
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: PLANET_VERTEX,
    fragmentShader: PLANET_FRAGMENT,
    uniforms: {
      ...litUniforms(id),
      tMap: slot.map,
      uReady: slot.ready,
      tClouds: PLANET_MAPS.clouds.map,
      uCloudy: { value: paint.cloudy ? 1 : 0 },
      uTurn: { value: 0 },
      uInks: { value: paint.inks.tones.map(rgb) },
      uSteps: { value: [...paint.steps] },
      uMark: { value: rgb(paint.inks.mark) },
      uCore: { value: rgb(paint.inks.core) },
      uCap: { value: rgb(paint.inks.cap) },
      uAir: { value: rgb(paint.inks.air) },
      uCloud: { value: rgb(PLANET_INK.cloud) },
      uCloudShade: { value: rgb(PLANET_INK.cloudShade) },
      uKind: { value: KIND_CODE[paint.kind] },
      uCoreAt: { value: paint.coreAt },
      uContour: { value: paint.contour },
      uStroke: { value: paint.stroke },
      uFine: { value: paint.fine },
      uRelief: { value: paint.relief },
      uPits: { value: paint.pits },
      uAirWidth: { value: paint.airWidth },
      uSpread: { value: paint.spread ?? 0 },
      uRinged: { value: paint.rings ? 1 : 0 },
    },
  });
}

/** Material of the broad rings, a flat disk across the axis of the planet. */
export function ringMaterial(id: number): ShaderMaterial {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: PLANET_VERTEX,
    fragmentShader: RING_FRAGMENT,
    side: DoubleSide,
    uniforms: {
      ...litUniforms(id),
      uBands: { value: PLANET_INK.rings.map((ink): Vector3 => rgb(ink)) },
    },
  });
}
