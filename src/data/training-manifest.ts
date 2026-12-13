import type { TrainingText } from "@/data/training-sessions";
import raw from "../training/manifest.json";

/**
 * The manifest the scientific-training build writes next to the follow-along pages
 * (`docs/app/follow/build.py --site`): the shared runtime, every session with its week-1 dose, the
 * exercise names and muscles, and the four-week venue plans. The room reads the plans from here;
 * the session cards stay hand-written (training-sessions.ts) and a unit test keeps them in step.
 */
export interface ManifestItem {
  ex: string;
  sets: number;
  reps?: number;
  hold?: number;
}

export interface ManifestSession {
  id: string;
  slug: string;
  theme: TrainingText;
  label: TrainingText;
  minutes: number;
  items: ManifestItem[];
}

export interface PlanWeek {
  focus: TrainingText;
  /** session ids, as in ManifestSession.id */
  sessions: string[];
  note: TrainingText;
}

export interface VenuePlan {
  id: string;
  title: TrainingText;
  intro: TrainingText;
  weeks: PlanWeek[];
}

export interface TrainingManifest {
  runtime: { js: string; css: string };
  sessions: ManifestSession[];
  plans: VenuePlan[];
}

export const TRAINING_MANIFEST: TrainingManifest = raw as TrainingManifest;

/** The four-week plan with this id ([plan.<id>] in strength.toml) */
export function venuePlan(id: string): VenuePlan | undefined {
  return TRAINING_MANIFEST.plans.find((p) => p.id === id);
}

/** A session's theme name, for the plan's session chips */
export function sessionTheme(id: string): TrainingText | undefined {
  return TRAINING_MANIFEST.sessions.find((s) => s.id === id)?.theme;
}
