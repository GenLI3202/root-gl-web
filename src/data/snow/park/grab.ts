import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const GRAB: SnowLesson = {
  id: "grab",
  level: "park",
  title: t("抓板", "Grabs", "Grabs"),
  lead: t(
    "在小跳台上收起膝盖，用后手点到两脚之间的前刃，再松手落地。这一种叫 Indy，先学它。",
    "Over a small jump, draw your knees up, touch the toe edge between your feet with the rear hand, let go and land. This one is the Indy, the first to learn.",
    "Über dem kleinen Kicker die Knie hochziehen, mit der hinteren Hand die Zehenkante zwischen den Füßen berühren, loslassen und landen. Das ist der Indy, der erste Grab zum Lernen.",
  ),
  parts: [
    {
      scene: "indy",
      steps: [
        {
          id: "pop",
          name: t("先好好起跳", "First a proper take-off", "Erst sauber abspringen"),
          text: t(
            "和直飞一样：直着来，进弧蹲低，两腿一起蹬到底。这时候先别想着手，蹬完才有高度，也才有时间抓。",
            "As in the straight air: come straight, get low in the bend, push with both legs to the end. Forget the hand for now. The full push gives you the height, and the time, for a grab.",
            "Wie beim geraden Sprung: gerade anfahren, in der Rundung tief gehen, mit beiden Beinen ganz durchstoßen. Die Hand kommt später. Erst der volle Abstoß gibt dir Höhe und Zeit zum Greifen.",
          ),
        },
        {
          id: "tuck",
          name: t("膝盖收到胸口前", "Knees up to your chest", "Knie vor die Brust"),
          text: t(
            "离了起跳沿，把两个膝盖往胸口收，板就跟着上来。上身只稍微往前倾，胸口别往下扑。",
            "Off the lip, draw both knees toward your chest and the board comes up with them. The trunk leans forward only a little; the chest does not dive.",
            "Nach der Kante beide Knie zur Brust ziehen, das Brett kommt mit hoch. Der Oberkörper neigt sich nur wenig vor, die Brust taucht nicht ab.",
          ),
        },
        {
          id: "touch",
          name: t("后手垂下去，点一下", "Rear hand down, a light touch", "Hintere Hand hinunter, kurz antippen"),
          text: t(
            "后手从两膝之间垂下去，点到两脚之间的前刃。膝盖收得够高，手自然就到。第一次点一下就放，不用攥住。",
            "Let the rear hand hang down between your knees to the toe edge, between your feet. With the knees high enough it gets there by itself. The first times, just touch and let go; no need to grip.",
            "Die hintere Hand zwischen den Knien zur Zehenkante hängen lassen, zwischen die Füße. Sind die Knie hoch genug, kommt sie von selbst hin. Anfangs nur antippen und loslassen, nicht festhalten.",
          ),
        },
        {
          id: "look",
          name: t("前手往外，眼睛看落地坡", "Front hand out, eyes on the landing", "Vordere Hand hinaus, Blick zur Landung"),
          text: t(
            "前手往外伸开，帮着保持平衡。眼睛别盯着手，看落地坡。",
            "Stretch the front hand out to keep your balance. Do not watch the hand at the board; look at the landing.",
            "Die vordere Hand nach außen strecken, das hält dich im Gleichgewicht. Nicht auf die Hand am Brett schauen, sondern in die Landung.",
          ),
        },
        {
          id: "land",
          name: t("松手，伸腿，落地", "Let go, legs long, land", "Loslassen, Beine lang, landen"),
          text: t(
            "一过最高点就松手，把腿伸长去够落地坡。两脚一起落，马上屈膝，直着滑出去。",
            "Let go once you are past the top and make your legs long for the landing. Both feet down at once, knees give way, ride out straight.",
            "Nach dem höchsten Punkt loslassen und die Beine der Landung entgegenstrecken. Beide Füße zugleich aufsetzen, in den Knien nachgeben, gerade hinausfahren.",
          ),
        },
      ],
      mistakes: [
        {
          id: "pick",
          name: t("捡东西：弯腰去够", "Picking something up: bending down for it", "Etwas aufheben: sich danach bücken"),
          look: t(
            "腿还是直的，上身折下去找板。手差一截够不到，头和肩膀却沉下去了，落地坡也看不见，人往脚尖那边栽倒。",
            "The legs stay long and the trunk folds down to find the board. The hand falls short, head and shoulders sink, you lose sight of the landing, and you pitch over your toes.",
            "Die Beine bleiben lang, der Oberkörper klappt zum Brett hinunter. Die Hand reicht nicht hin, Kopf und Schultern sinken, du siehst die Landung nicht mehr und kippst über die Zehen.",
          ),
          fix: t(
            "抬着胸，先收膝盖，让板上来找手。收得不够高，这一趟就不抓，当直飞落地。",
            "Keep the chest up and draw the knees in first: the board comes to the hand. If they are not high enough this time, skip the grab and land it as a straight air.",
            "Brust oben lassen und erst die Knie anziehen: Das Brett kommt zur Hand. Sind sie diesmal nicht hoch genug, den Grab auslassen und normal landen.",
          ),
        },
        {
          id: "hold",
          name: t("坐过站：抓着不放", "Past your stop: holding on too long", "Station verpasst: zu lange festhalten"),
          look: t(
            "快落地了手还抓着板，人还缩着。膝盖已经弯到底，没有余地再缓冲，一碰雪就坐了下去。",
            "The snow is coming and the hand is still at the board, the body still folded. The knees are bent as far as they go, with nothing left to give, and you sit down as you touch.",
            "Der Schnee kommt, und die Hand ist noch am Brett, der Körper noch klein. Die Knie sind schon ganz gebeugt und können nicht mehr nachgeben: Beim Aufsetzen sitzt du.",
          ),
          fix: t(
            "心里数“收、点、放”，三下连着做完。先只点不抓，落地稳了，再多留一拍。",
            "Say it to yourself: up, touch, off, one right after the other. Only touch at first; stay a beat longer once your landings are steady.",
            "Sag es dir vor: hoch, antippen, weg, eins nach dem anderen. Erst nur antippen; einen Takt länger bleibst du, wenn die Landungen sitzen.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "看着像手伸下去抓板。其实手没走多远，是膝盖把板送了上来。",
      "It looks as if the hand went down to the board. In fact it hardly travels; the knees bring the board up to it.",
      "Es sieht aus, als ginge die Hand zum Brett hinunter. In Wahrheit bewegt sie sich kaum: Die Knie bringen ihr das Brett.",
    ),
    t(
      "为什么要抓：膝盖收紧了，人缩成一团，手又把身体和板连在一起，空中就不容易晃，手也不会乱挥。",
      "Why grab at all: with the knees in you are small and compact, and the hand ties body and board together. You wobble less in the air, and your arms stop waving.",
      "Wozu greifen: Mit angezogenen Knien bist du klein und kompakt, und die Hand verbindet Körper und Brett. Du wackelst in der Luft weniger und ruderst nicht mit den Armen.",
    ),
    t(
      "点到就算。等落地每次都稳，再把手多留一会儿，别为了抓得久把落地丢了。",
      "A touch counts. Once every landing is steady, let the hand stay a little longer, but never at the price of the landing.",
      "Antippen zählt. Sitzt jede Landung, darf die Hand etwas länger bleiben, aber nie auf Kosten der Landung.",
    ),
  ],
  blocks: [
    {
      title: t("五种抓法：哪只手，抓哪里", "Five grabs: which hand, and where", "Fünf Grabs: welche Hand, welche Stelle"),
      text: t(
        "前手是靠板头的那只，后手是靠板尾的那只。抓的是板边或者板的两头，不是固定器和靴子。",
        "The front hand is the one nearer the nose, the rear hand the one nearer the tail. You take hold of the board’s edge or its ends, not of bindings or boots.",
        "Die vordere Hand ist die näher an der Nose, die hintere die näher am Tail. Gegriffen wird die Kante oder ein Ende des Bretts, nicht Bindung oder Boot.",
      ),
      rows: [
        { head: t("Indy", "Indy", "Indy"), body: t("后手，抓两脚之间的前刃", "Rear hand, toe edge between the feet", "Hintere Hand, Zehenkante zwischen den Füßen") },
        { head: t("Mute（也叫 Weddle）", "Mute, also called Weddle", "Mute, auch Weddle"), body: t("前手，抓两脚之间的前刃", "Front hand, toe edge between the feet", "Vordere Hand, Zehenkante zwischen den Füßen") },
        { head: t("Melon", "Melon", "Melon"), body: t("前手，从前腿后面抓两脚之间的后刃", "Front hand, behind the front leg, heel edge between the feet", "Vordere Hand, hinter dem vorderen Bein, Fersenkante zwischen den Füßen") },
        { head: t("Tail", "Tail", "Tail"), body: t("后手，抓板尾", "Rear hand, the tail", "Hintere Hand, das Tail") },
        { head: t("Nose", "Nose", "Nose"), body: t("前手，抓板头", "Front hand, the nose", "Vordere Hand, die Nose") },
      ],
    },
  ],
  drill: [
    t(
      "平地上穿着板蹲下去，膝盖碰到胸口前面，后手垂下去点到前刃。十次，后五次不低头看。",
      "Strapped in on the flat, squat until your knees are at your chest and let the rear hand touch the toe edge. Ten times, the last five without looking down.",
      "Angeschnallt im Flachen in die Hocke, bis die Knie vor der Brust sind, und mit der hinteren Hand die Zehenkante antippen. Zehnmal, die letzten fünf ohne hinzuschauen.",
    ),
    t(
      "缓坡上慢慢直滑，两脚一起蹬起来，只练收膝。够高了，再让后手去点一下。",
      "Glide slowly straight down a gentle slope, hop off both feet and practise only the knees. When they come high enough, let the rear hand touch.",
      "Auf flachem Hang langsam geradeaus gleiten, mit beiden Füßen abspringen und nur das Anziehen der Knie üben. Kommen sie hoch genug, tippt die hintere Hand an.",
    ),
    t(
      "回到直飞已经很稳的那个小跳台：第一趟只收膝，第二趟点一下就放。",
      "Back to the small jump where your straight airs are steady: on the first run only the knees, on the second a touch and off.",
      "Zurück zum kleinen Kicker, auf dem deine geraden Sprünge sitzen: erst nur die Knie, beim zweiten Mal antippen und loslassen.",
    ),
  ],
  pass: [
    t(
      "三趟里有两趟点到板边，落地还是两脚一声，直着滑出去",
      "Two runs out of three you touch the edge, and still land with one sound and ride out straight",
      "Bei zwei von drei Fahrten tippst du die Kante an, landest trotzdem mit einem Geräusch und fährst gerade hinaus",
    ),
  ],
  safety: [
    t(
      "只在直飞已经很稳的同一个小跳台上练，别为了多点时间换大的台。",
      "Practise only on the same small jump where your straight airs are steady. Do not go bigger just to win time.",
      "Nur auf demselben kleinen Kicker üben, auf dem deine geraden Sprünge sitzen. Nicht auf einen größeren wechseln, um Zeit zu gewinnen.",
    ),
    t(
      "起跳歪了、不够高，就别伸手，腿伸长，两脚落地。",
      "If the take-off was crooked or too low, skip the grab, stretch your legs and land on both feet.",
      "War der Absprung schief oder zu niedrig, bleibt die Hand weg: Beine lang machen und auf beiden Füßen landen.",
    ),
    t(
      "一次一个人，落地坡空了才下，落地后马上滑到边上。头盔、护腕戴好。",
      "One at a time, only when the landing is clear, and off to the side at once after landing. Wear a helmet and wrist guards.",
      "Immer nur eine Person, erst bei freier Landung, und danach sofort zur Seite hinaus. Helm und Handgelenkschützer tragen.",
    ),
  ],
  src: ["CASI", "CASI-park", "SA-grab", "studio-grabs", "ride-grabs"],
};

export const GRAB_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "stand",
    works: { scene: "indy", beat: "touch" },
    text: t(
      "弯腰去够板，手差一截，头先栽下去。把膝盖收到胸口前，板自己会上来找手。",
      "Bend down for the board and you miss it and tip forward. Draw your knees up, and it comes to your hand.",
      "Bückst du dich nach dem Brett, kippst du. Zieh die Knie vor die Brust, dann kommt es zur Hand.",
    ),
    told: [
      t("想抓板，就弯腰伸手去够", "To grab the board, you bend down for it", "Zum Greifen bückst du dich nach dem Brett"),
      t("手差一截，头先下去，往前栽", "The hand falls short, and you pitch over", "Die Hand reicht nicht, du kippst nach vorn"),
      t("先蹬完，再把膝盖收到胸口前", "Finish the push, then knees to your chest", "Erst abstoßen, dann die Knie vor die Brust"),
      t("后手垂下去，点一下前刃", "The rear hand taps the edge between your feet", "Hintere Hand an die Kante zwischen den Füßen"),
      t("松手，腿伸长，两脚一起落", "Let go, legs long, land on both feet", "Loslassen, Beine lang, landen"),
    ],
    sure: t("空中点到板边，落地还是两脚一声。", "You touch the edge in the air and still land with one sound.", "Du tippst die Kante an und landest mit einem Geräusch."),
    helps: t("公园里的跳台，还有以后带转体的跳", "jumps in the park, and later the ones with a spin", "Kicker im Park, später auch Sprünge mit Drehung"),
    when: t(
      "小跳台直飞连着三趟都稳，空中膝盖能收到胸口附近以后。抓住板，人在空中更稳，以后跳得大一点、带上转体时都用得着。",
      "When three straight airs in a row are steady and your knees come up near your chest in the air. A hand on the board steadies you, and you will want that later on larger jumps and with spins.",
      "Wenn drei gerade Sprünge hintereinander sitzen und die Knie in der Luft bis nahe an die Brust kommen. Die Hand am Brett macht dich ruhiger, das hilft später bei größeren Sprüngen und Drehungen.",
    ),
    after: {
      lesson: "small-jump",
      text: t("直飞学会了怎么上去、怎么落下来，可是在最高的地方，人还松散着，容易晃。抓板让人在那一刻收成一团。", "The straight air taught you to go up and come down. At the top you are still loose and wobble easily. A grab pulls you together just there.", "Im geraden Sprung hast du Absprung und Landung gelernt. Ganz oben bist du noch locker und wackelst leicht. Der Grab macht dich genau dort kompakt."),
    },
    care: t("直飞稳了再伸手，落地比抓到要紧", "Steady straight airs first; the landing matters more", "Erst sichere Sprünge; die Landung geht vor"),
  },
  captions: {
    indy: {
      steps: {
        pop: t("照直飞那样来，两腿先好好蹬完。", "As in the straight air: finish the push first.", "Wie beim geraden Sprung: erst ganz abstoßen."),
        tuck: t("膝盖收到胸口前，板跟着上来。", "Knees up to your chest, and the board comes along.", "Knie vor die Brust, das Brett kommt mit."),
        touch: t("后手垂下去，点到两脚间的前刃。", "Rear hand down to the toe edge between your feet.", "Hintere Hand zur Zehenkante zwischen den Füßen."),
        look: t("前手往外伸，眼睛看落地坡。", "Front hand out, eyes on the landing.", "Vordere Hand hinaus, Blick in die Landung."),
        land: t("松手，腿伸长，两脚一起落。", "Let go, make your legs long, land on both feet.", "Loslassen, Beine lang, auf beiden Füßen landen."),
      },
      slips: {
        pick: [
          t("腿直着弯腰去够，手差一截。", "Legs long, bending down: the hand falls short.", "Beine lang, gebückt: Die Hand reicht nicht hin."),
          t("收膝盖，让板上来找手。", "Draw the knees up: the board comes to the hand.", "Knie anziehen: Das Brett kommt zur Hand."),
        ],
        hold: [
          t("落地还抓着，腿弯到底，没法缓冲。", "Still holding as you land: no bend left to cushion it.", "Noch am Brett beim Aufsetzen: Nichts federt mehr ab."),
          t("过了最高点就松手，把腿伸长。", "Just past the top, let go and stretch your legs.", "Nach dem höchsten Punkt loslassen, Beine lang."),
        ],
      },
    },
  },
};

/** What this lesson cites and no lesson before it does */
export const GRAB_REFS: Record<string, SnowRef> = {
  "SA-grab": {
    text: "Snowboard Addiction. Basic Grabs On A Snowboard. 2018.",
    url: "https://snowboardaddiction.com/blogs/training-education/basic-grabs-on-a-snowboard",
  },
  "studio-grabs": {
    text: "snowboard.studio. Grabs.",
    url: "https://snowboard.studio/freestyle/grabs/",
  },
  "ride-grabs": {
    text: "Ridestore Magazine. How to do snowboard grabs.",
    url: "https://www.ridestore.com/mag/how-to-do-snowboard-grabs/",
  },
};
