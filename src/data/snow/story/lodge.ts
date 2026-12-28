import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const LODGE_STORY: Record<string, LessonStory<SnowKindId>> = {
  gear: {
    why: {
      kind: "safe",
      works: { scene: "kit", beat: "boots" },
      text: t(
        "试鞋时觉得宽松才舒服，可脚跟在里面乱跑，板就不好控制。时间不多，就都花在试鞋上。",
        "Roomy boots feel nice, but with a loose heel the board won’t obey. Boots first, then the board.",
        "Weite Schuhe sind bequem, doch mit loser Ferse folgt das Brett nicht. Erst Schuhe, dann Brett.",
      ),
      told: [
        t("到了雪具店，先试鞋", "At the rental shop, try the boots first", "Im Verleih: zuerst Schuhe probieren"),
        t("鞋太松，脚跟一抬，板就难控制", "Too loose: the heel lifts, the board won’t obey", "Zu locker: Ferse hebt ab, Brett folgt nicht"),
        t("脚趾轻碰鞋头，脚跟几乎不抬", "Toes just touch, the heel hardly lifts", "Zehen stoßen leicht an, Ferse bleibt fast"),
        t("板立起来，在胸口到下巴之间", "The board: between chest and chin", "Das Brett: zwischen Brust und Kinn"),
        t("两脚与肩同宽，脚尖稍朝外", "Feet shoulder-wide, toes a little out", "Füße schulterbreit, Spitzen leicht raus"),
      ],
      sure: t("系紧走十分钟不疼，脚跟不乱跑。", "Laced up, ten minutes of walking: no pain, heel stays down.", "Fest geschnürt zehn Minuten gehen: kein Schmerz, Ferse sitzt."),
      helps: t("去租店之前", "before you go to the rental shop", "bevor du zum Verleih gehst"),
      when: t(
        "去租店之前看。时间不多就花在试鞋上：板可以将就，鞋不行。",
        "Before you go to the rental shop. If you are short of time, spend it on trying boots: you can make do with a board, not with boots.",
        "Bevor du zum Verleih gehst. Hast du wenig Zeit, probier vor allem Schuhe an: Beim Brett geht ein Kompromiss, beim Schuh nicht.",
      ),
      care: t("坡上，没绑的板别松手", "On a slope, never let go of a loose board", "Am Hang ein loses Brett nie loslassen"),
    },
    captions: {
      kit: {
        steps: {
          boots: t("站直时脚趾轻碰鞋头，脚跟几乎不抬。", "Standing, your toes just touch the front. The heel stays down.", "Im Stand stoßen die Zehen leicht an, die Ferse hebt kaum ab."),
          board: t("板高在胸口和下巴之间，选短些软些的。", "Stood on end, between chest and chin. Take a softer one.", "Aufgestellt zwischen Brust und Kinn. Nimm ein weicheres."),
          binding: t("两脚与肩同宽，脚尖都朝外转一点。", "Feet shoulder-width apart, toes turned slightly out.", "Füße schulterbreit, beide Spitzen etwas nach außen."),
        },
      },
    },
  },
  protection: {
    why: {
      kind: "safe",
      works: { scene: "guards", beat: "helmet" },
      text: t(
        "滑得慢也会摔，摔的时候手会去撑。第一趟就戴好头盔和护腕，穿齐了蹲一蹲，看看哪儿勒。",
        "Going slowly won’t save your wrists: when you fall, a hand goes down. Guards and helmet from run one.",
        "Langsam fahren schützt nicht: Beim Fallen greift die Hand zum Boden. Schoner und Helm ab Fahrt eins.",
      ),
      told: [
        t("第一天滑得慢，也免不了摔", "You go slowly on day one, and still fall", "Am ersten Tag fällst du auch langsam"),
        t("往后一倒，本能就伸手去撑", "Going back, a hand goes down by itself", "Nach hinten: Die Hand geht von selbst runter"),
        t("手腕最先受力，护腕第一趟就戴", "Wrists take it first: guards from run one", "Das Gelenk trägt es: Schoner ab Fahrt eins"),
        t("头盔也从第一趟就戴", "A helmet from the first run, too", "Den Helm auch ab der ersten Fahrt"),
      ],
      sure: t("全套穿上能蹲到底，哪里都不勒。", "You can squat all the way down without anything pinching.", "Mit allem an kommst du tief in die Hocke, und nichts drückt."),
      helps: t("出发收拾行李的时候", "when you pack", "beim Packen"),
      when: t(
        "收拾行李、去租店的时候看。",
        "When you pack or go to rent. Helmet and wrist guards go on for the very first run; buying them after a fall is too late.",
        "Beim Packen oder beim Leihen. Helm und Handgelenkschützer trägst du ab der ersten Abfahrt; nach dem Sturz ist es zu spät.",
      ),
      after: {
        lesson: "gear",
        text: t("鞋和板试好了，再把护具一起戴上，蹲到底看看哪儿勒。", "Boots and board are for riding. This is for the falls.", "Schuhe und Brett sind zum Fahren da. Das hier ist für die Stürze."),
      },
      care: t("不买来路不明的二手头盔", "No second-hand helmet of unknown history", "Keinen gebrauchten Helm unbekannter Herkunft"),
    },
    captions: {
      guards: {
        steps: {
          helmet: t("戴平，压住额头，扣带只塞得进一指。", "Level, low on the forehead, one finger under the strap.", "Gerade, tief in der Stirn, ein Finger passt unter den Riemen."),
          goggles: t("阴天也戴，和头盔之间不留缝。", "On cloudy days too, with no gap to the helmet.", "Auch bei Wolken, ohne Lücke zum Helm."),
          wrists: t("戴在手套里，或买带护腕的手套。", "Wear them inside your gloves, or buy gloves with guards.", "Trag sie im Handschuh, oder nimm Handschuhe mit Schützern."),
          hips: t("穿在雪裤里面。", "On day one you sit down a lot. Wear them under your trousers.", "Am ersten Tag sitzt du oft. Trag sie unter der Skihose."),
          knees: t("选软的，戴上还能轻松弯膝盖。", "For falls forward and for kneeling. Soft ones will do.", "Für Stürze nach vorn und zum Knien. Weiche reichen."),
        },
      },
    },
  },
  rules: {
    why: {
      kind: "safe",
      text: t(
        "前面的人突然转弯，差点撞上，很容易怪他没看后面。可规则是：后面的人要让前面的人。",
        "Somebody ahead turns and you nearly hit them. Their fault? No: whoever is behind gives way.",
        "Vor dir dreht jemand ab, fast kracht es. Seine Schuld? Nein: Wer hinten fährt, weicht aus.",
      ),
      sure: t("能看图找出最容易的雪道，知道谁让谁。", "You can find the easiest run on a map and say who gives way.", "Du findest die leichteste Piste und weißt, wer Vorrang hat."),
      helps: t("上雪之前", "before your first run", "vor der ersten Abfahrt"),
      when: t(
        "上雪之前看一遍，换个国家滑再看一遍：同一种颜色，各地难度不一样。",
        "Read it before your first run, and again when you ride in another country: the same colour does not mean the same everywhere.",
        "Lies es vor der ersten Abfahrt und noch einmal, wenn du in einem anderen Land fährst: Dieselbe Farbe heißt nicht überall dasselbe.",
      ),
      after: {
        lesson: "protection",
        text: t("护具只能让伤轻一点。不撞上别人，靠的是规则。", "Protection only makes an injury milder. Not running into anyone takes rules.", "Schutzausrüstung macht Verletzungen nur leichter. Damit niemand zusammenstößt, gibt es Regeln."),
      },
      care: t("雪道关了就别再上去", "Never go up once the runs are closed", "Nach Pistenschluss nicht mehr hinauf"),
    },
    captions: {},
  },
  emergency: {
    why: {
      kind: "safe",
      text: t(
        "有人摔倒起不来，别急着去扶。先在上方提醒来人，看反应和呼吸，再打电话求救。",
        "Somebody is down: don’t pull them up. Warn others from above, check they respond and breathe, call.",
        "Jemand liegt da: nicht hochziehen. Von oben warnen, Reaktion und Atmung prüfen, anrufen.",
      ),
      sure: t("雪场救援电话已经存进手机。", "The rescue number of the resort is in your phone.", "Die Rettungsnummer des Skigebiets ist im Handy."),
      helps: t("自己或别人受了伤", "you or someone else is hurt", "du oder jemand anders ist verletzt"),
      when: t(
        "出发前先看一遍。撞了头，当天就别再滑；伤了手腕，照这里判断要不要马上就医。",
        "Read this before you go. If you hit your head, stop for the day. Learn when a wrist injury needs urgent care.",
        "Lies das vorab. Nach einem Schlag auf den Kopf ist für heute Schluss. Hier erfährst du auch, wann du mit einem verletzten Handgelenk sofort zum Arzt musst.",
      ),
      after: {
        lesson: "rules",
        text: t("规则能少出事，但不能保证不出事。", "Rules make accidents rarer. They do not rule them out.", "Regeln machen Unfälle seltener, aber nicht unmöglich."),
      },
      care: t("撞了头，当天就不滑了", "Hit your head? No more riding today", "Kopf angestoßen? Heute nicht mehr fahren"),
    },
    captions: {},
  },
};
