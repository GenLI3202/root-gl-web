/**
 * What a link to a training page says where it is sent on: a title and one sentence in Chinese and
 * English (a messenger's robot reads the page as built, which is Chinese) and a picture of the
 * page's own drawing, drawn at build time (src/pages/og/training/). TrainingLayout.astro looks a
 * page up by its address. The words are the ones the pages already say.
 */
import { SNOW_LESSONS, SNOW_WAY } from "@/data/snow/course";
import { SNOW_LEAD } from "@/data/snow/doors";
import { CLIMB_LESSONS, CLIMB_WAY } from "@/data/climb/course";
import { CLIMB_LEAD } from "@/data/climb/route";
import { TRAINING_MANIFEST } from "@/data/training-manifest";
import { TRAINING_MOVES } from "@/data/training-moves";
import {
  ALL_SESSIONS,
  ROOM_SESSIONS,
  VENUES,
  type TrainingSession,
} from "@/data/training-sessions";
import CLIMB from "@/training/climb.json";
import SNOW from "@/training/snow.json";

export interface ShareText {
  zh: string;
  en: string;
}

/** Whose colours a card stands on */
export type ShareGround = "room" | "snow" | "climb";

export type ShareArt =
  /** a lesson's still, by its public address */
  | { kind: "still"; src: string }
  /** a painted picture, by its place in the repository: across the card, or in the square */
  | { kind: "picture"; file: string; framed?: boolean }
  /** the muscle map with these regions lit */
  | { kind: "muscles"; main: string[]; also: string[] };

/** One share picture: several pages may send the same one */
export interface ShareCard {
  /** the picture's name under /og/training/ */
  slug: string;
  title: ShareText;
  course: ShareText;
  ground: ShareGround;
  art: ShareArt;
}

/** What one page sends */
export interface TrainingShare {
  title: ShareText;
  line: ShareText;
  /** a lesson or a move is something to read, the rest are places */
  type: "website" | "article";
  card: ShareCard;
}

const SNOW_COURSE = { zh: "雪场 · 单板入门", en: "Snow school · Snowboarding" };
const CLIMB_COURSE = { zh: "岩壁 · 攀岩入门", en: "The wall · Climbing" };
const ROOM_COURSE = { zh: "训练室", en: "Training room" };

/** A snow text with a `{left|right}` choice, as the regular rider reads it */
const regular = (text: ShareText): ShareText => ({
  zh: text.zh.replace(/\{([^|}]*)\|[^}]*\}/g, "$1"),
  en: text.en.replace(/\{([^|}]*)\|[^}]*\}/g, "$1"),
});
const pair = ({ zh, en }: ShareText): ShareText => ({ zh, en });

const ROOM: ShareCard = {
  slug: "room",
  title: ROOM_COURSE,
  course: { zh: "跟着练", en: "Follow along" },
  ground: "room",
  /* every muscle some move of the room works first */
  art: {
    kind: "muscles",
    main: [...new Set(TRAINING_MOVES.flatMap((move) => move.regions.main))],
    also: [],
  },
};

const DOOR = { kind: "picture", file: "public/models/route-snow-door-wide.webp" } as const;

const SNOW_DOOR: ShareCard = {
  slug: "snow",
  title: { zh: "雪场", en: "Snow school" },
  course: { zh: "单板入门", en: "Snowboarding from zero" },
  ground: "snow",
  art: DOOR,
};

const CLIMB_DOOR: ShareCard = {
  slug: "climb",
  title: { zh: "攀岩入门", en: "Climbing from zero" },
  course: { zh: "岩壁", en: "The wall" },
  ground: "climb",
  art: { kind: "picture", file: "public/models/route-climb-foot-wide.webp" },
};

const GAME: ShareCard = {
  slug: "snow-game",
  title: { zh: "飞雪连天", en: "Flying Snow" },
  course: SNOW_COURSE,
  ground: "snow",
  art: { kind: "picture", file: "src/pages/og/art/snow-game.jpg" },
};

/** The room, and the venue of a session that belongs to one */
function roomOf({ sports }: TrainingSession): ShareText {
  const venue = sports.length === 1 ? VENUES.find((v) => v.key === sports[0]) : undefined;
  if (!venue) return ROOM_COURSE;
  return { zh: `${ROOM_COURSE.zh} · ${venue.name.zh}`, en: `${ROOM_COURSE.en} · ${venue.name.en}` };
}

/** A page that shares the card of another, under its own name */
const place = (title: ShareText, line: ShareText, card: ShareCard): TrainingShare => ({
  title,
  line,
  type: "website",
  card,
});

/** The muscles a session's moves work, the helping ones apart */
function sessionMuscles(session: TrainingSession): ShareArt {
  const built = TRAINING_MANIFEST.sessions.find((s) => s.id === session.id);
  if (!built) throw new Error(`training-share: no session ${session.id} in the manifest`);
  const regions = built.items.flatMap((item) => {
    const move = TRAINING_MOVES.find((m) => m.id === item.ex);
    if (!move) throw new Error(`training-share: no move ${item.ex}`);
    return [move.regions];
  });
  const main = [...new Set(regions.flatMap((r) => r.main))];
  const also = [...new Set(regions.flatMap((r) => r.also))].filter((id) => !main.includes(id));
  return { kind: "muscles", main, also };
}

function sessionShare(session: TrainingSession): TrainingShare {
  const { name, minutes, exercises, focus } = session;
  const moves = exercises.length;
  const zh = `${moves} 个动作，含休息约 ${minutes} 分钟，练${focus.map((f) => f.zh).join("、")}。`;
  const areas = focus.map((f) => f.en.charAt(0).toLowerCase() + f.en.slice(1)).join(", ");
  const en = `${moves} moves, about ${minutes} minutes with rests: ${areas}.`;
  return {
    title: pair(name),
    line: { zh, en },
    type: "article",
    card: {
      slug: `session/${session.href!.split("/").filter(Boolean).pop()}`,
      title: pair(name),
      course: roomOf(session),
      ground: "room",
      art: sessionMuscles(session),
    },
  };
}

function lessonShares(): [string, TrainingShare][] {
  const stills = SNOW.pictures as Record<string, string>;
  const walls = CLIMB.pictures as Record<string, string>;
  const still = (all: Record<string, string>, scene: string, lesson: string): ShareArt => {
    const src = all[scene];
    if (!src) throw new Error(`training-share: ${lesson} has no still of ${scene}`);
    return { kind: "still", src };
  };
  const lesson = (
    address: string,
    title: ShareText,
    line: ShareText,
    card: Omit<ShareCard, "title">,
  ): [string, TrainingShare] => [
    address,
    { title, line, type: "article", card: { ...card, title } },
  ];
  /* a lesson of the main way by its number, one of a branch by the branch */
  const where = ({ main, place, section }: { main: boolean; place: [number, number]; section: { name: ShareText } }): ShareText =>
    main ? { zh: `第 ${place[0]} 课`, en: `Lesson ${place[0]}` } : pair(section.name);
  return [
    ...SNOW_LESSONS.map((l) => {
      const at = where(SNOW_WAY.at(l.id));
      const scene = l.why.works?.scene ?? l.parts?.[0].scene;
      return lesson(`/training/snow/${l.id}/`, regular(l.title), regular(l.why.text), {
        slug: `snow/${l.id}`,
        course: { zh: `雪场 · ${at.zh}`, en: `Snow school · ${at.en}` },
        ground: "snow",
        /* a lesson with nothing to play shows the course's own door */
        art: scene ? still(stills, scene, l.id) : { ...DOOR, framed: true },
      });
    }),
    ...CLIMB_LESSONS.map((l) => {
      const at = where(CLIMB_WAY.at(l.id));
      return lesson(`/training/climb/${l.id}/`, pair(l.title), pair(l.why.text), {
        slug: `climb/${l.id}`,
        course: { zh: `岩壁 · ${at.zh}`, en: `The wall · ${at.en}` },
        ground: "climb",
        art: still(walls, l.why.works?.scene ?? l.parts[0].scene, l.id),
      });
    }),
  ];
}

function allShares(): Map<string, TrainingShare> {
  const sessions = ALL_SESSIONS.filter((s) => s.href).map((s) => [s, sessionShare(s)] as const);
  /* the warm-up and the stretching have twins inside the snow school */
  const twin = (address: string, href: string): [string, TrainingShare] => {
    const found = sessions.find(([s]) => s.href === href);
    if (!found) throw new Error(`training-share: no session at ${href}`);
    return [address, found[1]];
  };
  return new Map<string, TrainingShare>([
    [
      "/training/",
      place(
        ROOM_COURSE,
        {
          zh: `四个场馆，${ROOM_SESSIONS.length} 节课。挑一节，点开就跟练。`,
          en: `Four venues, ${ROOM_SESSIONS.length} sessions. Pick one and follow along.`,
        },
        ROOM,
      ),
    ],
    [
      "/training/atlas/",
      place(
        { zh: "肌肉图谱", en: "Muscle atlas" },
        { zh: "点一块肌肉，看哪些动作练它。", en: "Tap a muscle to see the moves that train it." },
        ROOM,
      ),
    ],
    [
      "/training/log/",
      place(
        { zh: "训练日志", en: "Training log" },
        {
          zh: "这本日志只存在你这个浏览器里。",
          en: "This log stays in your own browser and nowhere else.",
        },
        ROOM,
      ),
    ],
    [
      "/training/moves/",
      place(
        { zh: "动作库", en: "Move library" },
        {
          zh: `训练室里的 ${TRAINING_MOVES.length} 个动作，小人会循环做给你看。`,
          en: `The room's ${TRAINING_MOVES.length} moves, each one looping for you to watch.`,
        },
        ROOM,
      ),
    ],
    ...TRAINING_MOVES.map((m): [string, TrainingShare] => [
      `/training/moves/${m.slug}/`,
      { title: pair(m.name), line: pair(m.cue), type: "article", card: ROOM },
    ]),
    ...sessions.map(([s, share]): [string, TrainingShare] => [s.href!, share]),
    twin("/training/snow/warm-up/", "/training/snow-warmup/"),
    twin("/training/snow/stretch/", "/training/stretch/"),
    ["/training/snow/", place(SNOW_DOOR.title, SNOW_LEAD, SNOW_DOOR)],
    ["/training/climb/", place(CLIMB_DOOR.title, CLIMB_LEAD, CLIMB_DOOR)],
    [
      "/training/climb/boards/",
      place(
        { zh: "训练板", en: "Training boards" },
        {
          zh: "Kilter、Tension、MoonBoard：选一条线，看小人一步一步爬上去。",
          en: "Kilter, Tension, MoonBoard: pick a problem and watch it climbed move by move.",
        },
        CLIMB_DOOR,
      ),
    ],
    [
      "/training/snow/game/",
      place(
        GAME.title,
        {
          zh: "在 3D 雪山上滑单板，招式可以直接全开，也可以从头学起。",
          en: "Snowboard a 3D mountain: ride with every skill, or learn them step by step.",
        },
        GAME,
      ),
    ],
    ...lessonShares(),
  ]);
}

let shares: Map<string, TrainingShare> | undefined;

/** Every training page that has words of its own, by its address */
export function trainingShares(): Map<string, TrainingShare> {
  return (shares ??= allShares());
}

/** What the page at this address sends; one nobody has written for sends the room's picture */
export function shareOf(pathname: string, title: ShareText): TrainingShare {
  const address = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return (
    trainingShares().get(address) ?? place(pair(title), trainingShares().get("/training/")!.line, ROOM)
  );
}

/** The pictures to draw, each once */
export function shareCards(): ShareCard[] {
  const cards = new Map([...trainingShares().values()].map((s) => [s.card.slug, s.card]));
  return [...cards.values()];
}

/** The two languages of a text, Chinese first */
export const bothTitles = ({ zh, en }: ShareText): string => `${zh} · ${en}`;
export const bothLines = ({ zh, en }: ShareText): string => `${zh} ${en}`;
