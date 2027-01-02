import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const SMALL_JUMP: SnowLesson = {
  id: "small-jump",
  level: "park",
  title: t("跳台直飞", "Straight over a small jump", "Geradeaus über einen kleinen Kicker"),
  lead: t(
    "从最小的跳台上直直地飞过去，两脚一起落在落地坡上。",
    "Fly straight over the smallest jump in the park and come down on its landing with both feet.",
    "Geradeaus über den kleinsten Kicker im Park fliegen und mit beiden Füßen in der Landung aufsetzen.",
  ),
  parts: [
    {
      scene: "small_jump",
      steps: [
        {
          id: "line",
          name: t("直着来，板放平", "Straight in, flat board", "Gerade anfahren, Brett flach"),
          text: t(
            "先看别人从哪里起滑，找一根杆子记住这个位置。板头对正台子，板底放平，直着滑过来。从这里起不转弯，也不刹车。",
            "Watch where others drop in and remember the spot by a pole or a sign. Point the nose at the jump, keep the base flat and come straight. From here on, no turns and no braking.",
            "Schau, wo andere losfahren, und merk dir die Stelle an einer Stange oder einem Schild. Nose auf den Kicker richten, Belag flach, geradeaus. Ab hier keine Kurve und kein Bremsen mehr.",
          ),
        },
        {
          id: "press",
          name: t("进弧蹲低", "Get low in the bend", "In der Rundung tief gehen"),
          text: t(
            "雪面开始往上弯，髋、膝、踝一起弯下去。两只手放在板头和板尾的上方，眼睛看着起跳沿。",
            "Where the snow starts to curve up, sink in hips, knees and ankles. Hold one hand over the nose and one over the tail, and look at the lip.",
            "Wo der Schnee sich nach oben wölbt, in Hüfte, Knien und Sprunggelenken tief gehen. Eine Hand über der Nose, eine über dem Tail, Blick auf die Kante.",
          ),
        },
        {
          id: "pop",
          name: t("两腿一起蹬", "Push with both legs", "Mit beiden Beinen abstoßen"),
          text: t(
            "沿着起跳坡往上，两条腿同时往下蹬，到起跳沿正好蹬完。髋和肩一直在板的正上方，手还在原来的地方。",
            "Going up the ramp, push down with both legs at once, and finish just as you reach the lip. Hips and shoulders stay right over the board, and the hands stay where they were.",
            "Die Schräge hinauf mit beiden Beinen zugleich nach unten stoßen, genau an der Kante fertig sein. Hüfte und Schultern bleiben senkrecht über dem Brett, die Hände bleiben, wo sie waren.",
          ),
        },
        {
          id: "tuck",
          name: t("收膝，看落地坡", "Knees up, eyes on the landing", "Knie hoch, Blick in die Landung"),
          text: t(
            "一离开起跳沿，眼睛马上移到落地坡。膝盖往上收，板跟着上来，胳膊别挥。",
            "The moment you leave the lip, move your eyes to the landing. Draw the knees up and the board comes with them. No waving arms.",
            "Sobald du die Kante verlässt, geht der Blick in die Landung. Die Knie hochziehen, das Brett kommt mit. Nicht mit den Armen rudern.",
          ),
        },
        {
          id: "land",
          name: t("伸腿去够，两脚一起落", "Reach, and land on both feet", "Strecken, auf beiden Füßen landen"),
          text: t(
            "往下落的时候伸腿去够落地坡，让板和坡一样斜，两只脚同时碰到。一碰到，髋、膝、踝马上弯下去。直着滑出去，到了边上再回头看。",
            "Coming down, reach for the slope with your legs, let the board tilt with it, and touch with both feet at once. Give way in hips, knees and ankles straight away. Ride out straight; look back only from the side.",
            "Beim Sinken die Beine dem Hang entgegenstrecken, das Brett so schräg wie der Hang, beide Füße zugleich aufsetzen. Sofort in Hüfte, Knien und Sprunggelenken nachgeben. Gerade hinausfahren, erst am Rand zurückschauen.",
          ),
        },
      ],
      mistakes: [
        {
          id: "back",
          name: t("拔河：人往后躲", "Tug of war: leaning back", "Tauziehen: nach hinten lehnen"),
          look: t(
            "越靠近起跳沿越怕，人往后仰。台子的弧本来就把人往后掀，两下加在一起，空中板头翘起来，板尾先落，接着坐倒。",
            "The closer the lip, the more you shy away from it. The curve tips you back as it is; with your lean on top, the nose climbs in the air, the tail lands first, and you sit down after it.",
            "Je näher die Kante, desto mehr weichst du zurück. Schon die Rundung kippt dich nach hinten. Lehnst du dich dazu, steigt in der Luft die Nose, das Tail landet zuerst, und du sitzt.",
          ),
          fix: t(
            "换一个更小的雪包，先不蹬，直着滑过去，胸口一直在两脚正中间。这样不晃了，再加上蹬。",
            "Go back to a smaller bump. Ride over it without a push, your chest midway between your feet. Add the push once that is steady.",
            "Geh zurück auf einen kleineren Buckel. Fahr ohne Abstoß darüber, die Brust mittig zwischen den Füßen. Ist das ruhig, kommt der Abstoß dazu.",
          ),
        },
        {
          id: "slow",
          name: t("早下一站：太慢", "Off one stop early: too slow", "Eine Station zu früh: zu langsam"),
          look: t(
            "心里没底，上台前刹了一下，结果没飞到落地坡，落在平台上。平台几乎是平的，那一下硬的全进了膝盖。",
            "Unsure, you braked before the ramp. You never reach the landing and come down on the table. It is nearly flat, and your knees take all of it.",
            "Aus Unsicherheit hast du vor der Schräge gebremst. Du kommst nicht bis zur Landung, sondern auf den Table. Der ist fast flach, und die Knie bekommen alles ab.",
          ),
          fix: t(
            "先在台子旁边平行着放一趟直的，不跳，看到了平台末尾有多快。不够就把起滑点往上挪几步。这一趟没把握，就从旁边滑过去，别在起跳坡上刹车。",
            "First ride straight down beside the jump, without jumping, and see how fast you are level with the end of the table. Too slow: start a few steps higher. Not sure on the day? Ride past it, and never brake on the ramp.",
            "Fahr erst gerade neben dem Kicker hinunter, ohne Sprung, und schau, wie schnell du auf Höhe des Table-Endes bist. Zu langsam: ein paar Schritte höher losfahren. Unsicher? Dann fahr vorbei und brems nie auf der Schräge.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "看着像落地没落好，根子多半在起跳沿：人离开雪的时候已经往后仰了，在空中很难再翻回来。",
      "It looks like a bad landing, but it mostly goes wrong at the lip: once you leave the snow tipping back, there is little in the air to turn you forward again.",
      "Es sieht nach einer schlechten Landung aus, aber meist beginnt es an der Kante: Verlässt du den Schnee schon nach hinten gekippt, holt dich in der Luft kaum etwas wieder nach vorn.",
    ),
    t(
      "落在斜坡上，板接着往下滑，冲击跟着滑走了。落在平台上，往下的那一下没处去，只能靠腿接。",
      "On a slope the board slides on and carries the impact away. On the flat table the drop has nowhere to go, and your legs have to take it.",
      "Am Hang gleitet das Brett weiter und nimmt den Stoß mit. Auf dem flachen Table kann er nirgendwohin, und die Beine müssen ihn auffangen.",
    ),
    t(
      "太快也不好：飞过整个落地坡，会落到下面的平地上。速度刚够到落地坡的上半段就行。",
      "Too fast is no better: you fly past the whole landing and come down on the flat below. Just enough to reach the upper half of the landing is right.",
      "Zu schnell ist auch nicht besser: Dann fliegst du über die ganze Landung hinaus ins Flache. Richtig ist genau genug für die obere Hälfte der Landung.",
    ),
  ],
  blocks: [
    {
      title: t("一个跳台分四段", "The four parts of a jump", "Die vier Teile eines Kickers"),
      rows: [
        {
          head: t("起跳沿（lip）", "Lip", "Absprungkante (Lip)"),
          body: t("起跳坡最上面那条边，板从这里离开雪。", "The top edge of the ramp, where the board leaves the snow.", "Die obere Kante der Schräge, hier verlässt das Brett den Schnee."),
        },
        {
          head: t("平台（table）", "Table", "Table"),
          body: t("中间几乎平的一段，要从上面飞过去。最小号的多半两三米长。", "The nearly flat middle, to be flown over. On the smallest jumps it is mostly two to three metres long.", "Das fast flache Stück in der Mitte, über das du fliegst. Bei den kleinsten Kickern meist zwei bis drei Meter lang."),
        },
        {
          head: t("落地沿（knuckle）", "Knuckle", "Knuckle"),
          body: t("平台和落地坡之间的圆角。落在这里也是硬的。", "The rounded corner between table and landing. Coming down here is hard too.", "Die runde Ecke zwischen Table und Landung. Auch hier landet es sich hart."),
        },
        {
          head: t("落地坡（landing）", "Landing", "Landung"),
          body: t("往下斜的一段。两只脚要落在它的上半段。", "The part that slopes down. Your feet should touch in its upper half.", "Das Stück, das nach unten geht. Die Füße sollen in seiner oberen Hälfte aufsetzen."),
        },
      ],
    },
  ],
  drill: [
    t(
      "缓坡上慢慢直滑，两脚一起蹬，离雪一点点，落地只有一声。十次。",
      "Glide slowly straight down a gentle slope and hop off both feet, barely off the snow, landing with one sound. Ten times.",
      "Auf flachem Hang langsam geradeaus gleiten und mit beiden Füßen abspringen, nur knapp vom Schnee, Landung mit einem Geräusch. Zehnmal.",
    ),
    t(
      "在雪道边找一个看得见落地的小雪包：先滑过去不蹬，再轻轻蹬一下。",
      "Find a small bump beside the run where you can see the landing. First ride over it without a push, then with a light one.",
      "Am Pistenrand einen kleinen Buckel suchen, bei dem du die Landung siehst. Erst ohne Abstoß darüber, dann mit einem leichten.",
    ),
    t(
      "公园里最小的跳台：从侧面看清四段，问问刚飞过的人要多快，在旁边平行放一趟试速，再直着过去。起滑点不变，连着三趟。",
      "The smallest jump in the park: look at its four parts from the side, ask somebody who has just jumped how fast to go, ride past it once to test the speed, then go straight over. Three runs from the same spot.",
      "Der kleinste Kicker im Park: die vier Teile von der Seite anschauen, jemanden fragen, der gerade gesprungen ist, wie schnell es sein muss, einmal zum Testen daneben hinunter, dann gerade darüber. Drei Fahrten von derselben Stelle.",
    ),
  ],
  pass: [
    t(
      "连着三趟落在落地坡上，两脚一声，直着滑出去",
      "Three runs in a row you come down on the landing, with one sound, and ride out straight",
      "Dreimal hintereinander landest du in der Landung, mit einem Geräusch, und fährst gerade hinaus",
    ),
  ],
  safety: [
    t(
      "只跳最小的、中间填实的台：飞短了也只是落在平台上。中间是空的、从上面看不见落地坡的、中号以上的，都先别跳。",
      "Only the smallest jumps with a solid table: fall short and you are still on the table. Leave alone any with a gap, any where the landing is out of sight, and anything of medium size or more.",
      "Nur die kleinsten Kicker mit durchgehendem Table: Bist du zu kurz, landest du immerhin auf ihm. Finger weg von Kickern mit Lücke, mit nicht einsehbarer Landung und ab Größe M.",
    ),
    t(
      "一次一个人：前一个走了，落地坡空了，才下。落地以后马上滑到边上，不在落地坡上停。",
      "One at a time: go only when the rider before you has left and the landing is clear. After landing, ride off to the side at once; never stop on the landing.",
      "Immer nur eine Person: erst fahren, wenn die vorige weg und die Landung frei ist. Danach sofort zur Seite hinausfahren, nie in der Landung anhalten.",
    ),
    t(
      "雪一天里会变硬、变慢，每次下之前重新看一遍，重新试速。",
      "Snow turns harder or slower through the day. Look again and test your speed again before you go.",
      "Der Schnee wird im Lauf des Tages härter oder langsamer. Vor jedem Mal neu anschauen und das Tempo neu testen.",
    ),
    t(
      "头盔、护腕戴好，有护背就穿上。往后坐倒时手握拳收在胸前，别往后撑。",
      "Wear a helmet and wrist guards, and a back protector if you have one. If you sit down backward, keep your fists at your chest; do not reach back.",
      "Helm und Handgelenkschützer tragen, wenn vorhanden auch einen Rückenschutz. Setzt du dich nach hinten, Fäuste an die Brust, nicht nach hinten abstützen.",
    ),
  ],
  src: ["CASI", "CASI-park", "BFU-parks", "studio-jumps", "kac-jump", "yuki-air"],
};

export const SMALL_JUMP_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "stand",
    works: { scene: "small_jump", beat: "tuck" },
    text: t(
      "到了起跳沿一怕，人往后躲，板尾先落，就坐倒。人在板的正上方往下蹬，才飞得平。",
      "Lean back at the lip and the tail lands first. Push from right above the board, and you fly level.",
      "Weichst du an der Kante zurück, landet erst das Tail. Stoß mittig über dem Brett ab: Du fliegst gerade.",
    ),
    told: [
      t("到了起跳沿，一怕就往后躲", "At the lip you get scared and lean back", "Aus Angst lehnst du dich zurück"),
      t("板头翘起来，板尾先落，坐倒", "The nose climbs, the tail lands, you sit", "Die Nose steigt, das Tail landet, du sitzt"),
      t("进弧蹲低，眼睛看着起跳沿", "Get low in the bend, eyes on the lip", "In der Rundung tief, Blick auf die Kante"),
      t("两腿一起蹬，离沿就看落地坡", "Push with both legs, then look at the landing", "Mit beiden Beinen stoßen, Blick zur Landung"),
      t("两脚一起落，膝盖马上弯", "Both feet down on the slope, bend at once", "Beide Füße zugleich, die Knie geben nach"),
    ],
    sure: t("连着三趟落在落地坡上，只有一声。", "Three in a row on the landing, with one sound each.", "Dreimal in Folge in der Landung, je ein Geräusch."),
    helps: t("公园里的小跳台，雪道边的小雪包", "small jumps in the park, bumps beside the run", "kleine Kicker im Park, Buckel am Pistenrand"),
    when: t(
      "豚跳能两脚一声落地，滑着也能两脚一起蹬起来，公园的规矩也清楚了以后。跳台 180 和抓板都从这一趟直飞开始。",
      "When your ollies land with one sound, you can hop off both feet while gliding, and you know the rules of the park. The 180 off a jump and every grab begin with this straight flight.",
      "Wenn deine Ollies mit einem Geräusch landen, du im Gleiten mit beiden Füßen abspringen kannst und die Regeln im Park kennst. Der 180 über den Kicker und jeder Grab beginnen mit diesem geraden Flug.",
    ),
    after: {
      lesson: "park-rules",
      text: t(
        "公园规矩管的是什么时候下、落地往哪走。这一课管台子上那几秒：弧会把人往上送，腿不用像豚跳那么使劲，难的是到沿那一下，人还在板的正上方。",
        "The park rules say when to drop in and where to go afterwards. This lesson is about the seconds in between: the curve lifts you, so your legs work less than in an ollie; the hard part is to be right over the board at the lip.",
        "Die Parkregeln sagen, wann du losfährst und wohin nach der Landung. Hier geht es um die Sekunden dazwischen: Die Rundung hebt dich, die Beine arbeiten weniger als beim Ollie. Schwer ist, an der Kante genau über dem Brett zu stehen.",
      ),
    },
    care: t("只跳最小的台，落地坡空了再下", "Smallest jump only, and only when the landing is clear", "Nur der kleinste Kicker, und nur bei freier Landung"),
  },
  captions: {
    small_jump: {
      steps: {
        line: t("记住起滑点，板放平，直着来。", "Remember where you started. Flat board, straight in.", "Startpunkt merken. Brett flach, gerade anfahren."),
        press: t("进弧蹲低，手在板头板尾上方。", "Low in the bend, hands over nose and tail.", "In der Rundung tief, Hände über Nose und Tail."),
        pop: t("两腿一起蹬，到沿正好蹬完。", "Push with both legs, done just at the lip.", "Beide Beine stoßen, genau an der Kante fertig."),
        tuck: t("离了沿就看落地坡，膝盖收上来。", "Off the lip, look at the landing and draw the knees up.", "Nach der Kante Blick in die Landung, Knie hoch."),
        land: t("伸腿去够坡，两脚一起落，马上屈膝。", "Reach with your legs, both feet down, and bend your knees.", "Beine zum Hang strecken, beide Füße, sofort in die Knie."),
      },
      slips: {
        back: [
          t("人往后躲，板尾先落，接着坐倒。", "You lean back: the tail lands first, then your seat.", "Du lehnst dich zurück: Erst landet das Tail, dann du."),
          t("胸口在两脚正中间，两腿一起蹬。", "Chest midway between your feet, push with both legs.", "Brust mittig zwischen den Füßen, beide Beine stoßen."),
        ],
        slow: [
          t("上台前刹了一下，没飞够，落在平台上。", "You brake before the ramp and land short, on the table.", "Vor der Schräge gebremst: Du landest auf dem Table."),
          t("先在旁边试速，要够得到落地坡。", "Test your speed beside it: enough to reach the landing.", "Tempo daneben testen: Es muss bis zur Landung reichen."),
        ],
      },
    },
  },
};

/** What this lesson cites and no lesson before it does */
export const SMALL_JUMP_REFS: Record<string, SnowRef> = {
  "BFU-parks": {
    text: "Beratungsstelle für Unfallverhütung (BFU). Terrain parks. Technical documentation 2.081.",
    url: "https://www.researchgate.net/publication/341345435_Terrain_parks",
  },
  "studio-jumps": {
    text: "snowboard.studio. Your First Jump.",
    url: "https://snowboard.studio/freestyle/jumps/",
  },
  "kac-jump": {
    text: "Key Aspects Coaching. Basics of hitting a jump on a snowboard.",
    url: "https://www.keyaspectscoaching.com/freestyle-tips/basics-of-hitting-a-jump-on-a-snowboard/",
  },
  "yuki-air": {
    text: "YukiRide. Straight Air: how to and tips.",
    url: "https://yukiride.com/en/guide/straight-air",
  },
};
