import type { TrainingText } from "@/data/training-sessions";
import { TRAINING_MANIFEST } from "@/data/training-manifest";
import { MUSCLE_MAP, TRAINING_MOVES } from "@/data/training-moves";

/**
 * The iron gym's weekly splits ([split.*] in the planner's strength.toml, via the manifest): which
 * muscle-group sessions go on which training day. The weekly-sets table counts, for each muscle
 * group, the sets of every move that targets it (its main muscle), over all the days of a split;
 * the sets a group only helps in are not counted.
 */
export interface SplitDay {
  label: TrainingText;
  /** session ids, as in the manifest */
  sessions: string[];
}

export interface TrainingSplit {
  id: string;
  title: TrainingText;
  intro: TrainingText;
  days: SplitDay[];
}

const RAW = TRAINING_MANIFEST as unknown as { splits?: TrainingSplit[] };

export const TRAINING_SPLITS: TrainingSplit[] = RAW.splits ?? [];

const GROUPS_OF = new Map(TRAINING_MOVES.map((m) => [m.id, m.groups]));

/** Muscle group id → the sets a split gives it in a week (direct sets only) */
export function weeklySets(split: TrainingSplit): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(MUSCLE_MAP.groups.map((g) => [g.id, 0]));
  for (const day of split.days) {
    for (const id of day.sessions) {
      const session = TRAINING_MANIFEST.sessions.find((s) => s.id === id);
      for (const item of session?.items ?? []) {
        for (const group of GROUPS_OF.get(item.ex) ?? []) out[group] += item.sets;
      }
    }
  }
  return out;
}
