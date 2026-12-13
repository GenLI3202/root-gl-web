import { ALL_SESSIONS, type TrainingText, type TrainingSession, type TrainingVenueKey } from "@/data/training-sessions";
import { TRAINING_MANIFEST } from "@/data/training-manifest";

/**
 * The move library and the muscle atlas, read from the manifest the scientific-training build
 * writes (`docs/app/follow/build.py --site`): every move in the follow-along library with its
 * muscles, the map regions they light, its cue, the mistakes it can show and its sources, plus the
 * front/back muscle map itself (docs/app/follow/src/muscles.json). Which venues a move belongs to
 * and how hard it is come from the session cards that use it (training-sessions.ts).
 */

/** One region of the front/back muscle map; each path draws the figure's left half in a 100 × 220 box */
export interface MuscleRegion {
  id: string;
  group: string;
  zh: string;
  en: string;
  de: string;
  front?: string;
  back?: string;
}

export interface MuscleGroup {
  id: string;
  zh: string;
  en: string;
  de: string;
}

export interface MuscleMapShape {
  box: [number, number];
  outline: string;
  head: [number, number, number];
  groups: MuscleGroup[];
  regions: MuscleRegion[];
}

export interface MoveRegions {
  main: string[];
  also: string[];
}

interface ManifestExercise {
  name: TrainingText;
  muscles: TrainingText[];
  regions: MoveRegions;
  equipment: string[];
  cue: TrainingText;
  src: TrainingText;
  phases: TrainingText[];
  mistakes: TrainingText[];
  refs: string[];
}

interface MovesManifest {
  exercises: Record<string, ManifestExercise>;
  muscleMap: MuscleMapShape;
  refs: Record<string, string>;
}

export interface MoveSessionLink {
  id: string;
  name: TrainingText;
  href?: string;
}

export interface TrainingMove {
  id: string;
  /** URL segment under /training/moves/ */
  slug: string;
  name: TrainingText;
  /** the first muscle the move lists is its main one; the rest help */
  muscles: { main: TrainingText | undefined; also: TrainingText[] };
  regions: MoveRegions;
  /** muscle groups of the main regions (MuscleGroup ids) */
  groups: string[];
  equipment: string[];
  venues: TrainingVenueKey[];
  /** the easiest session that uses it (1 easy … 4 hard); none for a move no session uses yet */
  level?: TrainingSession["level"];
  sessions: MoveSessionLink[];
  cue: TrainingText;
  /** the phases the move page's preview loops through, in order; none for a hold */
  phases: TrainingText[];
  mistakes: TrainingText[];
  src: TrainingText;
  refs: string[];
}

const MANIFEST = TRAINING_MANIFEST as unknown as typeof TRAINING_MANIFEST & MovesManifest;

export const MUSCLE_MAP: MuscleMapShape = MANIFEST.muscleMap;

/** Reference id (R12) → the reference as HTML, for the move pages' source lists */
export const MOVE_REFS: Record<string, string> = MANIFEST.refs;

/** What the follow-along planner calls each piece of kit (strength.toml), as the library shows it */
export const EQUIPMENT: Record<string, TrainingText> = {
  none: { zh: "徒手", en: "Bodyweight", de: "Ohne Geräte" },
  dumbbell: { zh: "哑铃", en: "Dumbbells", de: "Kurzhanteln" },
  bar: { zh: "单杠", en: "Pull-up bar", de: "Klimmzugstange" },
  hangboard: { zh: "指力板", en: "Fingerboard", de: "Griffbrett" },
  box: { zh: "跳箱或台阶", en: "Box or step", de: "Box oder Stufe" },
  bands: { zh: "弹力带", en: "Band", de: "Widerstandsband" },
  parallettes: { zh: "俯卧撑架", en: "Parallettes", de: "Liegestützgriffe" },
  slant: { zh: "斜板", en: "Slant board", de: "Schrägbrett" },
  ball: { zh: "药球", en: "Medicine ball", de: "Medizinball" },
  barbell: { zh: "杠铃", en: "Barbell", de: "Langhantel" },
  plates: { zh: "杠铃片", en: "Plates", de: "Hantelscheiben" },
  rack: { zh: "深蹲架", en: "Squat rack", de: "Kniebeugenständer" },
  bench: { zh: "卧推凳", en: "Bench", de: "Hantelbank" },
  cable: { zh: "绳索器械", en: "Cable machine", de: "Kabelzug" },
  dip: { zh: "双杠", en: "Dip bars", de: "Barren" },
  abwheel: { zh: "健腹轮", en: "Ab wheel", de: "Bauchroller" },
  roman: { zh: "罗马椅", en: "Back-extension bench", de: "Hyperextension-Bank" },
};

export function moveSlug(id: string): string {
  return id.toLowerCase().replace(/_/g, "-");
}

/** The venues a session card belongs to: the sports it serves */
function sessionVenues(session: TrainingSession): TrainingVenueKey[] {
  return session.sports;
}

/** Where a move sorts: by its first main group, in the map's group order; moves with none last */
function groupRank(move: TrainingMove): number {
  const i = MUSCLE_MAP.groups.findIndex((g) => g.id === move.groups[0]);
  return i < 0 ? MUSCLE_MAP.groups.length : i;
}

function buildMoves(): TrainingMove[] {
  const regionGroup = new Map(MUSCLE_MAP.regions.map((r) => [r.id, r.group]));
  const usedBy = new Map<string, TrainingSession[]>();
  for (const card of ALL_SESSIONS) {
    const items = TRAINING_MANIFEST.sessions.find((s) => s.id === card.id)?.items ?? [];
    for (const { ex } of items) usedBy.set(ex, [...(usedBy.get(ex) ?? []), card]);
  }
  return Object.entries(MANIFEST.exercises)
    .map(([id, ex]) => {
      const cards = [...new Map((usedBy.get(id) ?? []).map((c) => [c.id, c])).values()];
      const levels = cards.map((c) => c.level);
      return {
        id,
        slug: moveSlug(id),
        name: ex.name,
        muscles: { main: ex.muscles[0], also: ex.muscles.slice(1) },
        regions: ex.regions,
        groups: [...new Set(ex.regions.main.map((r) => regionGroup.get(r)).filter((g): g is string => !!g))],
        equipment: ex.equipment.length ? ex.equipment : ["none"],
        venues: [...new Set(cards.flatMap(sessionVenues))],
        level: levels.length ? (Math.min(...levels) as TrainingSession["level"]) : undefined,
        sessions: cards.map((c) => ({ id: c.id, name: c.name, href: c.href })),
        cue: ex.cue,
        phases: ex.phases,
        mistakes: ex.mistakes,
        src: ex.src,
        refs: ex.refs,
      };
    })
    .sort((a, b) => groupRank(a) - groupRank(b) || a.id.localeCompare(b.id));
}

/** Every move in the follow-along library, grouped by its main muscle group */
export const TRAINING_MOVES: TrainingMove[] = buildMoves();

/** Moves that work a map region: those it is the main target of first, then those it helps in */
export function movesForRegion(region: string): { main: TrainingMove[]; also: TrainingMove[] } {
  return {
    main: TRAINING_MOVES.filter((m) => m.regions.main.includes(region)),
    also: TRAINING_MOVES.filter((m) => m.regions.also.includes(region)),
  };
}
