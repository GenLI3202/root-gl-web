import type { TrainingText } from "@/data/training-sessions";
import raw from "../training/manifest.json";

/**
 * The manifest the scientific-training build writes next to the follow-along pages
 * (`docs/app/follow/build.py --site`): the shared runtime, every session with its week-1 dose, the
 * exercise names and muscles (and the planner's four-week venue plans, which the room does not
 * show). The session cards stay hand-written (training-sessions.ts) and a unit test keeps them in step.
 * `minutes` is the time the plan gives a session; what a visitor reads is worked out from the sets and rests as well.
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

export interface TrainingManifest {
  runtime: { js: string; css: string };
  sessions: ManifestSession[];
}

export const TRAINING_MANIFEST: TrainingManifest = raw as TrainingManifest;

/** A session's theme name, for the log's entries */
export function sessionTheme(id: string): TrainingText | undefined {
  return TRAINING_MANIFEST.sessions.find((s) => s.id === id)?.theme;
}
