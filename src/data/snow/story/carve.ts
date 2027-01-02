import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const CARVE_STORY: Record<string, LessonStory<SnowKindId>> = {
  "carve-link": {
    why: {
      kind: "steer",
      works: { scene: "carve_link", beat: "reach" },
      text: t(
        "一个弯刻得出细线，连起来却总在换刃那儿断。先让髋和膝过板，再用手去够翘起的刃。",
        "Line breaks at the edge change? Hip and knee across first, then reach for the raised edge.",
        "Reißt die Linie beim Umkanten ab? Erst Hüfte und Knie übers Brett, dann zur oberen Kante greifen.",
      ),
      told: [
        t("单个弯，刻得出细线", "A single carve: one thin line", "Ein Carve: eine dünne Linie"),
        t("换刃一甩肩，线就断了", "Swing your shoulders at the change: the line breaks", "Wirfst du beim Umkanten die Schultern, reißt die Linie"),
        t("髋和膝先越过板", "Hip and knee go across first", "Hüfte und Knie zuerst rüber"),
        t("手去够翘起的刃", "Reach for the raised edge", "Greif zur oberen Kante"),
        t("弯接着弯，一条细线", "Turn after turn, one line", "Kurve an Kurve, eine Linie"),
      ],
      sure: t("连着六个弯，身后一条细线，速度不涨。", "Six turns, one thin line behind you, no faster at the end.", "Sechs Kurven, eine dünne Linie, am Ende nicht schneller."),
      helps: t("单个弯已经刻得出细线", "single carves leave a thin line", "einzelne Carves sitzen"),
      when: t(
        "左右两边都能单独刻出细线以后。找一条缓、宽、人少、刚压过的道，趁早上雪面平整的时候。",
        "Once you can carve a single clean line to each side. Pick a gentle, wide, quiet run, early, while the grooming is still fresh.",
        "Sobald du zu beiden Seiten eine saubere Linie schneidest. Nimm eine sanfte, breite, leere Piste, früh am Tag, solange sie frisch präpariert ist.",
      ),
      after: {
        lesson: "carve",
        text: t(
          "第一次刻滑，一个弯一条细线。可是换刃那一下最容易拧，线就断在两个弯中间。",
          "Your first carves left one thin line each. The edge change is where one is tempted to twist, and the line breaks between two turns.",
          "Deine ersten Carves zogen je eine dünne Linie. Beim Umkanten ist die Versuchung zu drehen am größten, und die Linie reißt zwischen zwei Kurven.",
        ),
      },
      care: t("弯横穿整条道，先看山上", "You cross the whole run: look uphill", "Quer über die Piste: erst bergauf schauen"),
    },
    captions: {
      carve_link: {
        steps: {
          cross: t("{左|右}髋和{左|右}膝先过板，两脚同时踩平。", "{Left|Right} hip and knee across first, both soles flat at once.", "{Linke|Rechte} Hüfte und Knie zuerst rüber, beide Sohlen flach."),
          lean: t("整个人一起斜进弯，板慢慢立，不拧。", "Lean in as one piece. The board tips up. Do not twist it.", "Im Ganzen hineinlehnen. Das Brett kantet auf. Nicht drehen."),
          reach: t("膝盖深弯，头抬着，{左|右}手够后刃。", "Knees deep, head up, {left|right} hand down to the heel edge.", "Tief in die Knie, Kopf hoch, {linke|rechte} Hand zur Fersenkante."),
          finish: t("收回手，板转横，慢下来再换刃。", "Hand back. Ride across, slow down, then change edges.", "Hand zurück. Quer fahren, langsamer werden, dann umkanten."),
          heel: t("后刃弯坐低，{右|左}手从两膝间够前刃。", "Heel turn: low, {right|left} hand between the knees to the toe edge.", "Fersenkurve, tief: {Rechte|Linke} Hand durch die Knie zur Zehenkante."),
        },
        slips: {
          swing: [
            t("换刃一甩肩，后脚推板，线成了宽印。", "Shoulders swing, the back foot pushes: a wide band.", "Die Schultern schwingen, der hintere Fuß schiebt: breite Spur."),
            t("肩膀别抢先，髋和膝先过板。", "Shoulders wait. Hip and knee go across first.", "Die Schultern warten. Hüfte und Knie zuerst hinüber."),
          ],
          dive: [
            t("腿直着弯腰够雪，人塌进去，刃滑脱。", "Straight legs, bent waist: you collapse and the edge lets go.", "Beine gerade, Hüfte geknickt: Du kippst, die Kante löst sich."),
            t("膝盖先弯下去，手够板，别够雪。", "Bend the knees first. Reach for the board, not the snow.", "Erst die Knie beugen. Greif zum Brett, nicht zum Schnee."),
          ],
        },
      },
    },
  },
  "carve-size": {
    why: {
      kind: "steer",
      works: { scene: "carve_short", beat: "under" },
      text: t(
        "大弯要占整条道，越滑越快。急着转小弯就甩手，板尾跟着搓开。双臂抱胸，让腿来换刃。",
        "Swing your arms to force a short turn and the tail skids. Fold your arms and let your legs do the work.",
        "Reißt du die Arme herum, rutscht das Tail weg. Verschränk die Arme und lass die Beine arbeiten.",
      ),
      told: [
        t("大弯要占满整条道", "Long carves fill the whole run", "Lange Carves füllen die Piste"),
        t("急着转就甩手，板尾搓开", "In a hurry, arms fly and the tail skids", "In Eile fliegen die Arme, das Tail rutscht"),
        t("双臂抱胸，板在身下左右穿", "Arms folded, the board crosses under you", "Arme verschränkt, das Brett pendelt unter dir"),
        t("弯小了，还是一条细线", "Smaller turns, still one thin line", "Kleinere Kurven, immer noch eine Linie"),
      ],
      sure: t("抱着胸连六个小弯，线还是细的。", "Six short turns with folded arms, and the line stays thin.", "Sechs kurze Kurven, Arme verschränkt, die Linie bleibt dünn."),
      helps: t("走刃大弯连得起来，想滑窄一点的道", "long carves are linked, and you want narrower runs", "lange Carves sitzen, du willst auf schmalere Pisten"),
      when: t(
        "大弯能连着走刃、线不断以后。道窄一点，或者不想占满整条道的时候用得上。先在缓的蓝道上练。",
        "Once your long carves are linked without a break. You want it where the run is narrower, or when you would rather not take up all of it. Learn it on an easy blue run.",
        "Sobald deine langen Carves ohne Bruch verbunden sind. Du brauchst es, wo die Piste schmaler ist oder du nicht die ganze Breite nehmen willst. Lern es auf einer leichten blauen Piste.",
      ),
      after: {
        lesson: "carve-link",
        text: t(
          "大弯连起来了，靠整个人斜进去。弯一小，整个身子来不及倒来倒去，得换成腿来。",
          "Your long carves are linked, and the whole body leans into each. In short turns there is no time for that, so the legs have to take over.",
          "Deine langen Carves sind verbunden, der ganze Körper lehnt sich hinein. In kurzen Kurven fehlt dafür die Zeit, also übernehmen die Beine.",
        ),
      },
      care: t("快了就把弯放大，走完再停", "Too fast? Bigger turn, finish it, stop", "Zu schnell? Fahr einen größeren Bogen zu Ende und halt an"),
    },
    captions: {
      carve_short: {
        steps: {
          big: t("双臂抱胸，滑两个中弯，每弯数到三。", "Fold your arms. Count to three on each of two medium turns.", "Arme verschränken. Zwei mittlere Kurven, je bis drei zählen."),
          under: t("换刃收腿，板从身下过，头几乎走直线。", "Legs up, board passes below, head goes almost straight.", "Beine ran, Brett unter dir durch, Kopf fast geradeaus."),
          out: t("板一过身下，就往外伸腿，板立得更高。", "Once it’s across, stretch your legs out to tip it further.", "Ist das Brett drüben, Beine nach außen und stärker aufkanten."),
          beat: t("每弯从数三下减到两下，弯就小了。", "Same pace, two counts a turn instead of three: turns shrink.", "Gleicher Takt, pro Kurve bis zwei statt drei: kleinere Kurven."),
        },
        slips: {
          arms: [
            t("手和肩一甩，板尾搓开，又是宽印。", "Arms and shoulders fly, the tail skids: a wide band again.", "Arme und Schultern fliegen, das Tail rutscht: breite Spur."),
            t("双臂抱回胸前，用脚踝和膝盖换刃。", "Fold your arms. Change edges with your ankles and knees.", "Arme verschränkt: Nur Knöchel und Knie kanten um."),
          ],
          late: [
            t("站起来再蹲，来不及，弯越来越直。", "Up and down again takes too long, and the turns go straight.", "Hoch und wieder tief dauert zu lange: Es wird immer gerader."),
            t("头别冒高：收腿，板过去，再伸腿。", "Head level: legs up, board across, legs out.", "Kopf auf einer Höhe: Beine ran, Brett rüber, Beine raus."),
          ],
        },
      },
    },
  },
  "carve-low": {
    why: {
      kind: "steer",
      works: { scene: "carve_low", beat: "sweep" },
      text: t(
        "伸手够雪，刃容易滑脱。髋先往弯里去，等弯托住身体，手套背再轻扫雪面。",
        "Reach for the snow and you can lose the edge. Hips lead, the turn holds you, then the glove brushes.",
        "Greifst du nach dem Schnee, rutscht die Kante leicht weg. Erst die Hüfte, dann streift der Handschuh.",
      ),
      told: [
        t("弯托着，人斜着也不倒", "The turn holds you as you lean", "Die Kurve trägt dich, auch schräg"),
        t("伸手够雪，刃就脱了", "Grab the snow, and the edge lets go", "Greif zum Schnee: Die Kante löst sich"),
        t("髋先往弯里去", "Hips go into the turn first", "Erst die Hüfte in die Kurve"),
        t("手套背轻轻扫，不撑", "The glove’s back brushes, no weight on it", "Der Handrücken streift, ohne Stützen"),
        t("收腿，板回身下，起来", "Legs in, board below you, and up", "Beine ran, Brett drunter, hoch"),
      ],
      sure: t("手抬起来，弯照样走完，人自己站起来。", "Lift the hand: the turn goes on, and you come up by yourself.", "Hand heben: Die Kurve läuft weiter, du kommst von selbst hoch."),
      helps: t("两边都连得起走刃弯，想玩点低的", "carves are linked on both edges", "Carves sitzen auf beiden Kanten"),
      when: t(
        "两条刃都能连着走刃以后，找宽的、刚压过的中等坡，整条道上下都空了才起步。不会也完全不影响滑雪。",
        "Once you link carves on both edges, on a wide, freshly groomed slope of middling steepness, when the whole run is empty above and below. You lose nothing if you never learn it.",
        "Sobald du Carves auf beiden Kanten verbindest, auf einem breiten, frisch präparierten, mittelsteilen Hang, wenn die ganze Piste oben und unten frei ist. Dir fehlt nichts, wenn du es nie lernst.",
      ),
      after: {
        lesson: "carve-link",
        text: t(
          "走刃大弯里，人已经斜着走了。再低，靠的是弯更弯、速度够，不是手伸得更长。",
          "In your long carves you already lean. To get lower you need a tighter turn and enough speed, not a longer arm.",
          "In den langen Carves lehnst du schon. Tiefer geht es mit einer engeren Kurve und genug Tempo, nicht mit einem längeren Arm.",
        ),
      },
      care: t("整条道上下都空了，才起步", "Start only when the whole run is clear above and below", "Nur starten, wenn die Piste oben und unten ganz frei ist"),
    },
    captions: {
      carve_low: {
        steps: {
          low: t("腿收着换刃，别站起来，低低地过去。", "Change edges with bent legs. Stay low, do not stand up.", "Mit gebeugten Beinen umkanten. Tief bleiben, nicht aufrichten."),
          hip: t("板头转向山下，髋先进弯，再伸腿。", "As the nose turns downhill, hips lead, then legs extend.", "Nose talwärts, Hüfte in die Kurve, dann Beine strecken."),
          sweep: t("前刃弯：{左|右}手套背轻扫雪，随时能抬手。", "Toe turn: back of the {left|right} glove brushes. Try lifting it.", "Zehenkurve: Der {linke|rechte} Handrücken streift. Heb ihn kurz an."),
          up: t("板头往回走，收腿，板回身下，起来。", "The nose comes back. Legs in, board below you, and up.", "Die Nose kommt zurück. Beine ran, Brett unter dich, hoch."),
        },
        slips: {
          grab: [
            t("从腰折下去够雪，板放平，刃滑脱。", "You fold and grab: the board goes flat, the edge lets go.", "Abgeknickt und gegriffen: Brett flach, Kante weg."),
            t("髋先去，手最后到，只用手套背。", "Hips first, hand last, and only the back of the glove.", "Erst die Hüfte, zuletzt die Hand, nur der Handrücken."),
          ],
          slow: [
            t("速度不够，弯托不住，人就倒进弯里。", "Too far over for your speed: you fall into the turn.", "Zu schräg für dein Tempo: Du kippst in die Kurve."),
            t("先滑几个走刃弯。弯托多少，就斜多少。", "Link a few normal carves. Lean only as far as the turn allows.", "Erst normale Carves. Nur so weit lehnen, wie die Kurve trägt."),
          ],
        },
      },
    },
  },
};
