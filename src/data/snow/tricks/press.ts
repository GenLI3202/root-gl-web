import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const PRESS: SnowLesson = {
  id: "press",
  level: "tricks",
  title: t("压板", "Presses", "Presses"),
  lead: t(
    "人站到板的一头上，这一头被压弯，另一头自己翘起来。",
    "Stand over one end of the board: that end bends, and the other comes up by itself.",
    "Stell dich über ein Ende des Bretts: Dieses Ende biegt sich, das andere kommt von selbst hoch.",
  ),
  parts: [
    {
      scene: "press",
      steps: [
        {
          id: "flat",
          name: t("放平，直着滑", "Flat and straight", "Flach und geradeaus"),
          text: t(
            "缓坡上顺着滚落线慢滑，板底放平，膝盖松着。滑稳了再开始。",
            "On a gentle slope, run slowly down the fall line with the base flat and your knees loose. Start once that is steady.",
            "Auf flachem Hang langsam in der Falllinie fahren, Belag flach, Knie locker. Erst wenn das ruhig läuft, geht es los.",
          ),
        },
        {
          id: "slide",
          name: t("髋挪到后脚上方", "Hips over the rear foot", "Hüfte über den hinteren Fuß"),
          text: t(
            "髋横着往板尾挪，一直挪到裤扣在后脚正上方。后膝弯着，前腿慢慢变长，别锁死。",
            "Slide your hips toward the tail until your trouser button is right over the rear foot. Rear knee bent; the front leg grows long but never locks.",
            "Schieb die Hüfte zum Tail, bis der Hosenknopf genau über dem hinteren Fuß steht. Hinteres Knie gebeugt, das vordere Bein wird lang, aber nie ganz steif.",
          ),
        },
        {
          id: "stay",
          name: t("停住两拍", "Stay for two beats", "Zwei Takte bleiben"),
          text: t(
            "肩膀和雪面平行，眼睛看前面远处，两臂张开。后脚外侧踩得实，前脚轻得像能抬起来，就对了。",
            "Shoulders level with the snow, eyes far ahead, arms out. It is right when the outside of the rear foot presses hard and the front foot feels light enough to lift.",
            "Schultern parallel zum Schnee, Blick weit voraus, Arme offen. Richtig ist es, wenn die Außenseite des hinteren Fußes fest drückt und der vordere sich ganz leicht anfühlt.",
          ),
        },
        {
          id: "back",
          name: t("髋先回来", "Hips back first", "Erst die Hüfte zurück"),
          text: t(
            "先把髋送回两脚中间，板头跟着轻轻落下。别让它砸下去。",
            "Bring the hips back between your feet; the nose comes down with them, softly.",
            "Erst die Hüfte wieder zwischen die Füße, die Nose kommt sanft mit herunter.",
          ),
        },
        {
          id: "nose",
          name: t("换到板头", "Now the nose", "Jetzt die Nose"),
          text: t(
            "反过来做一遍：髋挪到前脚正上方，前膝弯，后腿变长，板尾翘起来。板头压着雪，更容易绊住，所以先练熟板尾。",
            "The same the other way round: hips over the front foot, front knee bent, rear leg long, and the tail rises. A pressed nose trips more easily, so learn the tail first.",
            "Dasselbe andersherum: Hüfte über den vorderen Fuß, vorderes Knie gebeugt, hinteres Bein lang, das Tail steigt. Eine gedrückte Nose bleibt leichter hängen, also erst das Tail üben.",
          ),
        },
      ],
      mistakes: [
        {
          id: "lean",
          name: t("躺椅：只有肩膀往后倒", "The deckchair: only the shoulders go", "Der Liegestuhl: Nur die Schultern gehen"),
          look: t(
            "想翘板头，人就往后仰，髋却还在两脚中间。板往前窜，屁股底下空了，坐倒。",
            "You want the nose up, so you lean back, but your hips stay between your feet. The board runs out ahead, and you sit down behind it.",
            "Die Nose soll hoch, also lehnst du dich zurück, aber die Hüfte bleibt zwischen den Füßen. Das Brett läuft nach vorn weg, und du sitzt im Schnee.",
          ),
          fix: t(
            "肩膀留平，只挪髋。原地先做：看一眼裤扣，到了后脚上方才算。",
            "Keep the shoulders level and move only the hips. Try it standing first: look for your trouser button over the rear foot.",
            "Schultern gerade lassen, nur die Hüfte schieben. Erst im Stand: Der Hosenknopf muss über dem hinteren Fuß stehen.",
          ),
        },
        {
          id: "haul",
          name: t("拔萝卜：用前脚拽板头", "Pulling turnips: hauling the nose up", "Rüben ziehen: Die Nose hochreißen"),
          look: t(
            "站得直直的，前脚一拽，板整块翘起来又掉回去，一点没弯。",
            "Standing tall, you jerk the front foot up. The whole board tips and drops again; nothing bends.",
            "Du stehst hoch und reißt den vorderen Fuß hoch. Das ganze Brett kippt und fällt zurück, nichts biegt sich.",
          ),
          fix: t(
            "先蹲低一点，再慢慢把髋挪过去，中间别停别猛。压弯板的是体重，不是腿劲。",
            "Get a little lower first, then move the hips across slowly and evenly. It is your weight that bends the board, not your leg.",
            "Erst etwas tiefer gehen, dann die Hüfte langsam und gleichmäßig hinüberschieben. Das Gewicht biegt das Brett, nicht das Bein.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "看着像前脚把板头提了起来。其实是髋挪到后脚上方，体重压弯板尾，板头像跷跷板的另一头，自己翘起来。",
      "It looks as if the front foot lifted the nose. In fact your hips move over the rear foot, your weight bends the tail, and like the other end of a seesaw the nose comes up.",
      "Es sieht aus, als hebe der vordere Fuß die Nose. In Wahrheit wandert die Hüfte über den hinteren Fuß, das Gewicht biegt das Tail, und wie das andere Ende einer Wippe kommt die Nose hoch.",
    ),
    t(
      "板越软，髋过去以后人蹲得越低，弯得越多。板头离雪一个拳头高就够了。",
      "The softer the board, and the lower you get once your hips are over, the more it bends. A fist’s height under the nose is plenty.",
      "Je weicher das Brett ist und je tiefer du gehst, sobald die Hüfte drüben ist, desto mehr biegt es sich. Eine Faust hoch Luft unter der Nose reicht.",
    ),
  ],
  drill: [
    t(
      "平地上穿着板站好，扶着同伴的手：压板尾，数两拍，回来。两头各五次。",
      "Strapped in on the flat, holding a friend’s hands: press the tail, count two, come back. Five times at each end.",
      "Angeschnallt im Flachen, an den Händen einer zweiten Person: Tail drücken, bis zwei zählen, zurück. Fünfmal pro Ende.",
    ),
    t(
      "最缓的绿道上直滑，一趟压三次板尾，每次两拍。速度上来就放弃，停下重来。",
      "Straight down the gentlest green, three tail presses a run, two beats each. If you pick up speed, drop it, stop and start again.",
      "Geradeaus auf der flachsten Piste, drei Tailpresses pro Fahrt, je zwei Takte. Wirst du schnell, abbrechen, anhalten, neu beginnen.",
    ),
    t(
      "板尾稳了，再换板头。",
      "Once the tail is steady, change to the nose.",
      "Sitzt das Tail, kommt die Nose dran.",
    ),
  ],
  pass: [
    t(
      "慢滑时压住板尾两拍，肩膀是平的，再轻轻放下",
      "While gliding slowly you hold the tail press for two beats, shoulders level, and set the nose down softly",
      "In langsamer Fahrt hältst du den Tailpress zwei Takte mit geraden Schultern und setzt die Nose sanft ab",
    ),
  ],
  safety: [
    t(
      "只在又缓又宽、人少的地方练，开始前先看山上。压着板的时候几乎刹不住车。",
      "Only where it is gentle, wide and quiet, and look uphill before you start. In a press you can hardly brake.",
      "Nur wo es flach, breit und leer ist, und vorher bergauf schauen. Im Press kannst du kaum bremsen.",
    ),
    t(
      "往后坐倒最常见：护臀、护腕、头盔都戴上，倒的时候手握拳收在胸前，别往后撑。",
      "Sitting down backward is the usual fall: wear padded shorts, wrist guards and a helmet, and keep your fists at your chest instead of reaching back.",
      "Meist setzt man sich nach hinten: Hüftschutz, Handgelenkschützer und Helm tragen, Fäuste an die Brust, nicht nach hinten abstützen.",
    ),
  ],
  src: ["CASI", "CASI-park", "WS-press", "PSIA-bend", "studio-press"],
};

export const PRESS_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "stand",
    works: { scene: "press", beat: "stay" },
    text: t(
      "想翘起板头，人就往后仰，结果坐倒。髋站到后脚上方，板尾弯了，板头自己会起来。",
      "Lean back and you sit down. Slide your hips over the rear foot: the tail bends, and the nose lifts.",
      "Lehnst du dich zurück, sitzt du im Schnee. Hüfte über den hinteren Fuß, dann hebt sich die Nose.",
    ),
    told: [
      t("想翘起板头，人就往后仰", "To lift the nose, you lean back", "Die Nose soll hoch: Du lehnst dich zurück"),
      t("髋没跟过去，板溜走，坐倒", "The hips stay, the board runs off, you sit", "Die Hüfte bleibt, das Brett läuft weg"),
      t("把髋挪到后脚正上方", "Slide your hips right over the rear foot", "Schieb die Hüfte über den hinteren Fuß"),
      t("板尾压弯了，板头自己翘起来", "The tail bends, and the nose comes up", "Das Tail biegt sich, die Nose steigt"),
    ],
    sure: t("压住板尾数两拍，肩膀还是平的。", "You hold the tail for two beats, shoulders level.", "Du hältst den Tailpress zwei Takte, Schultern gerade."),
    helps: t("所有要把板玩弯的花式", "every trick that bends the board", "alle Tricks, die das Brett biegen"),
    when: t(
      "缓绿道上弯滑稳了，想玩点花样的时候。豚跳、黄油转都从这里开始：先会把板压弯，才谈得上让它弹。",
      "When your turns are steady on easy runs and you want to play. Ollies and butters start here: first you bend the board, then it can spring.",
      "Wenn deine Kurven auf leichten Pisten sitzen und du spielen willst. Ollies und Butters beginnen hier: Erst biegt man das Brett, dann kann es federn.",
    ),
    after: {
      lesson: "link",
      text: t("连弯时重心一直在两脚之间来回一点点。压板是头一次把它整个放到一只脚上，还要在那里站住。", "In linked turns your weight moves a little between your feet. A press is the first time all of it goes over one foot and stays there.", "In verbundenen Kurven wandert das Gewicht ein wenig zwischen den Füßen. Beim Press geht es zum ersten Mal ganz über einen Fuß und bleibt dort."),
    },
    care: t("只在又缓又宽、人少的地方练", "Only where it is gentle, wide and quiet", "Nur wo es flach, breit und leer ist"),
  },
  captions: {
    press: {
      steps: {
        flat: t("板放平，直着慢滑，膝盖松着。", "Slow and straight, board flat, knees loose.", "Langsam geradeaus, Brett flach, Knie locker."),
        slide: t("髋挪到后脚上方，后膝弯，前腿长。", "Hips over the rear foot: rear knee bent, front leg long.", "Hüfte über den hinteren Fuß: hinten gebeugt, vorn lang."),
        stay: t("肩膀放平，看前方，数两拍。", "Shoulders level, look ahead, count to two.", "Schultern gerade, Blick voraus, bis zwei zählen."),
        back: t("髋先回到两脚中间，板头轻轻落下。", "Hips back between your feet, the nose comes down softly.", "Hüfte zurück zur Mitte, die Nose sinkt sanft."),
        nose: t("髋挪到前脚上方，板尾自己翘起来。", "Hips over the front foot, and the tail comes up.", "Hüfte über den vorderen Fuß, das Tail kommt hoch."),
      },
      slips: {
        lean: [
          t("只有肩膀往后倒，髋没过去，坐倒了。", "Only the shoulders go back; the hips stay, and you sit.", "Nur die Schultern gehen zurück, und du sitzt im Schnee."),
          t("肩膀留平，让髋去后脚正上方。", "Keep the shoulders level, send the hips over the rear foot.", "Schultern gerade, die Hüfte über den hinteren Fuß."),
        ],
        haul: [
          t("前脚硬拽，板没弯，马上掉回来。", "You yank the nose up: nothing bends, and it drops again.", "Du reißt die Nose hoch: Nichts biegt sich, sie fällt zurück."),
          t("放松前脚，把髋挪到后脚上方。", "Relax the front foot and move your hips over the rear one.", "Vorn locker lassen, die Hüfte über den hinteren Fuß."),
        ],
      },
    },
  },
};
