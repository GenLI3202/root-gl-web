/**
 * Pieces of shader shared by the passes: the paper's noise, the sky over the valley, the light
 * that falls on it, the lamps, the mist between the peaks and which bank a point belongs to.
 * One sky and one light for the whole valley: whatever draws a pixel asks here.
 */
import study from "../../../tools/models/lib/cabin-study.json" with { type: "json" };
import { GUST_CROSSING, GUST_FROM, GUST_LASTS } from "../drift";
import { SURFACE } from "../kit";
import { EAST_END, SEAM, VIEWPOINT } from "../terrain";

const float = (value: number): string => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/** How many lamps can burn at once */
export const LAMPS = 13;

export const COMMON = /* glsl */ `
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec4 cellHash(vec2 id) {
  return fract(sin(vec4(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)),
                        dot(id, vec2(419.2, 371.9)), dot(id, vec2(97.3, 157.1)))) * 43758.5453);
}
`;

/** The veranda beside the room, in the same frame: its deck, and its roof's underside at the wall and at the edge */
const DECK = (() => {
  const { inner, outer, ridge, roof, veranda } = study;
  const under = (x: number): number =>
    ridge - roof.pitch * inner.x - roof.pitch * (1 - roof.sag) * (x - inner.x) + roof.ease * (x - inner.x) ** 2;
  const [x0, x1] = veranda.x;
  return { x0, x1, high: under(x0), low: under(x1), gable: outer.z };
})();
/** And the store with its open door: under its walls' top it is dry */
const STORE = (() => {
  const { x: [x0, x1], z: [z0, z1] } = study.shed;
  return { x0, x1, z0, z1, floor: 0.08, high: 2.4 };
})();

/**
 * A room one can walk into: whether a point lies under its roof, `more` metres beyond its walls
 * too. `uRoom` leads into the room's own frame; `uRoomSize` is half its width, half its length, the
 * height under its ridge and what a straight roof would lose for each metre aside, all zero while
 * there is none; `uRoomSag` is how far the real roof hangs under that line, as a share of its fall
 * (most half way down, nothing at the ridge and over the walls)
 */
export const ROOFED = /* glsl */ `
uniform mat4 uRoom;
uniform vec4 uRoomSize;
uniform float uRoomSag;
uniform float uIndoors;
bool roofed(vec3 p, float more) {
  if (uRoomSize.x <= 0.0) return false;
  vec3 q = (uRoom * vec4(p, 1.0)).xyz;
  float aside = abs(q.x);
  float under = uRoomSize.z - aside * uRoomSize.w * (1.0 + uRoomSag * (1.0 - aside / uRoomSize.x));
  return aside < uRoomSize.x + more && abs(q.z) < uRoomSize.y + more && q.y > 0.3 - more && q.y < under + more;
}
// The same for what stands open beside that room, the veranda and the store, 0..1: snow drifts in a
// little way over their open edges
float covered(vec3 p, float more) {
  if (uRoomSize.x <= 0.0) return 0.0;
  vec3 q = (uRoom * vec4(p, 1.0)).xyz;
  if (q.y < ${float(STORE.floor)} - more) return 0.0;
  if (q.x > ${float(DECK.x0)} - 0.4 - more && abs(q.z) < ${float(DECK.gable)} + more) {
    float eave = mix(${float(DECK.high)}, ${float(DECK.low)}, (q.x - ${float(DECK.x0)}) * ${float(1 / (DECK.x1 - DECK.x0))});
    if (q.y < 0.3 - more || q.y > eave - 0.04 + more) return 0.0;
    return 1.0 - smoothstep(${float(DECK.x1)} - 0.45, ${float(DECK.x1)} + 0.02, q.x - more);
  }
  if (q.x < ${float(STORE.x0)} - more || q.x > ${float(STORE.x1)} + more || q.z < ${float(STORE.z0)} - more || q.y > ${float(STORE.high)} + more) return 0.0;
  return 1.0 - smoothstep(${float(STORE.z1)} - 0.35, ${float(STORE.z1)}, q.z - more);
}
`;

export const GUST = /* glsl */ `
// How hard a gust that came in since seconds ago blows over a place, 0..1: it walks from the
// west bank to the east and is over any one place in a few seconds
float gustOver(vec2 xz, float since) {
  float here = since - (xz.x + ${float(-GUST_FROM)} + 3.0 * sin(xz.y * 0.21)) * ${GUST_CROSSING.toFixed(5)};
  if (since < 0.0 || here <= 0.0 || here >= ${GUST_LASTS.toFixed(1)}) return 0.0;
  float swell = sin(${(Math.PI / GUST_LASTS).toFixed(5)} * here);
  return swell * swell;
}
`;

/** Needs `uniform sampler2D tNoise` */
export const NOISE = /* glsl */ `
vec4 nz(vec2 uv) { return texture(tNoise, uv); }

// Share of the east bank's brush in a point's drawing: the two banks part along a line of the
// overview's sight, so pencil and brush meet in an upright seam
float brushAt(vec2 xz) {
  float across = (xz.x - ${float(VIEWPOINT.x)}) / max(${float(VIEWPOINT.z)} - xz.y, 12.0);
  float drift = (nz(xz * 0.013).r - 0.5) * 0.07;
  // Round the lake's east end the painted bank reaches further south
  float south = ${float(EAST_END.south)} * smoothstep(${float(EAST_END.from)}, ${float(EAST_END.to)}, xz.x);
  return smoothstep(${float(SEAM.from)}, ${float(SEAM.to)}, across + drift) *
         smoothstep(${float(SEAM.nearZ)}, ${float(SEAM.farZ)}, xz.y - south);
}
`;

export const FOLD = /* glsl */ `
// Where the sheet is folded and how steeply, for a direction so far to the right of the view's
// middle. fold: the slope and the distance straight ahead. The far shore does not run straight:
// from low down the east bank's reflection starts further off, where the water runs in under the
// bridge; from high above the fold keeps to the shore line itself. x: slope, y: distance
vec2 foldToward(vec2 fold, float right) {
  float steep = smoothstep(0.5, 1.2, fold.x);
  float from = fold.y + mix(24.0 * smoothstep(0.02, 0.15, right), 15.0 * smoothstep(-0.02, 0.17, right), steep);
  return vec2(mix(fold.x, fold.x * fold.y / from, steep), from);
}
`;

/** Needs `uniform sampler2D tHatch`, COMMON, NOISE, SKY and a uniform float uNight */
export const HAND = /* glsl */ `
// Pencil strokes on the page at an angle, as dense as the level asks for
float strokes(vec2 at, float angle, float level) {
  vec3 h = texture(tHatch, rot(angle) * at).rgb;
  float a = clamp(level * 3.0, 0.0, 1.0);
  float b = clamp(level * 3.0 - 1.0, 0.0, 1.0);
  float c = clamp(level * 3.0 - 2.0, 0.0, 1.0);
  return max(h.r * a, max(h.g * b, h.b * c));
}
`;

/** Needs HAND and SKY */
export const DRAWN_SKY = /* glsl */ `
// The sky as the hand lays it, one sheet over both banks: slanted strokes in the west that melt
// into a wash. The water shows the same sheet turned over. press, 0..1, is how much of the
// strokes is to be seen
vec3 drawnSky(vec3 dir, vec2 frag, float handed, float tooth, vec3 paper, float press) {
  float cloud;
  vec2 q = frag / 470.0;
  // The pencil builds its clouds out of slanted strokes; the brush lets them run
  float grain = strokes(q * 0.82, 0.68, 0.8) - 0.42 + (nz(rot(0.68) * frag * vec2(0.0011, 0.012)).a - 0.5) * 0.9;
  vec3 c = skyColor(dir, grain * (1.0 - handed) * press, handed, cloud);
  float lay = strokes(q, 0.7, 0.62) * 0.6 + strokes(q * 1.7, 0.62, 0.45) * 0.4;
  vec3 bare = mix(paper, c * 1.12 + 0.025, uNight);
  vec3 drawn = mix(mix(c, bare, 0.32), c * vec3(0.93, 0.94, 0.98), mix(0.55, clamp(lay * (0.7 + 0.6 * tooth), 0.0, 1.0), press));
  float pool = nz(frag / 620.0).g - 0.5;
  vec3 washed = mix(c, bare, 0.16 + 0.14 * pool) * (0.985 + 0.03 * tooth);
  return mix(drawn, washed, handed * 0.85);
}
`;

export const LIGHT_UNIFORMS = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunTint;
uniform vec3 uShadeTint;
uniform vec3 uGrade;
uniform float uNight;
uniform float uLampOn;
uniform vec4 uLampAt[${LAMPS}];
uniform vec4 uLampCol[${LAMPS}];
uniform vec3 uLampDir[${LAMPS}];
`;

/** Needs LIGHT_UNIFORMS and COMMON */
export const SHADE_ON = /* glsl */ `
// What the shade does to a colour. The sky's blue lies in it, but not on lime plaster, fired
// tiles and what stands in a lamplit room: they take their light in the shade from the dry grass and
// the larch boards before them and stay warm and pale. By night the blue is over everything
vec3 shadeOn(int surface) {
  if (surface != ${SURFACE.lime}) return uShadeTint;
  return mix(luma(uShadeTint) * vec3(2.12, 2.03, 1.9), uShadeTint, uNight * 0.7);
}

// Lamplight on a drawn colour: it is added to what is there. On lime amber over the night's lilac
// would come out pink; there it takes the lilac's place, by degrees, on the wall's own colour. By day
// it only ever makes the wall brighter
vec3 lampOn(int surface, vec3 there, vec3 drawn, vec3 own, vec3 lamp) {
  if (surface != ${SURFACE.lime}) return there + drawn * lamp;
  vec3 hue = lamp / max(max(lamp.r, max(lamp.g, lamp.b)), 0.0001);
  vec3 lit = own * mix(vec3(1.0), hue, mix(0.25, 0.66, uNight)) * mix(1.16, 1.26, uNight);
  return mix(there, mix(max(there, lit), lit, uNight), 1.0 - exp(-5.0 * luma(lamp)));
}
`;

export const LAMP_LIGHT = /* glsl */ `
// Warm light of the windows and lanterns on a point: near, and only on the side they face
vec3 lampLight(vec3 p, vec3 n) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) {
    float reach = uLampAt[i].w;
    // A negative halo marks daylight thrown back from a floor, not a lamp; one from two on a lamp
    // under the hill, that burns by day as well
    float on = uLampCol[i].a < 0.0 ? 1.0 - uNight : uLampCol[i].a >= 2.0 ? 1.0 : uLampOn;
    if (reach <= 0.0 || on < 0.01) continue;
    vec3 to = uLampAt[i].xyz - p;
    float d = length(to);
    if (d > reach) continue;
    to /= max(d, 0.001);
    float fall = 1.0 - d / reach;
    fall *= fall;
    float side = dot(uLampDir[i], uLampDir[i]) < 0.1 ? 1.0
      : smoothstep(-0.25, 0.45, dot(-to, uLampDir[i]));
    sum += uLampCol[i].rgb * (on * fall * side * (0.42 + 0.58 * max(dot(n, to), 0.0)));
  }
  return sum;
}

// The air about a lamp glows where the eye passes close to it
vec3 lampHalo(vec3 eye, vec3 dir, float dist) {
  vec3 sum = vec3(0.0);
  if (uLampOn < 0.01) return sum;
  for (int i = 0; i < ${LAMPS}; i++) {
    float halo = uLampCol[i].a >= 2.0 ? uLampCol[i].a - 2.0 : uLampCol[i].a;
    if (uLampAt[i].w <= 0.0 || halo <= 0.0) continue;
    vec3 to = uLampAt[i].xyz - eye;
    float along = dot(to, dir);
    // It ends a little before the lamp. A window's, which lies on the wide wall about it, fades out
    // there instead of ending in a line, and is gone two steps before the window: what stands there is
    // seen dark against the light
    bool window = dot(uLampDir[i], uLampDir[i]) > 0.1;
    if (along < 0.0 || along > dist + (window ? 3.5 : 1.5)) continue;
    if (window) {
      halo *= (1.0 - smoothstep(1.2, 3.5, along - dist)) * (1.0 - smoothstep(0.5, 1.5, dot(uLampDir[i], dir * dist - to)));
      if (halo <= 0.0) continue;
    }
    float off = length(to - dir * along) / (uLampAt[i].w * 0.62);
    // Right beside the eye it fades toward what lies behind: cut off there it would end in a line
    // across the whole picture
    halo *= smoothstep(0.0, uLampAt[i].w * 0.3, along);
    sum += uLampCol[i].rgb * halo * (0.62 * exp(-off * off * 4.5) + 0.38 * exp(-off * off * 1.2));
  }
  return sum * uLampOn;
}
`;

export const SKY_UNIFORMS = /* glsl */ `
uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uSkyLow;
uniform vec3 uCloudLit;
uniform vec3 uCloudWarm;
uniform vec3 uCloudShade;
uniform vec3 uMistCol;
uniform float uCloudy;
uniform vec3 uOrb;
uniform float uTime;
`;

export const SKY = /* glsl */ `
// How many of its stars the sky shows; whoever draws it stretched leaves them out
float starry = 1.0;

// How thick the cloud is at a place of the sky (x: azimuth, y: height, both in radians)
float cloudAt(vec2 q) {
  vec2 w = vec2(q.x + q.y * 1.15, q.y - q.x * 0.1);
  vec2 bend = (nz(w * vec2(0.7, 1.5) + 0.31).rg - 0.5) * vec2(0.24, 0.07);
  float big = nz((w + bend) * vec2(0.55, 3.1) + vec2(uTime * 0.0003, 0.13)).r;
  float small = nz((w + bend * 1.6) * vec2(1.7, 7.4) + vec2(uTime * 0.0005, 0.57)).g;
  return big * 0.66 + small * 0.34;
}

// The same all the way round: at the viewer's back, where the azimuth jumps from one end to the
// other, both ends run into each other
float cloudRound(vec2 q) {
  float d = cloudAt(q);
  float back = smoothstep(2.5, 3.14159, abs(q.x));
  if (back <= 0.0) return d;
  return mix(d, cloudAt(q - vec2(sign(q.x) * 6.28319, 0.0)), 0.5 * back);
}

// The sky: blue over cream over gold, long banks of cloud drifting across it on a slant.
// rag (about -0.5..0.5) frays the clouds' edges with the drawing hand's own strokes, soft lets
// them run out like a wash. cloud comes back as how much of the pixel is cloud
vec3 skyColor(vec3 dir, float rag, float soft, out float cloud) {
  float up = clamp(dir.y, 0.0, 1.0);
  vec2 q = vec2(atan(dir.x, -dir.z), up);
  float h = up / 0.27;
  vec3 c = mix(uSkyLow, uSkyMid, smoothstep(0.02, 0.34, h));
  c = mix(c, uSkyTop, smoothstep(0.26, 0.9, h));

  float d = cloudRound(q) + rag * 0.13;
  // Thin and flat over the horizon, broad above it, open sky at the top of the sheet
  float cover = mix(0.52, 0.485, smoothstep(0.08, 0.34, h)) + 0.1 * smoothstep(0.6, 1.25, h);
  cover -= 0.09 * uCloudy;
  cloud = smoothstep(cover - 0.05 * soft, cover + 0.1 + 0.1 * soft, d);
  // Lit from the upper left: the side the light meets is pale, the belly warm, then mauve
  float toLight = cloudRound(q + vec2(-0.022, 0.016));
  float lit = clamp(0.5 + (d - rag * 0.06 - toLight) * 6.0, 0.0, 1.0);
  vec3 body = mix(uCloudShade, uCloudWarm, smoothstep(0.05, 0.55, lit));
  body = mix(body, uCloudLit, smoothstep(0.45, 0.95, lit));
  // The banks nearer the horizon stand in the evening's gold
  body = mix(body, uCloudWarm, (1.0 - smoothstep(0.1, 0.5, h)) * 0.45);
  c = mix(c, body, cloud * 0.92);

  // The sun: a small pale disc in a wide warm glow
  float day = 1.0 - smoothstep(0.15, 0.6, uNight);
  if (day > 0.01) {
    float sd = distance(dir, uOrb);
    c = mix(c, vec3(1.0, 0.9, 0.66), day * (exp(-sd * 20.0) * 0.62 + exp(-sd * 6.0) * 0.16));
    float disc = (1.0 - smoothstep(0.0178, 0.0194, sd)) * day;
    c = mix(c, mix(vec3(1.0, 0.975, 0.86), uCloudWarm * 1.08, smoothstep(0.1, 0.0, dir.y) * 0.8), disc);
    // A drawn ring about it, as one would press the pencil round a coin
    c = mix(c, vec3(0.96, 0.68, 0.3), day * 0.42 * (1.0 - smoothstep(0.0, 0.0016, abs(sd - 0.0196))));
    cloud *= 1.0 - disc;
  }
  if (uNight > 0.01) {
    vec2 sa = vec2(q.x, q.y) * 74.0;
    vec4 s = cellHash(floor(sa));
    // Three sizes: many faint, some clear, a few bright
    float size = s.w > 0.94 ? 0.19 : (s.w > 0.68 ? 0.12 : 0.075);
    float speck = step(0.66, s.x) * (1.0 - smoothstep(size * 0.6, size, distance(fract(sa), 0.25 + 0.5 * s.yz)));
    // They hardly twinkle: a slow breath each, in its own time
    speck *= 0.93 + 0.07 * sin(uTime * (0.35 + 0.3 * s.y) + s.z * 40.0);
    c = mix(c, vec3(1.0, 0.97, 0.88), speck * starry * uNight * (1.0 - cloud * 0.9) * smoothstep(0.05, 0.3, h));
    float md = distance(dir, uOrb);
    c += vec3(0.5, 0.42, 0.26) * (1.0 - day) * (exp(-md * 26.0) * 0.6 + exp(-md * 8.0) * 0.16);
    float mare = 0.95 - 0.09 * smoothstep(0.45, 0.7, nz(dir.xy * 9.0).g);
    float disc = (1.0 - smoothstep(0.0185, 0.0198, md)) * (1.0 - day);
    c = mix(c, vec3(1.08, 1.04, 0.9) * mare, disc);
    // Thin cloud never quite covers it
    cloud *= 1.0 - disc;
  }
  return c;
}
`;

export const MIST = /* glsl */ `
// Mist that stands between the peaks: banks at fixed distances, each with a curling upper edge,
// so that they slide past one another as the eye moves. x: how much hides the point
const vec4 BANK_Z = vec4(-50.0, -104.0, -128.0, -165.0);
const vec4 BANK_TOP = vec4(1.3, 7.0, 10.0, 15.0);
float mistBanks(vec3 eye, vec3 dir, float dist) {
  float clear = 1.0;
  // From high above, banks standing upright would show their edges on the ground
  float level = 1.0 - smoothstep(0.1, 0.24, -dir.y);
  if (dir.z > -0.05 || level <= 0.0) return 0.0;
  for (int i = 0; i < 4; i++) {
    float t = (BANK_Z[i] - eye.z) / dir.z;
    if (t < 0.0 || t > dist) continue;
    vec3 q = eye + dir * t;
    float bank = smoothstep(0.02, 0.17, (q.x - ${float(VIEWPOINT.x)}) / (${float(VIEWPOINT.z)} - q.z));
    // Close to, a bank is only air
    bank *= smoothstep(22.0, 60.0, t);
    if (bank <= 0.0) continue;
    float k = 1.0 / (18.0 + float(i) * 9.0);
    float seed = float(i) * 0.37;
    float drift = uTime * (0.0035 - float(i) * 0.0006);
    float swell = nz(vec2(q.x * k * 0.5 + drift, seed)).r - 0.5;
    float curl = nz(vec2(q.x * k * 1.6 + drift * 1.7, q.y * k * 1.2 + seed)).g - 0.5;
    float top = BANK_TOP[i] * (1.0 + 1.35 * swell) + BANK_TOP[i] * 0.75 * curl;
    float thick = 1.0 - smoothstep(top - BANK_TOP[i] * 0.55, top + BANK_TOP[i] * 0.16, q.y);
    // Torn wisps above the bank
    float wisp = smoothstep(0.5, 0.72, nz(vec2(q.x * k * 0.55 - drift, q.y * k * 2.6 + seed * 2.0)).r) *
                 (1.0 - smoothstep(top + BANK_TOP[i], top + BANK_TOP[i] * 3.4, q.y));
    clear *= 1.0 - bank * max(thick * 0.88, wisp * 0.72);
  }
  return (1.0 - clear) * level;
}

// Mist on low ground under the peaks, for an eye that looks down on them
float mistBelow(vec3 dir, vec3 p, float dist) {
  float down = smoothstep(0.1, 0.24, -dir.y) * smoothstep(45.0, 100.0, dist);
  if (down <= 0.0) return 0.0;
  float east = smoothstep(-6.0, 14.0, p.x + (p.z + 60.0) * 0.12);
  float back = smoothstep(-46.0, -92.0, p.z);
  float curl = nz(p.xz * 0.011 + vec2(uTime * 0.002, 0.0)).r * 0.6 + nz(p.xz * 0.034).g * 0.4;
  float low = 1.0 - smoothstep(2.0, 13.0, p.y - (curl - 0.5) * 14.0);
  return down * east * back * low * smoothstep(0.24, 0.62, curl + back * 0.3) * 0.94;
}
`;
