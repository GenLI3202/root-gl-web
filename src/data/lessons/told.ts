import type { TrainingText } from "@/data/training-sessions";
import type { LessonWhy } from "./why";

/**
 * What a lesson says inside its picture. Each caption is one short sentence, read in one look: at most
 * 18 signs in Chinese, two lines on a phone in English and German (tests/unit/training/told.test.ts).
 * How long each stands is worked out by the player from its length (docs/app/lesson/player.js in the
 * engine repo).
 */
export interface SceneCaptions {
  /** by step */
  steps: Record<string, TrainingText>;
  /** by mistake: what is wrong, then the cure */
  slips?: Record<string, [TrainingText, TrainingText]>;
  /** by mistake: the engine's name of the picture that shows this cure, where it is not the usual one (docs/app/lesson/cures/) */
  cures?: Record<string, string>;
}

/** A lesson told: why one needs it, and its captions */
export interface LessonStory<Kind extends string = string> {
  why: LessonWhy<Kind>;
  /** by the scene's name in the engine */
  captions: Record<string, SceneCaptions>;
}

const list = (x: TrainingText): string[] => [x.zh, x.en, x.de];
const each = <A, B>(all: Record<string, A>, f: (a: A) => B): Record<string, B> => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, f(v)]));

const LABELS = {
  why: { zh: "难在哪", en: "The problem", de: "Das Problem" },
  sure: { zh: "这样就算会了", en: "You have got it when", de: "Woran du es merkst" },
};

/** The captions of one scene as the player takes them; the first scene also brings the two of the acts around it */
export function captionsOf(lesson: LessonStory, scene: string, first: boolean): Record<string, unknown> {
  const own = lesson.captions[scene];
  if (!own) return {};
  const { why } = lesson;
  return {
    caps: each(own.steps, list),
    slips: each(own.slips ?? {}, (pair) => pair.map(list)),
    ...(own.cures && { cures: own.cures }),
    ...(first && {
      asides: {
        why: { label: list(LABELS.why), text: list(why.stuck), at: why.at },
        sure: { label: list(LABELS.sure), text: list(why.sure) },
      },
    }),
  };
}
