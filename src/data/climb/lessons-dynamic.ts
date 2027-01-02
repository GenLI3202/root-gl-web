import type { ClimbRef } from "./refs";
import { t } from "./text";
import type { ClimbLesson } from "./types";

/** As the tree has it: top-coordination */
export const DYNAMIC_LESSONS: ClimbLesson[] = [
  {
    id: "top-coordination",
    level: "dynamic",
    title: t("动态协调", "Coordination moves", "Koordinationszüge"),
    ask: t("跑两步再跳、两只手接力，怎么才不乱？", "Two steps, a jump, one hand after the other: how do I keep it in order?", "Zwei Schritte, ein Sprung, dann die Hände nacheinander: Wie komme ich nicht durcheinander?"),
    lead: t(
      "先慢走一遍，念出手脚的顺序；跑的时候眼睛先盯脚点，踩实了再抬头，中间不停。",
      "Walk it once and say the order of hands and feet; then run with your eyes on the footholds, look up once the foot is down, and never stop in between.",
      "Geh es einmal langsam ab und sag die Reihenfolge laut; lauf dann mit Blick auf die Tritte, schau erst auf, wenn der Fuß steht, und halt nirgends an.",
    ),
    parts: [
      {
        scene: "runjump",
        steps: [
          {
            id: "walk",
            name: t("先慢走一遍", "Walk it first", "Erst langsam gehen"),
            text: t("不跳，把要踩的两处走过去，念出顺序：左脚、右脚、左手、右手。{practice}", "No jump yet. Step on both places and say the order: left foot, right foot, left hand, right hand. {practice}", "Noch kein Sprung. Steig auf beide Stellen und sag die Reihenfolge: linker Fuß, rechter Fuß, linke Hand, rechte Hand. {practice}"),
          },
          {
            id: "run",
            name: t("跑起来", "Run", "Loslaufen"),
            text: t("两步连着，眼睛看脚点。{practice}", "Two steps without a break, eyes on the footholds. {practice}", "Zwei Schritte ohne Pause, Blick auf die Tritte. {practice}"),
          },
          {
            id: "push",
            name: t("蹬出去", "Push off", "Abdrücken"),
            text: t("右脚踩实了才抬头，往前往上蹬。{practice}", "Look up only when the right foot is down, and push forward and up. {practice}", "Schau erst auf, wenn der rechte Fuß steht, und drück dich nach vorn oben ab. {practice}"),
          },
          {
            id: "first",
            name: t("左手拉一把", "Left hand pulls", "Links ziehen"),
            text: t("左手拉一下中间的点，让身体继续往前。别在这个点上挂住。{practice}", "Your left hand pulls on the middle hold and your body keeps moving. Do not stop to hang on it. {practice}", "Die linke Hand zieht am Zwischengriff, der Körper bleibt in Bewegung. Häng dich nicht daran. {practice}"),
          },
          {
            id: "second",
            name: t("右手抓住", "Right hand catches", "Rechts fassen"),
            text: t("看准最后的点，右手抓住。", "Look right at the last hold and take it with your right hand.", "Schau genau auf den letzten Griff und fass ihn mit rechts."),
          },
          {
            id: "hold",
            name: t("等身体停住", "Let the swing die", "Ausschwingen"),
            text: t("胳膊弯一点，肚子收紧，等身体停住。{practice}", "Bend your arms a little, tighten your belly and wait until you hang still. {practice}", "Arme etwas beugen, Bauch anspannen und warten, bis du ruhig hängst. {practice}"),
          },
        ],
        mistakes: [
          {
            id: "eyes",
            name: t("太早看手点", "Looking up too soon", "Zu früh nach oben schauen"),
            look: t("脚还没踩实，眼睛已经去找手点，脚就踩空了。", "The eyes leave for the handhold before the foot is down, and the foot misses.", "Der Blick geht zum Griff, bevor der Fuß steht, und der Fuß tritt daneben."),
            fix: t("鞋底感觉到踩实了，再抬头。", "Feel the hold under your shoe, then look up.", "Erst den Tritt unter der Sohle spüren, dann aufschauen."),
          },
          {
            id: "stop",
            name: t("踩上去停一下", "A stop on the way", "Unterwegs anhalten"),
            look: t("中间一停，跑出来的速度没了，差一截够不到。", "One stop, and the speed from the run is gone: you fall short.", "Ein Halt, und der Schwung vom Anlauf ist weg: Du kommst zu kurz."),
            fix: t("没把握就先练短的：两步走稳了，再连起来跑。", "Not sure? Take a shorter one. Walk both steps until they are steady, then run them together.", "Unsicher? Nimm etwas Kürzeres. Geh beide Schritte, bis sie sitzen, dann lauf sie am Stück."),
          },
          {
            name: t("跳得离墙太远", "Jumping away from the wall", "Zu weit weg von der Wand"),
            look: t("人往外飞，手点更难够。", "You fly outward, and the hold gets further away.", "Du fliegst nach außen, und der Griff rückt weg."),
            fix: t("最后一脚把身体往手点那边送，胯别离开墙。", "Let the last push send your body toward the handhold, and keep your hips near the wall.", "Drück den Körper mit dem letzten Fuß Richtung Griff und halt die Hüfte nah an der Wand."),
          },
        ],
      },
    ],
    points: [
      t("跑出来的速度一路接着用，后面才省力。中间哪一下停，哪一下就得重新发力。{practice}", "The speed from the run is carried along the whole way, and that saves strength. Wherever you stop, you have to start again. {practice}", "Der Schwung aus dem Anlauf trägt dich den ganzen Weg, das spart Kraft. Wo du anhältst, musst du neu anfangen. {practice}"),
      t("一份比赛研究这样定：两秒之内，手脚接连碰点至少三次。{study}", "One competition study defines it as at least three contacts of hands or feet within two seconds. {study}", "Eine Wettkampfstudie versteht darunter mindestens drei Kontakte von Händen oder Füßen in zwei Sekunden. {study}"),
      t("一条难的先拆开：单练跑的两步，单练最后一抓，再合起来。{practice}", "Take a hard one apart: the two steps on their own, the last catch on its own, then together. {practice}", "Zerleg einen schweren Zug: erst nur die zwei Schritte, dann nur den letzten Griff, dann zusammen. {practice}"),
    ],
    drill: [
      t("贴着地面的大造型上跑两步，不跳，走稳再跑，来回 5 趟。{practice}", "Run two steps across big volumes just above the mat, no jump. First walk, then run, 5 times. {practice}", "Zwei Schritte über große Volumen knapp über der Matte, ohne Sprung. Erst gehen, dann laufen, 5-mal. {practice}"),
      t("同一个跳，一次最多练 15 到 30 分钟。动作变慢、脚开始踩偏，没到时间也收工。{practice}", "No more than 15 to 30 minutes on one jump. When you get slow or your feet start to miss, stop, even before that. {practice}", "Höchstens 15 bis 30 Minuten an einem Sprung. Wirst du langsamer oder treten die Füße daneben, hör auf, auch früher. {practice}"),
    ],
    pass: [
      t("连着三次，两只脚都踩准各自的脚点，左右手也都接上。", "Three times in a row each foot hits its own foothold and both hands catch.", "Dreimal hintereinander trifft jeder Fuß seinen Tritt, und beide Hände fassen."),
    ],
    safety: [
      t("先学会死点、动态跳和落地，再来试这个。热身做足，累了不做。{advice}", "Learn the deadpoint, the dyno and how to land first. Warm up well, and do not do this when you are tired. {advice}", "Lern erst Toter Punkt, Dyno und Landen. Gut aufwärmen und nicht müde üben. {advice}"),
      t("脚踩空时人是横着掉的，落地常常只有一只脚。挑低的线，看清下面和旁边的造型。", "When a foot misses you fall sideways, often onto one leg. Choose low problems and look at the volumes below and beside you.", "Tritt ein Fuß daneben, fällst du seitlich, oft auf ein Bein. Nimm niedrige Boulder und schau auf die Volumen darunter und daneben."),
      t("一家专科门诊报告，跑跳落空后的腿伤在变多，没有给出比例。{study}", "One specialist clinic reports more and more leg injuries from missed run-and-jumps, without giving a rate. {study}", "Eine Fachambulanz berichtet von immer mehr Beinverletzungen nach missglückten Run-and-Jumps, ohne eine Rate zu nennen. {study}"),
      t("慕尼黑一家急诊的 447 处抱石伤里，脚踝占 36.7%，膝盖占 16.8%。{study}", "Among 447 bouldering injuries at one Munich emergency department, 36.7% were ankles and 16.8% knees. {study}", "Von 447 Boulderverletzungen in einer Münchner Notaufnahme betrafen 36,7 % den Knöchel und 16,8 % das Knie. {study}"),
    ],
    strength: ["ROCK_LEGS", "ROCK_PULL"],
    src: ["grundkurs-modern", "einfach-springen", "berry-moves", "larson-dynamic", "mckellar-2023", "vsbk-boulder", "winter-praevention", "eichler-2023", "muller-2022"],
  },
];

/** What these lessons cite and no lesson before them does */
export const DYNAMIC_REFS: Record<string, ClimbRef> = {
  "grundkurs-modern": {
    text: "Grundkurs Bouldern. Modern Style: Tipps für Boulder im Parkour-Stil. 2019.",
    url: "https://grundkurs-bouldern.de/2019/03/modern-style-tipps-fuer-boulder-im-parkour-stil/",
  },
  "einfach-springen": {
    text: "einfachfesthalten.de. Folge 79: Springen beim Bouldern.",
    url: "https://einfachfesthalten.de/folge79",
  },
  "berry-moves": {
    text: "Berry N. Climbing Moves You Might See in the Paris 2024 Olympics, and How to Do Them. UKClimbing. 2024.",
    url: "https://www.ukclimbing.com/articles/skills/climbing_moves_you_might_see_in_the_paris_2024_olympics_-_and_how_to_do_them-15856",
  },
  "larson-dynamic": {
    text: "Larson J. Uncoordinated? Here are Three Drills to Improve Your Dynamic Movement. Climbing. 2021.",
    url: "https://www.climbing.com/skills/how-to-master-climbing-dynos/",
  },
  "mckellar-2023": {
    text: "McKellar BJ, Coates AM, Cohen JN, Burr JF. Time management strategies of rock climbers in World Cup bouldering finals. J Hum Kinet. 2023;86:165-174.",
    url: "https://doi.org/10.5114/jhk/159652",
  },
  "winter-praevention": {
    text: "Winter S. Bouldern: sicherer durch Aufwärmen, Fallschule und Spotten!? Teil 2. bergundsteigen. 2024;128:52-62.",
    url: "https://assets.bergundsteigen.com/2024/09/bergundsteigen-128_seite-52-62-sicherer-bouldern-teil2-praevention.pdf",
  },
  "eichler-2023": {
    text: "Eichler M, Lutter C, Morris P, Schöffl V. \u201cRun-and-jump failure\u201d: new injury patterns in indoor bouldering. Sportverletz Sportschaden. 2023.",
    url: "https://doi.org/10.1055/a-2197-6017",
  },
};
