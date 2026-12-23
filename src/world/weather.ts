/**
 * The valley's weather is Munich's, read from Open-Meteo's public forecast service. The
 * request carries the city's coordinates and nothing about the visitor. When it fails, or
 * before it answers, the sky is clear. No three.js here.
 */

export type Sky = "clear" | "fog" | "rain" | "snow";

export const SKIES: readonly Sky[] = ["clear", "fog", "rain", "snow"];

export interface Weather {
  sky: Sky;
  /** Share of the sky under cloud, 0..1 */
  cloud: number;
  /** Air temperature in degrees Celsius, when known */
  celsius?: number;
  /** Wind along the valley's west-east axis in m/s: positive blows toward the east */
  wind: number;
  /** How hard it rains, 0..1, when it does; a steady rain when left out */
  rain?: number;
}

export const FAIR: Weather = { sky: "clear", cloud: 0.25, wind: 0.6 };

/** What the picture does for a weather, each 0..1 (wind in m/s) */
export interface WeatherLook {
  fog: number;
  /** Flakes in the air */
  snow: number;
  /** Snow lying on whatever faces the sky */
  cover: number;
  rain: number;
  cloudy: number;
  wind: number;
}

/**
 * WMO weather interpretation codes, as Open-Meteo reports them: 45 and 48 are fog, 51 to 67
 * and 80 to 82 drizzle, rain and showers, 71 to 77 and 85 to 86 snow, 95 and up thunderstorms.
 */
export function skyForCode(code: number): Sky {
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "rain";
  return "clear";
}

/** A drizzle, a steady rain and a downpour, 0..1 */
const DRIZZLE = 0.5;
const STEADY = 0.8;
const DOWNPOUR = 1;

/** How hard it rains by the same codes: slight ones, moderate ones, heavy ones and thunderstorms */
export function rainForCode(code: number): number {
  if ([51, 53, 56, 61, 66, 80].includes(code)) return DRIZZLE;
  if (code === 65 || code === 67 || code === 82 || code >= 95) return DOWNPOUR;
  return STEADY;
}

/**
 * The strokes of the rain on the sheet: two layers of cells, in CSS pixels, a `share` of which
 * holds a stroke when it pours. Few, short and thin: one is to know that it rains, and to see the
 * valley
 */
export const RAIN_LAYERS = [
  { wide: 27, tall: 46, share: 0.27, speed: 7.5, faint: 1 },
  { wide: 41, tall: 64, share: 0.25, speed: 5.8, faint: 0.8 },
] as const;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** Open-Meteo's `current` block for the fields asked for in `WEATHER_URL` */
export interface CurrentReport {
  temperature_2m?: number;
  weather_code?: number;
  cloud_cover?: number;
  wind_speed_10m?: number;
  wind_direction_10m?: number;
}

export function weatherFromReport(report: CurrentReport): Weather {
  const speed = report.wind_speed_10m ?? 2;
  // The direction is where the wind comes from, clockwise from north: 270 blows eastward
  const from = ((report.wind_direction_10m ?? 270) * Math.PI) / 180;
  return {
    sky: skyForCode(report.weather_code ?? 0),
    cloud: clamp01((report.cloud_cover ?? 25) / 100),
    celsius: report.temperature_2m,
    wind: -Math.sin(from) * Math.min(speed, 12),
    rain: rainForCode(report.weather_code ?? 0),
  };
}

export function weatherLook(weather: Weather): WeatherLook {
  const wind = Math.max(-3, Math.min(3, weather.wind * 0.4));
  switch (weather.sky) {
    case "fog":
      // A thin morning mist: both banks keep their colours, the far ones a little paler
      return { fog: 0.34, snow: 0, cover: 0, rain: 0, cloudy: 0.55, wind };
    case "rain":
      return { fog: 0.22, snow: 0, cover: 0, rain: weather.rain ?? STEADY, cloudy: 1, wind };
    case "snow":
      return { fog: 0.3, snow: 0.9, cover: 1, rain: 0, cloudy: 1, wind };
    case "clear":
      return { fog: 0, snow: 0, cover: 0, rain: 0, cloudy: weather.cloud * 0.7, wind };
  }
}

export const CALM: WeatherLook = weatherLook(FAIR);

/** Part of the way from one look to another */
export function blendLooks(from: WeatherLook, to: WeatherLook, t: number): WeatherLook {
  const mix = (a: number, b: number): number => a + (b - a) * t;
  return {
    fog: mix(from.fog, to.fog),
    snow: mix(from.snow, to.snow),
    cover: mix(from.cover, to.cover),
    rain: mix(from.rain, to.rain),
    cloudy: mix(from.cloudy, to.cloudy),
    wind: mix(from.wind, to.wind),
  };
}

export function isSky(value: string | null | undefined): value is Sky {
  return SKIES.includes(value as Sky);
}

/** `?weather=snow` in an address asks for a weather outright; `undefined` when it names none */
export function weatherFromAddress(search: string): Weather | undefined {
  const asked = new URLSearchParams(search).get("weather");
  if (!isSky(asked)) return undefined;
  const celsius = asked === "snow" ? -3 : 9;
  return { sky: asked, cloud: asked === "clear" ? 0.2 : 1, celsius, wind: 1.5 };
}

/** Munich, to two decimals: the whole of what the request says */
export const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=48.14&longitude=11.58" +
  "&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m" +
  "&wind_speed_unit=ms";

const CACHE_KEY = "world-weather";
const CACHE_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 4000;

interface Cached {
  at: number;
  weather: Weather;
}

function readCache(): Weather | undefined {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return undefined;
    const cached = JSON.parse(raw) as Partial<Cached>;
    if (typeof cached.at !== "number" || Date.now() - cached.at > CACHE_MS) return undefined;
    return cached.weather && isSky(cached.weather.sky) ? cached.weather : undefined;
  } catch {
    // Storage switched off, or something else's value under the key: ask again
    return undefined;
  }
}

/**
 * Munich's weather now. Asked at most once in half an hour per tab; any failure (offline, a
 * slow answer, a blocked request) gives fair weather.
 */
export async function fetchWeather(): Promise<Weather> {
  const cached = readCache();
  if (cached) return cached;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(WEATHER_URL, {
      signal: abort.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) return FAIR;
    const body = (await response.json()) as { current?: CurrentReport };
    if (!body.current) return FAIR;
    const weather = weatherFromReport(body.current);
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), weather }));
    } catch {
      // No storage: the next page asks again
    }
    return weather;
  } catch {
    return FAIR;
  } finally {
    clearTimeout(timer);
  }
}
