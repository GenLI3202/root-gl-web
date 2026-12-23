/**
 * The glass of the visor. It is a curved mirror, drawn as a comic would: a night of two flat
 * tones, the sun and the ring of fire a little larger than they truly show, and the ball with a
 * dark side. The panes of light and the gold rim are painted on the glass itself.
 */
export const GLASS_GLSL = /* glsl */ `
uniform vec3 uGlassAxis;
uniform vec4 uGlassSun;
uniform vec4 uGlassHoop;
uniform vec3 uGlassHoopAxis;
uniform vec4 uGlassBall;
uniform vec3 uGlassBallPaint;
uniform vec3 uGlassFire;
uniform vec3 uGlassFlame;
uniform vec3 uGlassNight;
uniform vec3 uGlassDusk;
uniform vec3 uGlassPath[14];
uniform int uGlassPathCount;
uniform vec3 uGlassPathInk;
uniform float uGlassFlare;

float crisp(float d) {
  float w = max(fwidth(d), 1e-5) * 0.8;
  return smoothstep(-w, w, d);
}

/* 1 on the disc a ball "at" of radius r (grown by "grow") covers for a ray r from a point. */
float discOf(vec3 from, vec3 ray, vec4 ball, float grow, out vec3 off) {
  vec3 to = ball.xyz - from;
  float away = length(to);
  off = ray * dot(ray, to) - to;
  float size = min(ball.w / away * grow, 0.36) * away;
  off /= max(size, 1e-4);
  return ball.w > 0.0 && dot(ray, to) > 0.0 ? crisp(1.0 - length(off)) : 0.0;
}

vec3 glassPaint(vec3 own, vec3 viewNormal, vec3 world) {
  vec3 n = normalize((vec4(viewNormal, 0.0) * viewMatrix).xyz);
  vec3 look = isOrthographic
    ? -normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
    : normalize(world - cameraPosition);
  vec3 ray = reflect(look, normalize(mix(uGlassAxis, n, 0.6)));
  float edge = 1.0 - clamp(viewNormal.z, 0.0, 1.0);

  vec3 c = mix(uGlassNight, uGlassDusk, 0.85 * crisp(viewNormal.y * 0.8 - viewNormal.x * 0.5 - 0.42 + 0.2 * edge));
  vec3 off;
  float glow = discOf(world, ray, uGlassSun, 2.6, off);
  c = mix(c, uGlassFire, glow * 0.85);
  c = mix(c, uGlassFlame, discOf(world, ray, uGlassSun, 1.7, off));

  // The hoop: where the ray meets its plane, a band as wide as the fire
  vec3 toHoop = uGlassHoop.xyz - world;
  float awayHoop = length(toHoop);
  float grow = clamp(0.3 * awayHoop / max(uGlassHoop.w, 0.01), 1.0, 5.0);
  vec3 seen = ray * dot(ray, toHoop) - toHoop;
  float up = dot(normalize(toHoop), uGlassHoopAxis);
  vec3 across = uGlassHoopAxis - normalize(toHoop) * up;
  float al = length(across);
  vec3 b = al > 1e-3 ? across / al : vec3(0.0);
  float v = dot(seen, b);
  float u = length(seen - b * v);
  float rim = length(vec2(u, v / max(abs(up), 0.22))) / max(uGlassHoop.w * grow, 1e-3);
  float front = step(0.0, dot(ray, toHoop)) * step(1e-4, uGlassHoop.w);
  c = mix(c, uGlassFire, front * crisp(0.34 - abs(rim - 1.0)));
  c = mix(c, uGlassFlame, front * crisp(0.17 - abs(rim - 1.0)));

  float ball = discOf(world, ray, uGlassBall, 2.2, off);
  vec3 lit = normalize(uGlassSun.xyz - uGlassBall.xyz);
  c = mix(c, mix(uGlassBallPaint * 0.35, uGlassBallPaint, crisp(dot(off, lit) + 0.15)), ball);

  // The line of a throw: a row of dots, each as large as the next
  for (int i = 0; i < uGlassPathCount; i++) {
    vec3 to = normalize(uGlassPath[i] - world);
    c = mix(c, uGlassPathInk, crisp(dot(ray, to) - 0.9984 + 0.001 * float(i) / 14.0));
  }

  // The flare of a made shot washes in from the rim of the glass
  c = mix(c, mix(uGlassFire, uGlassFlame, crisp(edge - 0.45)), uGlassFlare * crisp(edge - 0.75 + 0.6 * uGlassFlare));

  // The glass's own paint stays on top where it is bright: two panes of light and a gold lower rim
  float lit_ = max(own.r, max(own.g, own.b));
  return mix(c, own, smoothstep(0.42, 0.62, lit_));
}
`;
