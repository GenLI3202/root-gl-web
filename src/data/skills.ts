import type { Locale } from "@/i18n";

/**
 * Agent skills shown on the Projects page. Each entry is a public repo with a SKILL.md
 * workflow for Claude Code and similar agents.
 */

export interface AgentSkill {
  id: string;
  repo: string;
  /** One line shown while the card is folded */
  tagline: Record<Locale, string>;
  summary: Record<Locale, string>;
  triggers: string[];
  install?: string;
  installGuide?: string;
}

export const AGENT_SKILLS: AgentSkill[] = [
  {
    id: "html-presentation-deck",
    repo: "https://github.com/GenLI3202/html-presentation-deck",
    tagline: {
      en: "Turns research material into interactive HTML slides",
      zh: "把研究材料做成交互式 HTML 幻灯片",
      de: "Macht aus Forschungsmaterial interaktive HTML-Folien",
    },
    summary: {
      en: "Makes one HTML slide deck, which opens offline, from research material you already have: a 1920×1080 stage, a presenter view, notes, sources and embedded interactive pages. At set steps the agent stops and waits for your decision.",
      zh: "把已有的研究材料做成一份可以离线打开的 HTML 幻灯片：画面 1920×1080，有演讲者视图、备注和来源面板，还能嵌入交互页面。到了预先设定的步骤，智能体会停下来等你决定。",
      de: "Erstellt aus deinem Forschungsmaterial eine Präsentation, die sich als einzelne HTML-Datei offline öffnen lässt: 1920×1080 Pixel, Referentenansicht, Notizen, Quellen und eingebettete interaktive Seiten. An festgelegten Stellen wartet der Agent auf deine Entscheidung.",
    },
    triggers: ["Make a 20-minute talk from the reports in ./research", "把这几份报告做成组会分享的 PPT"],
    install:
      "git clone https://github.com/GenLI3202/html-presentation-deck ~/.claude/skills/html-presentation-deck",
  },
  {
    id: "paper-study",
    repo: "https://github.com/GenLI3202/paper-study",
    tagline: {
      en: "Reads papers with you, section by section, and notes the page",
      zh: "逐节精读论文，记下页码和出处",
      de: "Liest Fachartikel Abschnitt für Abschnitt mit dir und hält die Seiten fest",
    },
    summary: {
      en: "Goes through one to three related papers with you, section by section. As you read, the agent takes notes with page numbers, equations and figures, so you can find the passage again.",
      zh: "陪你逐节读一到三篇相关论文，边读边记笔记，标出页码和公式、图表的出处，方便以后翻回原文。",
      de: "Geht mit dir ein bis drei thematisch verwandte Fachartikel Abschnitt für Abschnitt durch. Dabei schreibt der Agent Notizen mit Seitenzahlen, Gleichungen und Abbildungen, damit du die Stelle im Original wiederfindest.",
    },
    triggers: ["带我读这篇论文", "Help me study this paper and take notes"],
    installGuide: "https://github.com/GenLI3202/paper-study#install-with-your-ai-agent",
  },
];
