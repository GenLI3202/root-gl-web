import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

/** What this lesson cites and no lesson before it does */
export const BUTTER_REFS: Record<string, SnowRef> = {
  "PSIA-list": {
    text: "PSIA-AASI. National Snowboard Activities List. 2026.",
    url: "https://thesnowpros.org/wp-content/uploads/2026/10/PSIA-AASI_National_Snowboard_Activities_List_v1.0_10_26.pdf",
  },
  "PSIA-nw": {
    text: "PSIA Northwest. Snowboard Certification Guide. 2022/23.",
    url: "https://www.psia-nw.org/wp-content/uploads/2022/12/2022_23-Snowboard-Certification-Guide.pdf",
  },
  "WS-roll": {
    text: "Wintersportschule (after the DSLV manual). Snowboard: Nose- und Tailroll.",
    url: "https://www.wintersportschule.de/fileadmin/user_upload/Programme/2_Snowboard/PDFs/Snowboard_-_Fortgeschrittene_10_Nose-___Tailroll.pdf",
  },
  "addiction-butter": {
    text: "Snowboard Addiction. How to Tail Butter Frontside 180.",
    url: "https://snowboardaddiction.com/blogs/latest-news/how-to-tail-butter-frontside-180",
  },
  "domi-butter": {
    text: "domisports. Snowboarden: Butter, Press.",
    url: "https://domisports.de/training/guide/snowboarden-skill-butter-press",
  },
};

export const BUTTER: SnowLesson = {
  id: "butter",
  level: "tricks",
  title: t("黄油转", "The butter", "Butter"),
  lead: t(
    "压弯板头，板尾离了雪，绕着前脚转半圈。这里先学外转（frontside），胸口先朝山下。",
    "Press the nose, and with the tail off the snow turn half a circle round your front foot. We start with frontside, where your chest faces downhill first.",
    "Die Nose drücken und mit dem Tail in der Luft einen halben Kreis um den vorderen Fuß drehen. Wir beginnen mit Frontside, dabei zeigt zuerst die Brust ins Tal.",
  ),
  parts: [
    {
      scene: "butter",
      steps: [
        {
          id: "press",
          name: t("压住板头，数两拍", "Press the nose, count two", "Nose drücken, bis zwei zählen"),
          text: t(
            "几乎平的缓坡，慢慢直滑。髋挪到前脚正上方，前膝弯，板头压弯，板尾离雪。停两拍，前脚外侧踩得实，才开始转。",
            "On an almost level slope, glide straight and slowly. Slide your hips right over the front foot, front knee bent: the nose bends and the tail leaves the snow. Stay for two beats, and start to turn only when the outside of the front foot presses hard.",
            "Auf fast ebenem Hang langsam geradeaus gleiten. Die Hüfte genau über den vorderen Fuß schieben, vorderes Knie gebeugt: Die Nose biegt sich, das Tail verlässt den Schnee. Zwei Takte bleiben. Erst wenn die Außenseite des vorderen Fußes fest drückt, geht es in die Drehung.",
          ),
        },
        {
          id: "lead",
          name: t("头和前手先转", "Head and front hand first", "Kopf und vordere Hand zuerst"),
          text: t(
            "髋留在前脚上方不动。头往脚跟那侧转，前手从板头慢慢指向身后，胸口跟着转向山下。",
            "Leave your hips over the front foot. Turn your head toward your heel side and let the front hand point slowly from the nose to behind you; your chest comes round to face downhill.",
            "Die Hüfte bleibt über dem vorderen Fuß. Den Kopf zur Fersenseite drehen, die vordere Hand zeigt langsam von der Nose nach hinten, und die Brust dreht sich talwärts.",
          ),
        },
        {
          id: "sweep",
          name: t("板尾绕前脚扫半圈", "The tail sweeps round the front foot", "Das Tail schwingt um den vorderen Fuß"),
          text: t(
            "像用圆规画圆：前脚是针尖，板尾是笔尖。髋和腿跟着上身转，板尾离着雪扫过去。板横过来时脚趾轻轻往上勾，只让靠山上的后刃挨着雪。",
            "Think of a pair of compasses: the front foot is the point, the tail is the pencil. Hips and legs follow your upper body, and the tail swings round clear of the snow. While the board lies across, lift your toes slightly, so that only the heel edge, the uphill one, touches.",
            "Wie bei einem Zirkel: Der vordere Fuß ist die Spitze, das Tail der Stift. Hüfte und Beine folgen dem Oberkörper, und das Tail schwingt über dem Schnee herum. Liegt das Brett quer, die Zehen leicht anheben: Nur die Fersenkante, also die bergseitige, berührt den Schnee.",
          ),
        },
        {
          id: "down",
          name: t("转完才放下板尾", "Tail down only when you are round", "Das Tail erst am Ende absetzen"),
          text: t(
            "板又顺着滚落线了，再把髋送回两脚中间，板尾轻轻落下。这时板尾在前，踩住新的前脚，反脚滑走。",
            "When the board points down the fall line again, bring your hips back between your feet and let the tail down softly. The tail now leads: stand on the new front foot and ride on switch.",
            "Zeigt das Brett wieder in die Falllinie, die Hüfte zurück zwischen die Füße holen, das Tail sinkt sanft. Jetzt ist das Tail vorn: auf den neuen vorderen Fuß stehen und switch weiterfahren.",
          ),
        },
      ],
      mistakes: [
        {
          id: "whip",
          name: t("甩鞭子：只靠手臂扯", "Cracking the whip: all arms", "Peitschenknall: alles mit den Armen"),
          look: t(
            "板头还没压住，手臂先往后一抡，再猛甩过去。整块板平着横过来，靠山下的前刃卡住雪，人往山下扑。",
            "The nose is not pressed yet, and already the arms swing back and fly round. The board comes across flat, the toe edge, now downhill, catches, and you pitch forward.",
            "Die Nose ist noch nicht gedrückt, da holen die Arme aus und fliegen herum. Das Brett kommt flach quer, die talseitige Zehenkante verkantet, du fällst nach vorn.",
          ),
          fix: t(
            "手先不动。髋到了前脚上方，数完两拍，再让前手慢慢指过去。手只管带路，不使劲。",
            "Keep the hands still at first. Hips over the front foot, count two, and only then let the front hand point the way, slowly. It leads; it does not pull.",
            "Die Hände erst ruhig lassen. Hüfte über den vorderen Fuß, bis zwei zählen, dann zeigt die vordere Hand langsam den Weg. Sie führt, sie zieht nicht.",
          ),
        },
        {
          id: "deflate",
          name: t("泄气：压到一半松了", "The puncture: letting go halfway", "Luft raus: auf halbem Weg losgelassen"),
          look: t(
            "转到一半，重心溜回两脚中间。板尾落到雪上，板横在坡上，刮着雪停住。",
            "Halfway round, your weight slips back between your feet. The tail drops onto the snow, and the board scrapes to a stop across the hill.",
            "Auf halbem Weg rutscht das Gewicht zurück zwischen die Füße. Das Tail fällt auf den Schnee, das Brett liegt quer und rutscht, bis es steht.",
          ),
          fix: t(
            "裤扣一直留在前脚上方，直到板转完。先练小的：转四分之一圈再转回来，板尾一次也不落。",
            "Keep your trouser button over the front foot until the board is round. Start small: a quarter turn and back again, without the tail ever coming down.",
            "Der Hosenknopf bleibt über dem vorderen Fuß, bis das Brett herum ist. Klein anfangen: eine Vierteldrehung und wieder zurück, ohne dass das Tail absetzt.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "板尾离了雪，只剩板头一小段还挨着雪，没多少东西拦着板转，所以头和肩轻轻一带就够。",
      "With the tail up, only a short stretch of the nose still touches the snow. Little is left to hold the board back, so a light lead from head and shoulders is enough.",
      "Ist das Tail oben, berührt nur noch ein kurzes Stück der Nose den Schnee. Kaum etwas bremst die Drehung, deshalb genügt ein leichter Impuls von Kopf und Schultern.",
    ),
    t(
      "常听说要“甩出去”。其实转的力气很小，难的是从头到尾一直压住。",
      "People say “throw it round”. In fact the turn takes little force; the hard part is to keep pressing from beginning to end.",
      "Oft heißt es: herumschleudern. In Wahrheit braucht die Drehung wenig Kraft. Schwer ist, den Druck von Anfang bis Ende zu halten.",
    ),
    t(
      "板尾离雪一拳高就够了。动画里翘得更高，是为了看得清。",
      "A fist’s height under the tail already looks good. The animation shows more, to make it easy to see.",
      "Eine Faust hoch Luft unter dem Tail sieht schon gut aus. Die Animation zeigt mehr, damit man es besser sieht.",
    ),
    t(
      "在有些教练资料里，绕板头转一次叫 nose roll，一圈接一圈连着转才叫 butter。查视频时两个词都试试。",
      "Some instructors’ manuals call a single turn round the nose a nose roll, and only linked ones a butter. Try both words when you look for videos.",
      "In manchen Lehrunterlagen heißt eine einzelne Drehung um die Nose Noseroll, erst mehrere verbundene heißen Butter. Bei der Videosuche beide Wörter probieren.",
    ),
  ],
  drill: [
    t(
      "平地上穿着板站好，扶住同伴的手：压住板头，板尾绕前脚转四分之一圈，再转回来。五次，板尾都不落。",
      "Strapped in on the flat, holding a friend’s hands: press the nose, take the tail a quarter of the way round the front foot and back again. Five times, and the tail stays up.",
      "Angeschnallt im Flachen, an den Händen einer zweiten Person: Nose drücken, das Tail eine Vierteldrehung um den vorderen Fuß führen und wieder zurück. Fünfmal, und das Tail bleibt oben.",
    ),
    t(
      "几乎平的绿道，软雪最好。慢滑着做，先四分之一圈再转回来，稳了再转满半圈。",
      "On an almost level green, best in soft snow, do it gliding slowly: a quarter turn and back first, and half a circle once that is steady.",
      "Auf einer fast ebenen Piste, am besten bei weichem Schnee, in langsamer Fahrt: erst eine Vierteldrehung und zurück, und wenn das sitzt, den halben Kreis.",
    ),
    t(
      "一次只练一个方向。外转熟了再练内转：背先朝山下，靠山上的就换成前刃。熟了以后手收小，头一转就够。",
      "One direction at a time. When frontside is easy, try backside: your back faces downhill first, and the uphill edge is now the toe edge. Later the hand does less and less, and a turn of the head is enough.",
      "Immer nur eine Richtung üben. Sitzt Frontside, kommt Backside: Zuerst zeigt der Rücken ins Tal, und bergseitig liegt nun die Zehenkante. Später wird die Handbewegung kleiner, eine Kopfdrehung genügt.",
    ),
  ],
  pass: [
    t(
      "慢滑时压住板头两拍，转完半圈板尾才落下，接着反脚滑稳",
      "Gliding slowly, you hold the nose for two beats, the tail comes down only after the half circle, and you ride on steadily switch",
      "In langsamer Fahrt hältst du die Nose zwei Takte, das Tail setzt erst nach dem halben Kreis auf, und du fährst ruhig switch weiter",
    ),
  ],
  safety: [
    t(
      "压着板头几乎刹不了车。只在几乎平、又宽又少人的地方练，转之前先看山上。",
      "With the nose pressed you can hardly brake. Practise only where it is almost level, wide and quiet, and look uphill before you turn.",
      "Mit gedrückter Nose kannst du kaum bremsen. Nur üben, wo es fast eben, breit und leer ist, und vor der Drehung bergauf schauen.",
    ),
    t(
      "第一次别在冰面和陡坡上练：坡一陡，还没找到平衡，速度就上来了。",
      "Not on ice and not on a steep slope the first time: there you pick up speed before you have found your balance.",
      "Beim ersten Mal nicht auf Eis und nicht im Steilen: Dort wirst du schnell, bevor du das Gleichgewicht gefunden hast.",
    ),
    t(
      "外转时前刃卡雪，人会往前扑：握拳，用前臂着地，别伸直手去撑。头盔、护腕、护臀都戴。",
      "If the toe edge catches in a frontside turn, you fall forward: make fists, land on your forearms and do not reach out with straight arms. Wear a helmet, wrist guards and padded shorts.",
      "Verkantet Frontside die Zehenkante, fällst du nach vorn: Fäuste machen, auf den Unterarmen landen, nicht mit gestreckten Armen abstützen. Helm, Handgelenkschützer und Hüftschutz tragen.",
    ),
  ],
  src: ["CASI", "CASI-L2", "PSIA-list", "PSIA-nw", "WS-roll", "studio-press", "domi-butter", "addiction-butter"],
};

export const BUTTER_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "steer",
    works: { scene: "butter", beat: "sweep" },
    text: t(
      "手臂猛甩，板头没压住，转到一半就卡刃。先压住两拍，板尾离了雪，轻轻一带就转。",
      "Fling your arms over a flat board, and an edge catches. Press the nose first, and a light lead turns it.",
      "Arme schleudern, Brett flach: Es verkantet. Erst die Nose drücken, dann genügt ein leichter Impuls.",
    ),
    told: [
      t("想转起来，就猛甩手臂", "To spin, you fling your arms round", "Zum Drehen schleuderst du die Arme"),
      t("板头没压住，横着卡刃，往前扑", "The nose is not pressed: the flat board catches", "Die Nose ist nicht gedrückt: Das Brett verkantet"),
      t("先压住板头，数两拍", "Press the nose first, count two", "Erst die Nose drücken, bis zwei zählen"),
      t("像圆规：前脚是针尖，板尾画圈", "Like compasses, round your front foot", "Wie ein Zirkel um den vorderen Fuß"),
      t("转完才放下板尾，反脚滑走", "Turn done, tail down: ride switch", "Fertig gedreht, Tail ab: switch weiter"),
    ],
    sure: t("转完半圈以前，板尾一次也没碰雪。", "Until you are all the way round, the tail stays off the snow.", "Bis du ganz herum bist, berührt das Tail nie den Schnee."),
    helps: t("把压板和转体连起来的平地花式", "flat-ground tricks that link presses and spins", "Flat-Tricks, die Presses und Drehungen verbinden"),
    when: t(
      "压板头能停两拍，平地 180 也能一次转完以后。这一课把两样合在一起：一头压弯，另一头离着雪转过去。",
      "Once you can hold a nose press for two beats and get round a sliding 180 in one go. Here the two come together: one end bends, and the other goes round clear of the snow.",
      "Sobald du einen Nosepress zwei Takte halten kannst und der gerutschte 180 in einem Zug klappt. Hier kommt beides zusammen: Ein Ende biegt sich, das andere dreht über dem Schnee herum.",
    ),
    after: {
      lesson: "slide-half",
      text: t("平地 180 转的时候整块板都挨着雪，重心在两脚中间。黄油转先把重心放到前脚上，板尾离了雪再转。", "In the sliding 180 the whole board stays on the snow and your weight is between your feet. In a butter your weight goes over the front foot first, and the board turns with its tail in the air.", "Beim gerutschten 180 liegt das ganze Brett auf dem Schnee, das Gewicht ist zwischen den Füßen. Beim Butter geht das Gewicht zuerst über den vorderen Fuß, und das Brett dreht mit dem Tail in der Luft."),
    },
    care: t("只在几乎平、少人的地方练", "Only where it is almost level and quiet", "Nur wo es fast eben und leer ist"),
  },
  captions: {
    butter: {
      steps: {
        press: t("髋到前脚上方，板尾离雪，数两拍。", "Hips over the front foot, tail up: count two.", "Hüfte über den vorderen Fuß, Tail hoch: bis zwei zählen."),
        lead: t("头先转，前手指身后，髋留在前脚上。", "Hips stay; head first, the front hand points behind you.", "Hüfte bleibt, Kopf zuerst, die Hand zeigt nach hinten."),
        sweep: t("板尾绕前脚扫过去，脚趾轻轻往上勾。", "The tail sweeps round the front foot; toes slightly up.", "Das Tail schwingt um den vorderen Fuß, Zehen leicht hoch."),
        down: t("转完半圈，髋回中间，板尾轻轻落下。", "Round? Hips back to the middle, and the tail sinks softly.", "Herum? Hüfte zurück zur Mitte, das Tail sinkt sanft."),
      },
      slips: {
        whip: [
          t("手臂猛甩，板头没压住，前刃卡住。", "Arms flung, nose not pressed: the toe edge catches.", "Arme geschleudert, Nose nicht gedrückt: Es verkantet."),
          t("先踩实前脚，数两拍，手再动。", "Stand on the front foot, count two, then move the hand.", "Auf den vorderen Fuß stehen, bis zwei zählen, dann die Hand."),
        ],
        deflate: [
          t("重心回到中间，板尾落下，横着停住。", "Weight back in the middle: the tail drops, you stop across.", "Gewicht zurück zur Mitte: Das Tail fällt, du stehst quer."),
          t("髋一直在前脚上方，直到板转完。", "Keep your hips over the front foot until the turn is done.", "Lass die Hüfte bis zum Schluss über dem vorderen Fuß."),
        ],
      },
    },
  },
};
