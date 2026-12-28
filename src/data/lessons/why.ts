import type { TrainingText } from "@/data/training-sessions";

/**
 * Why a lesson is there, told before how the move is done. Both courses write it the same way; a
 * lesson that has it opens in three acts (LessonActs.astro): why, how, try.
 */
export interface LessonWhy<Kind extends string = string> {
  /** what the lesson is good for, from one short list for the whole course */
  kind: Kind;
  /** what the picture shows beside the thing to try: the step that looks as it should. Without it, the whole move */
  works?: { scene: string; beat: string };
  /** why one needs it, in a sentence or two beside the picture; it stands by itself where nothing plays */
  text: TrainingText;
  /**
   * The same told in the picture, sentence by sentence: what one meets, what one does by habit, where that
   * goes wrong, what the lesson brings. One for each shot of the engine's docs/app/lesson/whys/, which also
   * points at what it speaks of; none in a lesson without a picture
   */
  told?: TrainingText[];
  /** how one knows that one has it: the caption beside the thing to try */
  sure: TrainingText;
  /** the climbs or slopes it helps on, in a few words */
  helps: TrainingText;
  /** the same climbs or slopes, told properly */
  when: TrainingText;
  /** the lesson this one builds on, and what that one could not solve; the first of its kind has none */
  after?: { lesson: string; text: TrainingText };
  /** which of the lesson's drills to begin with, when it is not the first */
  start?: number;
  /** the one warning that always stays in sight */
  care: TrainingText;
}
