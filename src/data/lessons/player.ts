import type { LessonStory } from "./told";

/**
 * What the lesson player brings to the site: src/training/<course>.json, written by the engine repo's
 * docs/app/lesson/pack.py. The course's script comes with every lesson; what only the lessons of one
 * branch need is in a pack, a second script that only their pages load.
 */
export interface Player {
  runtime: { js: string; css: string };
  packs: Record<string, { js: string; scenes: string[]; whys: string[] }>;
  /** a still of every scene */
  pictures: Record<string, string>;
  /** the shots of every lesson's why: how many seconds each moves */
  whys: Record<string, string>;
}

interface Drafted {
  id: string;
  parts?: { scene: string; steps?: { id: string }[]; mistakes?: { id?: string }[] }[];
  /** the drawing on its sign, where no animation can give it */
  sign?: string;
}

/** The packs a lesson's page loads: those that have one of its scenes or its why */
export const packsOf = ({ packs }: Player, { id, parts = [] }: Drafted): string[] =>
  Object.keys(packs).filter((name) => packs[name].whys.includes(id) || parts.some((p) => packs[name].scenes.includes(p.scene)));

/** What a lesson still lacks before it can go online. Until there is nothing left it keeps its lock on the skill tree */
export function lacks({ id, parts = [], sign }: Drafted, story: LessonStory | undefined, player: Player): string[] {
  if (!story) return ["its story"];
  if (!parts.length) return sign ? [] : ["a picture for its sign"];
  const missing = parts.flatMap(({ scene, steps = [], mistakes = [] }) => {
    const said = story.captions[scene];
    const whole = said && steps.every((s) => said.steps[s.id]) && mistakes.every((m) => !m.id || said.slips?.[m.id]);
    return [...(scene in player.pictures ? [] : [`the animation ${scene}`]), ...(whole ? [] : [`captions of ${scene}`])];
  });
  const shots = player.whys[id]?.split(" ").length ?? 0;
  const told = story.why.told?.length ?? 0;
  return [...missing, ...(shots ? [] : ["the shots of its why"]), ...(told && (!shots || told === shots) ? [] : ["a sentence for every shot of its why"])];
}
