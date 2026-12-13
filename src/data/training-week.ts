import type { TrainingSport, TrainingText } from "@/data/training-sessions";
import { ALL_SESSIONS } from "@/data/training-sessions";
import { TRAINING_MANIFEST, sessionTheme } from "@/data/training-manifest";
import { TRAINING_SPLITS } from "@/data/training-splits";
import type { WeekArrangement } from "@/data/training-log";

/**
 * The week planner's arrangements, by how many days a week the visitor can train. An iron-gym split
 * is one week of training days that repeats, two sessions a day. A venue's four-week plan goes week
 * by week: each week is a list of sessions placed as its note says (the warm-up before each climb
 * or game, the rest on two strength days), and the plan ends after week 4. Either way the planner
 * walks through units (a day of a split, a week of a plan); today's session is the first one of the
 * current unit not yet done, so the room can start it with one tap. The iron gym's four-week plan
 * sets loads over a split rather than a schedule, so it is not one of the arrangements.
 */
export interface PlannerDay {
  label: TrainingText;
  /** how a week's sessions fit around climbing or games (plans only) */
  note?: TrainingText;
  sessions: { id: string; name: TrainingText; href: string }[];
}

export interface PlannerArrangement extends WeekArrangement {
  kind: "split" | "plan";
  venue: TrainingSport;
  title: TrainingText;
  intro: TrainingText;
  /** fewest and most training days in a week */
  daysPerWeek: [number, number];
  /** the units in order (the days of a split, the weeks of a plan), for display */
  units: PlannerDay[];
}

const HREF = new Map(
  ALL_SESSIONS.filter((s) => s.href).map((s) => [s.id, s.href!]),
);
/** The venue plans the planner offers, with their days a week as each plan's intro lays them out: climbing twice
    plus two strength days; one or two games plus two strength days */
const PLAN_DAYS: Record<
  string,
  { venue: TrainingSport; days: [number, number] }
> = {
  ROCK: { venue: "bouldering", days: [4, 4] },
  COURT: { venue: "basketball", days: [3, 4] },
};

function session(id: string): PlannerDay["sessions"][number] {
  const href = HREF.get(id);
  if (!href) throw new Error(`week planner: no page for session ${id}`);
  return { id, name: sessionTheme(id) ?? { zh: id, en: id, de: id }, href };
}

function plannerDay(label: TrainingText, ids: string[]): PlannerDay {
  return { label, sessions: ids.map(session) };
}

const splits: PlannerArrangement[] = TRAINING_SPLITS.map((s) => ({
  id: s.id,
  kind: "split",
  venue: "iron",
  title: s.title,
  intro: s.intro,
  daysPerWeek: [s.days.length, s.days.length],
  loop: true,
  weeks: [s.days.map((d) => d.sessions)],
  units: s.days.map((d) => plannerDay(d.label, d.sessions)),
}));

const plans: PlannerArrangement[] = TRAINING_MANIFEST.plans
  .filter((p) => p.id in PLAN_DAYS)
  .map((p) => ({
    id: p.id,
    kind: "plan",
    venue: PLAN_DAYS[p.id].venue,
    title: p.title,
    intro: p.intro,
    daysPerWeek: PLAN_DAYS[p.id].days,
    loop: false,
    weeks: p.weeks.map((w) => [w.sessions]),
    units: p.weeks.map((w, wi) => ({
      ...plannerDay(
        {
          zh: `第 ${wi + 1} 周 · ${w.focus.zh}`,
          en: `Week ${wi + 1} · ${w.focus.en}`,
          de: `Woche ${wi + 1} · ${w.focus.de}`,
        },
        w.sessions,
      ),
      note: w.note,
    })),
  }));

/** Every arrangement, fewest days first */
export const WEEK_ARRANGEMENTS: PlannerArrangement[] = [
  ...splits,
  ...plans,
].sort(
  (a, b) =>
    a.daysPerWeek[0] - b.daysPerWeek[0] || a.daysPerWeek[1] - b.daysPerWeek[1],
);

/** The day counts the planner offers */
export const DAY_CHOICES = [2, 3, 4] as const;

/** Whether an arrangement fits a number of training days a week */
export function fits(
  a: Pick<PlannerArrangement, "daysPerWeek">,
  days: number,
): boolean {
  return a.daysPerWeek[0] <= days && days <= a.daysPerWeek[1];
}
