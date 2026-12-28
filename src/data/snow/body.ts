import { SNOW_WARMUP_SESSION, STRETCH_SESSION } from "@/data/training-sessions";
import { t } from "./text";

/** The two follow-along sessions of the snow school, at addresses inside it so they can be saved for offline use */
export const WARMUP = {
  href: "/training/snow/warm-up/",
  minutes: SNOW_WARMUP_SESSION.minutes,
  text: t(
    `每次上雪前：热身 ${SNOW_WARMUP_SESSION.minutes} 分钟`,
    `Every time before you ride: ${SNOW_WARMUP_SESSION.minutes} min warm-up`,
    `Vor jedem Fahren: ${SNOW_WARMUP_SESSION.minutes} min Aufwärmen`,
  ),
};
export const STRETCH = {
  href: "/training/snow/stretch/",
  minutes: STRETCH_SESSION.minutes,
  text: t(
    `滑完以后：拉伸 ${STRETCH_SESSION.minutes} 分钟`,
    `When you are done: ${STRETCH_SESSION.minutes} min stretching`,
    `Zum Schluss: ${STRETCH_SESSION.minutes} min Dehnen`,
  ),
};
export const TO_THE_RUN = { href: "/training/snow/", text: t("雪道图", "The run", "Zur Piste") };
