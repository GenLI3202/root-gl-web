import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

export const OLLIE: SnowLesson = {
  id: "ollie",
  level: "tricks",
  title: t("豚跳", "The ollie", "Ollie"),
  lead: t(
    "不靠跳台，在平地上带着板跳起来：先把板尾压弯，再让它弹。",
    "Jump with the board from flat ground, without a ramp: bend the tail, then let it spring.",
    "Mit dem Brett aus dem Flachen springen, ohne Schanze: das Tail biegen und federn lassen.",
  ),
  parts: [
    {
      scene: "ollie",
      steps: [
        {
          id: "low",
          name: t("蹲到后脚上", "Low over the rear foot", "Tief über den hinteren Fuß"),
          text: t(
            "缓坡直滑，板底放平。一边往下蹲，一边把髋挪到后脚上方，和压板尾一样。肩膀别往后倒。",
            "Glide straight with the base flat. Sink down and slide your hips over the rear foot, as in a tail press. The shoulders do not fall back.",
            "Geradeaus gleiten, Belag flach. Tief gehen und die Hüfte über den hinteren Fuß schieben, wie beim Tailpress. Die Schultern kippen nicht nach hinten.",
          ),
        },
        {
          id: "lift",
          name: t("抬起前膝", "Front knee up", "Vorderes Knie hoch"),
          text: t(
            "前膝往上提，板头离雪，板尾弯到最多。这一下要觉得后脚外侧被板顶着。",
            "Draw the front knee up: the nose leaves the snow and the tail bends the most. You feel the board push back under the outside of the rear foot.",
            "Das vordere Knie hochziehen: Die Nose verlässt den Schnee, das Tail biegt sich am stärksten. Außen am hinteren Fuß spürst du, wie das Brett gegendrückt.",
          ),
        },
        {
          id: "push",
          name: t("后腿蹬", "Push with the rear leg", "Mit dem hinteren Bein abstoßen"),
          text: t(
            "紧接着后腿快速蹬直。板尾弹回来，这一弹加上这一蹬，人和板就离开雪面。",
            "Right after it, push the rear leg straight, quickly. The tail snaps back; that spring and your push together take you off the snow.",
            "Gleich danach das hintere Bein schnell strecken. Das Tail schnellt zurück, Federn und Abstoß zusammen heben dich vom Schnee.",
          ),
        },
        {
          id: "level",
          name: t("收后膝，板变平", "Rear knee up, board level", "Hinteres Knie hoch, Brett gerade"),
          text: t(
            "离雪以后把后膝也收上来，两膝一样高，板就平了。头朝着去的方向，手别乱挥。",
            "Off the snow, draw the rear knee up too. With both knees level the board is level. Look where you are going and keep your hands quiet.",
            "In der Luft auch das hintere Knie hochziehen. Sind beide Knie gleich hoch, liegt das Brett gerade. Blick in Fahrtrichtung, Hände ruhig.",
          ),
        },
        {
          id: "land",
          name: t("两脚一起落", "Land on both feet", "Mit beiden Füßen landen"),
          text: t(
            "腿先伸一点去够雪，两只脚同时碰到，髋、膝、踝马上一起弯下去。对了的话只听见一声，不是两声。",
            "Reach for the snow with your legs, touch down with both feet at once, and bend hips, knees and ankles as you do. Done right, you hear one sound, not two.",
            "Die Beine dem Schnee entgegenstrecken, mit beiden Füßen zugleich aufsetzen und sofort in Hüfte, Knien und Sprunggelenken nachgeben. Richtig ist es, wenn du ein Geräusch hörst, nicht zwei.",
          ),
        },
      ],
      mistakes: [
        {
          id: "hop",
          name: t("青蛙跳：两脚一起蹬", "The frog: both feet push at once", "Der Frosch: Beide Füße stoßen zugleich"),
          look: t(
            "两条腿同时蹬，胳膊往天上甩。板从头到尾是直的，没东西可弹，几乎离不开雪。",
            "Both legs push together and the arms fly up. The board stays straight, nothing springs, and you hardly leave the snow.",
            "Beide Beine stoßen zugleich, die Arme fliegen hoch. Das Brett bleibt gerade, nichts federt, und du kommst kaum vom Schnee weg.",
          ),
          fix: t(
            "拆开做：先压住板尾停一拍，再提前膝，再蹬后腿。熟了以后三下连成一下。",
            "Take it apart: hold a tail press for a beat, lift your front knee, then push off with your rear leg. Later the three become one.",
            "Zerleg es: den Tailpress einen Takt halten, das vordere Knie hochziehen, dann mit dem hinteren Bein abstoßen. Später wird daraus eine Bewegung.",
          ),
        },
        {
          id: "behind",
          name: t("躺着飞：肩膀留在后面", "Flying on your back: shoulders behind", "Im Liegen fliegen: Schultern hinten"),
          look: t(
            "起跳时上身往后倒，空中收不平，板尾先落，接着就是屁股。",
            "The upper body tips back at the start and the board never gets level. The tail lands first, and your seat right after it.",
            "Der Oberkörper kippt beim Absprung zurück, das Brett wird nie gerade. Erst landet das Tail, gleich danach der Hintern.",
          ),
          fix: t(
            "往后挪的是髋，肩膀一直在板的上方。空中想着把后膝收上来。",
            "It is the hips that go back; the shoulders stay over the board. In the air, think of the rear knee coming up.",
            "Nach hinten geht die Hüfte, die Schultern bleiben über dem Brett. In der Luft an das hintere Knie denken: hoch damit.",
          ),
        },
        {
          id: "stiff",
          name: t("踩高跷：直着腿落地", "On stilts: landing on straight legs", "Auf Stelzen: Landung mit steifen Beinen"),
          look: t(
            "腿是直的，没有东西缓冲，膝盖和腰挨一下硬的，人还会被弹起来。",
            "Straight legs take nothing up: your knees and back get the jolt, and it throws you up again.",
            "Steife Beine fangen nichts ab: Knie und Rücken bekommen den Stoß, und er wirft dich noch einmal hoch.",
          ),
          fix: t(
            "伸腿去够雪，一碰到就弯。试试落得没有声音。",
            "Reach with your legs and bend the moment you touch. Try to land without a sound.",
            "Die Beine strecken sich dem Schnee entgegen und beugen sich bei der Berührung. Versuch, lautlos zu landen.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "常听说“用力往上跳”。更准的说法是先压后弹：板尾弯得越多，弹得越高，腿只是赶在它弹的那一下蹬。",
      "People say “jump hard”. Nearer the truth: first bend, then spring. The more the tail bends, the higher it throws you; the leg only pushes at the right moment.",
      "Oft heißt es: kräftig hochspringen. Genauer ist: erst biegen, dann federn. Je mehr sich das Tail biegt, desto höher wirft es dich; das Bein stößt nur im richtigen Moment.",
    ),
    t(
      "前膝先上，后膝后上，所以板是一头一头离开雪的，在空中才变平。",
      "Front knee first, rear knee second: the board leaves the snow end by end and is level only in the air.",
      "Erst das vordere Knie, dann das hintere: Das Brett verlässt den Schnee Ende für Ende und wird erst in der Luft gerade.",
    ),
  ],
  drill: [
    t(
      "平地原地：压住板尾数三下，找到后脚外侧被顶住的位置，再从那里蹬。十次。",
      "Standing on the flat: hold a tail press for three counts, feel the board push back under the outside of the rear foot, and push off from there. Ten times.",
      "Im Stand: den Tailpress drei Takte halten, spüren, wie das Brett außen am hinteren Fuß gegendrückt, und von dort abstoßen. Zehnmal.",
    ),
    t(
      "最缓的绿道直滑，板放平，慢慢滑着跳。先不求高，只求两脚一声落地。",
      "Straight down the gentlest green with a flat board, slowly. Never mind the height: one sound on landing is the aim.",
      "Geradeaus auf der flachsten Piste, Brett flach, langsam. Höhe ist egal, Ziel ist ein einziges Geräusch bei der Landung.",
    ),
    t(
      "在雪上划一条线，跨过去；再换成一副手套，再换成一根平放的竹竿。",
      "Draw a line in the snow and clear it; then a pair of gloves, then a bamboo cane lying flat.",
      "Eine Linie in den Schnee ziehen und darüber springen, dann über ein Paar Handschuhe, dann über einen flach liegenden Bambusstab.",
    ),
  ],
  pass: [
    t(
      "慢滑时能跳过一副手套，落地一声，接着滑走",
      "Gliding slowly, you clear a pair of gloves, land with one sound and ride on",
      "In langsamer Fahrt springst du über ein Paar Handschuhe, landest mit einem Geräusch und fährst weiter",
    ),
  ],
  safety: [
    t(
      "板是斜的、立着刃的时候别跳：落下来先碰到的那条刃会绊住板。",
      "Do not jump with the board across or on edge: whichever edge touches first on landing will trip it.",
      "Nicht springen, wenn das Brett quer oder auf der Kante steht: Die Kante, die zuerst aufsetzt, bringt es zum Stolpern.",
    ),
    t(
      "起跳前看山上，也看落地的那一段有没有人、有没有冰。冰面和人多的地方不跳。",
      "Look uphill before you jump, and look at where you will land: no people, no ice. Never on ice or in a crowd.",
      "Vor dem Sprung bergauf schauen und auf die Landestelle: keine Leute, kein Eis. Nicht auf Eis und nicht im Gedränge.",
    ),
    t(
      "头盔、护腕、护臀都戴。往后坐倒时手握拳收在胸前。",
      "Wear a helmet, wrist guards and padded shorts. If you sit down backward, keep your fists at your chest.",
      "Helm, Handgelenkschützer und Hüftschutz tragen. Setzt du dich nach hinten, Fäuste an die Brust.",
    ),
  ],
  src: ["CASI", "CASI-L2", "studio-ollie", "domi-ollie", "mobile-ollie"],
};

export const OLLIE_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "steer",
    works: { scene: "ollie", beat: "level" },
    text: t(
      "两脚一起使劲蹬，板是直的，跳不起来。先蹲到后脚上把板尾压弯，它会把人弹起来。",
      "Push with both feet and the flat board gives you nothing. Bend the tail first, and it throws you up.",
      "Stoßen beide Füße zugleich, federt nichts. Biege erst das Tail, dann wirft es dich hoch.",
    ),
    told: [
      t("想跳起来，就两脚一起蹬、甩手", "To jump, you push with both feet", "Zum Springen stoßen beide Füße zugleich"),
      t("板没弯，几乎离不开雪", "The board never bends: hardly any air", "Das Brett biegt sich nicht: kaum Luft"),
      t("先蹲到后脚上，把板尾压弯", "First sink over the rear foot, bend the tail", "Erst tief über den hinteren Fuß: Tail biegen"),
      t("后腿一蹬，板尾弹回来", "Push with the rear leg: the tail springs back", "Hinteres Bein stößt ab, das Tail federt zurück"),
      t("两脚一起落，膝盖马上弯", "Land on both feet, knees give at once", "Auf beiden Füßen landen, Knie geben nach"),
    ],
    sure: t("跳过一副手套，落地只有一声。", "You clear a pair of gloves and land with one sound.", "Du springst über Handschuhe und landest mit einem Geräusch."),
    helps: t("跨过小沟、小雪块，也给跳的动作打底", "small ruts and lumps, and a start for jumping", "kleine Rinnen, Klumpen und den Anfang vom Springen"),
    when: t(
      "压板尾能停住两拍以后。雪道上的小沟、冻硬的雪块可以直接跨过去；跳转 180 从这一下开始，上跳台时也用得上蹬的时机。",
      "Once you can hold a tail press for two beats. It takes you over small ruts and frozen lumps. The 180 off the snow starts with it, and the timing of the push helps on jumps in the park.",
      "Sobald du einen Tailpress zwei Takte halten kannst. So kommst du über kleine Rinnen und gefrorene Klumpen. Der 180 im Sprung beginnt damit, und das Gefühl für den Abstoß hilft am Kicker im Park.",
    ),
    after: {
      lesson: "press",
      text: t("压板是把板尾压弯再慢慢放回去。豚跳在弯得最多的那一刻蹬一脚，让它弹。", "In a press you bend the tail and let it come back slowly. In an ollie you push at the moment it is bent the most, and let it spring.", "Beim Press biegst du das Tail und lässt es langsam zurück. Beim Ollie stößt du ab, wenn es am stärksten gebogen ist, und lässt es federn."),
    },
    care: t("板放平再跳，先看落地处", "Flat board first, and look where you land", "Brett flach, erst die Landung anschauen"),
  },
  captions: {
    ollie: {
      steps: {
        low: t("一边蹲，一边把髋挪到后脚上方。", "Sink down and slide your hips over the rear foot.", "Tief gehen und die Hüfte über den hinteren Fuß schieben."),
        lift: t("抬起前膝，板头离雪，板尾压弯。", "Front knee up: the nose lifts, the tail bends.", "Vorderes Knie hoch: Die Nose steigt, das Tail biegt sich."),
        push: t("后腿快蹬，板尾弹起来。", "Push the rear leg straight, fast: the tail springs.", "Hinteres Bein schnell strecken: Das Tail federt."),
        level: t("收后膝，两膝一样高，板就平了。", "Rear knee up: both knees level, and so is the board.", "Hinteres Knie hoch: Beide gleich hoch, Brett gerade."),
        land: t("两脚一起落，膝盖马上弯。", "Land on both feet at once and bend your knees right away.", "Beide Füße zugleich aufsetzen, die Knie geben nach."),
      },
      slips: {
        hop: [
          t("两脚一起蹬，板是直的，弹不起来。", "Both feet push, the board stays straight: no spring.", "Beide Füße stoßen zugleich, das Brett federt nicht."),
          t("先压弯板尾，再用后腿蹬。", "Bend the tail first, then push with the rear leg.", "Erst das Tail biegen, dann mit dem hinteren Bein stoßen."),
        ],
        behind: [
          t("肩膀留在后面，板尾先落，坐倒。", "Shoulders behind: the tail lands first, then your seat.", "Schultern hinten: Erst landet das Tail, dann der Hintern."),
          t("肩膀在板上方，空中把后膝收上来。", "Shoulders over the board, rear knee up in the air.", "Schultern über dem Brett, hinteres Knie in der Luft hoch."),
        ],
        stiff: [
          t("腿直着落，硬的一下全到膝盖上。", "Landing on straight legs, your knees take the jolt.", "Mit steifen Beinen landet der ganze Stoß in den Knien."),
          t("腿伸出去够雪，一碰到就弯。", "Reach for the snow, and bend as soon as you touch.", "Streck die Beine zum Schnee und beug sie beim Aufsetzen."),
        ],
      },
    },
  },
};
