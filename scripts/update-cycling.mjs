// Daily Strava sync for the Hobbies → Cycling page.
//
// Pulls every ride from the Strava API and writes two files:
//   src/data/cycling.json            one record per ride (date, km, elevation, moving seconds),
//                                    read at build time for the stats and charts
//   public/data/cycling-routes.json  simplified GPS tracks of outdoor rides, fetched by the
//                                    route map in the browser
// No names, descriptions, or place names are written, and nothing from activities set to "Only
// You" is published; when the token can read them (activity:read_all), their ends still count
// toward the frequent places. Frequent start and end places are kept out of the routes by hiding
// whole cells of a fixed grid around them (src/utils/ride-privacy.mjs, described in
// docs/strava-sync.md); an end anywhere else loses 500 m. The optional STRAVA_PRIVACY_ZONE
// hides the whole cells around one more point. The rides file is written on every run; the
// routes file only on day ROUTES_DAY_OF_MONTH of each month (UTC) or when PUBLISH_ROUTES=1, so
// a month's routes reach the public history together. A commit of changed files is enough to
// redeploy.
// Invoked by .github/workflows/cycling-update.yml, or locally with `npm run update:cycling`.
//
// Required env:
//   STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET — from https://www.strava.com/settings/api
//   STRAVA_REFRESH_TOKEN — from `npm run authorize:strava` (scope activity:read or
//                          activity:read_all; the token shown on the API settings page
//                          has scope "read" only and cannot list activities)
// Optional env:
//   STRAVA_TOKEN_OUT     — file that receives the new refresh token when Strava replaces it
//   PUBLISH_ROUTES       — "1" writes the routes file on any day (a manual run in CI)
//   STRAVA_PRIVACY_ZONE  — "lat,lon,radiusMeters"; the block of whole grid cells around the
//                          point that reaches past that radius is hidden like a frequent
//                          place (repository secret in CI)

import fs from "node:fs";
import path from "node:path";
import { decodePolyline } from "../src/utils/polyline.mjs";
import { publishRoutes } from "../src/utils/ride-privacy.mjs";

const TOKEN_URL = "https://www.strava.com/oauth/token";
const ACTIVITIES_URL = "https://www.strava.com/api/v3/athlete/activities";
const PER_PAGE = 200;
// Human-powered riding, indoor sessions included. E-bike rides are left out.
const RIDE_TYPES = new Set(["Ride", "GravelRide", "MountainBikeRide", "VirtualRide"]);
// Shorter recordings are accidental starts and GPS glitches
const MIN_METERS = 1000;
const OUT_PATH = path.join(process.cwd(), "src/data/cycling.json");
const ROUTES_PATH = path.join(process.cwd(), "public/data/cycling-routes.json");
// The day of the month (UTC) on which the routes file is written: a ride and its route must not
// reach the public history in the same daily commit, where the two could be paired
const ROUTES_DAY_OF_MONTH = 1;
// Outdoor riding only: virtual rides draw game worlds, trainer rides have no track
const ROUTE_TYPES = new Set(["Ride", "GravelRide", "MountainBikeRide"]);

const {
  STRAVA_CLIENT_ID,
  STRAVA_CLIENT_SECRET,
  STRAVA_REFRESH_TOKEN,
  STRAVA_TOKEN_OUT,
  STRAVA_PRIVACY_ZONE,
  PUBLISH_ROUTES,
} = process.env;
if (!STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !STRAVA_REFRESH_TOKEN) {
  console.error(
    "STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET and STRAVA_REFRESH_TOKEN must be set. " +
      "Add them as repository secrets (see docs/strava-sync.md)."
  );
  process.exit(1);
}

async function getAccessToken() {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: STRAVA_REFRESH_TOKEN,
    }),
  });
  if (!res.ok) throw new Error(`token refresh: HTTP ${res.status} ${await res.text()}`);
  const data = await res.json();

  // Strava invalidates the old refresh token as soon as it hands out a different one
  if (data.refresh_token && data.refresh_token !== STRAVA_REFRESH_TOKEN) {
    console.log(`::add-mask::${data.refresh_token}`);
    if (STRAVA_TOKEN_OUT) {
      fs.writeFileSync(STRAVA_TOKEN_OUT, data.refresh_token, { mode: 0o600 });
      console.log("Strava issued a new refresh token; saved it for the workflow to store.");
    } else {
      console.warn(
        "::warning::Strava issued a new refresh token and the old one is now invalid. " +
          "Run `npm run authorize:strava` again and update STRAVA_REFRESH_TOKEN."
      );
    }
  }
  return data.access_token;
}

async function fetchActivities(accessToken) {
  const activities = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${ACTIVITIES_URL}?per_page=${PER_PAGE}&page=${page}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      const hint =
        res.status === 401
          ? " (the refresh token needs scope activity:read or activity:read_all)"
          : "";
      throw new Error(`activities page ${page}: HTTP ${res.status}${hint} ${await res.text()}`);
    }
    const batch = await res.json();
    activities.push(...batch);
    if (batch.length < PER_PAGE) return activities;
  }
}

/** Strava activity → compact ride record, or null when it does not count */
function toRide(activity) {
  if (!RIDE_TYPES.has(activity.sport_type ?? activity.type)) return null;
  if ((activity.distance ?? 0) < MIN_METERS) return null;
  return {
    // "Only You": left out of the stats and routes, but its ends count toward the anchors
    shown: !activity.private && activity.visibility !== "only_me",
    // start_date_local is wall-clock time at the start, stamped with a misleading "Z"
    start: activity.start_date_local,
    d: activity.start_date_local.slice(0, 10),
    km: Math.round(activity.distance / 100) / 10,
    m: Math.round(activity.total_elevation_gain ?? 0),
    s: activity.moving_time ?? 0,
  };
}

/** "lat,lon,radius" → { lat, lon, radius }, or null when unset */
function parseZone(value) {
  if (!value) return null;
  const [lat, lon, radius] = value.split(",").map(Number);
  if (![lat, lon, radius].every(Number.isFinite) || radius <= 0) {
    console.error('STRAVA_PRIVACY_ZONE must look like "lat,lon,meters", three numbers.');
    process.exit(1);
  }
  return { lat, lon, radius };
}

const zone = parseZone(STRAVA_PRIVACY_ZONE);

/** Outdoor ride → its track as recorded (the hiding sees to its ends); null without one */
function toTrack(activity, ride) {
  if (!ROUTE_TYPES.has(activity.sport_type ?? activity.type) || activity.trainer) return null;
  const encoded = activity.map?.summary_polyline;
  if (!encoded) return null;
  const points = decodePolyline(encoded);
  if (points.length < 2) return null;
  return { d: ride.d, km: ride.km, pieces: [points], publish: ride.shown };
}

/** One record per line keeps the daily diff down to the new rides */
function toJson(key, records) {
  const lines = records.map((r) => `    ${JSON.stringify(r)}`).join(",\n");
  return `{\n  "${key}": [${records.length ? `\n${lines}\n  ` : ""}]\n}\n`;
}

function writeIfChanged(file, json) {
  const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (json === before) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, json);
  return true;
}

const previous = fs.existsSync(OUT_PATH) ? fs.readFileSync(OUT_PATH, "utf8") : null;
const previousCount = previous ? JSON.parse(previous).rides?.length ?? 0 : 0;

const accessToken = await getAccessToken();
const activities = await fetchActivities(accessToken);
const entries = activities
  .map((activity) => ({ activity, ride: toRide(activity) }))
  .filter((entry) => entry.ride)
  .sort((a, b) => a.ride.start.localeCompare(b.ride.start));
const rides = entries
  .filter((entry) => entry.ride.shown)
  .map(({ ride: { d, km, m, s } }) => ({ d, km, m, s }));
const tracks = entries.map(({ activity, ride }) => toTrack(activity, ride)).filter(Boolean);
const routesDay = new Date().getUTCDate() === ROUTES_DAY_OF_MONTH || PUBLISH_ROUTES === "1";
// The tracks go in the order the rides began, which the hiding needs; they come out in another
const routes = routesDay ? publishRoutes(tracks, { zone }) : null;

// An empty answer for an athlete who had rides means the call went wrong, not that rides vanished
if (rides.length === 0 && previousCount > 0) {
  console.error("Strava returned no rides; keeping the existing data.");
  process.exit(1);
}

const ridesChanged = writeIfChanged(OUT_PATH, toJson("rides", rides));
const routesChanged = routes !== null && writeIfChanged(ROUTES_PATH, toJson("routes", routes));
if (!ridesChanged && !routesChanged) {
  console.log("Cycling data unchanged.");
} else {
  const km = rides.reduce((sum, r) => sum + r.km, 0);
  console.log(
    `Wrote ${ridesChanged ? `${rides.length} rides (${Math.round(km)} km total)` : "no rides"}` +
      ` and ${routesChanged ? `${routes.length} routes` : "no routes"}` +
      ` from ${activities.length} activities.`
  );
}
if (routes === null) console.log(`Routes are written on day ${ROUTES_DAY_OF_MONTH} of the month.`);
