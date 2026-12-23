/**
 * The ways out of the game, the link at the upper left and the lake overhead: what they are called
 * and where they lead. That is the valley; the snow game for whoever fell through its cave of ice;
 * and the front page of a site that is built without the valley.
 */
import { GAME_STRINGS } from "./i18n";
import type { GameLocale, GameStrings } from "./i18n";

export type Outside = "valley" | "snow" | "site";

type Ways = Pick<GameStrings, "home" | "lake" | "hintLake" | "resultsHome">;

const WAYS: Record<Exclude<Outside, "valley">, Record<GameLocale, Ways>> = {
  snow: {
    en: {
      home: "Back to the snow",
      lake: "To the snow",
      hintLake: "Fly up into the lake to go back to the snow",
      resultsHome: "Back to the snow",
    },
    zh: {
      home: "回雪场",
      lake: "回雪场",
      hintLake: "往上飞进湖里，就回雪场",
      resultsHome: "回雪场",
    },
    de: {
      home: "Zurück in den Schnee",
      lake: "In den Schnee",
      hintLake: "Flieg nach oben in den See, zurück in den Schnee",
      resultsHome: "Zurück in den Schnee",
    },
  },
  site: {
    en: {
      home: "Back to the front page",
      lake: "To the front page",
      hintLake: "Fly up into the lake to go back to the front page",
      resultsHome: "Back to the front page",
    },
    zh: {
      home: "回首页",
      lake: "回首页",
      hintLake: "往上飞进湖里，就回首页",
      resultsHome: "回首页",
    },
    de: {
      home: "Zur Startseite",
      lake: "Zur Startseite",
      hintLake: "Flieg nach oben in den See, zurück zur Startseite",
      resultsHome: "Zur Startseite",
    },
  },
};

/** All words of the game, with the ways out named by where they lead */
export const gameText = (locale: GameLocale, outside: Outside): GameStrings =>
  outside === "valley" ? GAME_STRINGS[locale] : { ...GAME_STRINGS[locale], ...WAYS[outside][locale] };

/** The address behind them. The snow game takes its visitor back itself */
export const exitOf = (locale: GameLocale, outside: Outside): string =>
  `${locale === "en" ? "" : `/${locale}`}/${outside === "site" ? "" : "?from=play#lake"}`;
