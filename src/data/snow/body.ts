import { SNOW_WARMUP_SESSION, STRETCH_SESSION } from "@/data/training-sessions";
import { t } from "./text";

/** The two follow-along sessions of the snow school, at addresses inside it so they can be saved for offline use */
export const WARMUP = { href: "/training/snow/warm-up/", minutes: SNOW_WARMUP_SESSION.minutes };
export const STRETCH = { href: "/training/snow/stretch/", minutes: STRETCH_SESSION.minutes };
export const TO_THE_RUN = { href: "/training/snow/", text: t("雪道图", "The run", "Zur Piste") };
