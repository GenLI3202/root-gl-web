import type { ClimbText } from "./types";

/** Chinese, English and German in that order: the course has a lot of short lines */
export const t = (zh: string, en: string, de: string): ClimbText => ({ zh, en, de });

export type Origin = "study" | "model" | "practice" | "advice";

/** The label of each mark, and what it means */
export const ORIGINS: Record<Origin, { label: ClimbText; means: ClimbText }> = {
  study: {
    label: t("研究", "study", "Studie"),
    means: t(
      "发表过的测量，只说明那批人、那种姿势。",
      "A published measurement. It speaks for those climbers in that position.",
      "Eine veröffentlichte Messung. Sie gilt für diese Personen in dieser Haltung.",
    ),
  },
  model: {
    label: t("模型", "model", "Modell"),
    means: t(
      "我们用简单力学算的，按 70 公斤的人，手尽量少用力。是示意，不是测量。",
      "Our own simple mechanics for a 70 kg climber whose hands do as little as they can. An illustration, not a measurement.",
      "Unsere eigene einfache Rechnung für 70 kg, bei der die Hände so wenig wie möglich tun. Ein Beispiel, keine Messung.",
    ),
  },
  practice: {
    label: t("经验", "practice", "Praxis"),
    means: t(
      "教练常用的教法，没有找到研究。",
      "What coaches usually teach. We found no study on it.",
      "Übliche Lehrpraxis. Wir haben keine Studie dazu gefunden.",
    ),
  },
  advice: {
    label: t("指南", "guideline", "Leitlinie"),
    means: t(
      "协会或医学综述的建议，各家不完全一样。",
      "What associations or medical reviews advise. They do not all agree.",
      "Empfehlungen von Verbänden oder medizinischen Übersichtsarbeiten. Sie sind sich nicht in allem einig.",
    ),
  },
};

/** One piece of a text: words, or a mark that says where they come from */
export type TextPart = string | { origin: Origin };

/** Splits "about 4 kg more {model}" into words and marks */
export function textParts(text: string): TextPart[] {
  return text
    .split(/(\s?\{(?:study|model|practice|advice)\})/)
    .filter(Boolean)
    .map((part) => {
      const mark = /^\s?\{(study|model|practice|advice)\}$/.exec(part);
      return mark ? { origin: mark[1] as Origin } : part;
    });
}
