import type { SnowLesson } from "./types";
import { STRAIGHT_LESSON } from "./lessons-lift";
import { t } from "./text";

/** The first gentle slope: sideslipping on either edge */
export const GENTLE_LESSONS: SnowLesson[] = [
  STRAIGHT_LESSON,
  {
    id: "slip-heel",
    level: "gentle",
    title: t("后刃推坡", "Sideslip, heel edge", "Seitrutschen auf der Fersenkante"),
    lead: t(
      "面朝山下，用脚尖当油门和刹车，想滑多快就多快，想停就停。",
      "Facing downhill, use your toes as throttle and brake: slide as fast as you like, stop when you like.",
      "Mit Blick ins Tal nutzt du die Zehen als Gas und Bremse: rutsch so schnell du willst, halte an, wann du willst.",
    ),
    parts: [
      {
        scene: "slip_heel",
        steps: [
          {
            id: "stand",
            name: t("站住", "Stand still", "Ruhig stehen"),
            text: t(
              "板横在滚落线上，脚尖勾着，后刃吃住雪。膝盖弯，屁股在后刃正上方，像坐在高脚凳边上。",
              "Board across the fall line, toes up, heel edge biting. Knees bent, hips right over the heel edge, as if perched on a bar stool.",
              "Brett quer zur Falllinie, Zehen hoch, Fersenkante greift. Knie gebeugt, Hüfte genau über der Fersenkante, wie auf einem Barhocker.",
            ),
          },
          {
            id: "ease",
            name: t("脚尖放一点，开始滑", "Ease the toes, slide", "Zehen etwas senken, rutschen"),
            text: t(
              "两只脚的脚尖一起放低一点点，刃变平一些，板就往下推。身体别动，只动脚踝。",
              "Lower both feet's toes a touch together. The edge flattens a little and the board slips down. Only your ankles move.",
              "Beide Fußspitzen gemeinsam ein wenig senken. Die Kante wird flacher, das Brett rutscht. Nur die Sprunggelenke arbeiten.",
            ),
          },
          {
            id: "press",
            name: t("勾脚尖，刹车", "Toes up, brake", "Zehen hoch, bremsen"),
            text: t(
              "脚尖慢慢勾起来，同时往下坐一点。刃越立，停得越快。",
              "Pull your toes up smoothly and sink a little. The more the board tilts, the faster you stop.",
              "Die Zehen sanft hochziehen und etwas tiefer gehen. Je mehr die Kante steht, desto schneller hältst du.",
            ),
          },
          {
            id: "stop",
            name: t("停稳，再来", "Stop, then again", "Stehen, dann weiter"),
            text: t(
              "停下来站两秒，看看前面，再放脚尖。",
              "Stand for two seconds, look ahead, then ease the toes again.",
              "Zwei Sekunden stehen, nach vorn schauen, dann wieder die Zehen senken.",
            ),
          },
        ],
        mistakes: [
          {
            id: "look",
            name: t("弯腰看板", "Bent over, eyes on the board", "Vorgebeugt, Blick aufs Brett"),
            look: t(
              "怕，就低头找脚。腿跟着直了，屁股翘到后面，刃时有时无。",
              "Fear makes you look down. The legs straighten, the seat sticks out and the edge comes and goes.",
              "Aus Angst schaust du nach unten. Die Beine strecken sich, der Po geht raus, die Kante greift mal, mal nicht.",
            ),
            fix: t(
              "在山下找一棵树盯着，用脚感觉刃，不用眼睛找。",
              "Pick a tree below and keep your eyes on it. Feel the edge with your feet, don't look for it.",
              "Such dir unten einen Baum und schau ihn an. Spür die Kante mit den Füßen, statt sie zu suchen.",
            ),
          },
          {
            id: "uneven",
            name: t("一头先跑了", "One end runs off", "Ein Ende läuft weg"),
            look: t(
              "重量偏到一只脚上，那头先往下冲，板慢慢指向山下，越滑越快。",
              "Your weight sits on one foot, that end drops first, the board turns downhill and picks up speed.",
              "Dein Gewicht liegt auf einem Fuß, dieses Ende läuft voraus, das Brett dreht talwärts und wird schneller.",
            ),
            fix: t(
              "髋回到板中间，两只脚一样用力。已经跑起来了就勾紧两个脚尖。",
              "Bring your hips back to the middle and press both feet evenly. Already moving? Pull both toes up hard.",
              "Hüfte zurück in die Mitte, beide Füße gleich belasten. Fährst du schon los, beide Zehen kräftig hochziehen.",
            ),
          },
          {
            id: "flat",
            name: t(
              "放平了，前刃挂住",
              "Too flat, toe edge catches",
              "Zu flach, Zehenkante verkantet",
            ),
            look: t(
              "脚尖放过头，山下的前刃碰到雪，人往前扑。",
              "Toes too low: the downhill toe edge touches and you pitch forward.",
              "Zehen zu tief: Die talseitige Zehenkante berührt den Schnee und du kippst nach vorn.",
            ),
            fix: t(
              "一毫米一毫米地放。感觉要快了就先勾回来。",
              "Release a millimetre at a time. Getting fast? Pull the toes back up first.",
              "Millimeter für Millimeter nachgeben. Wird es schnell, erst die Zehen wieder hochziehen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "山上那条刃（后刃）吃雪，山下那条刃一直抬着。这是单板最重要的一条规矩。",
        "The uphill (heel) edge bites, the downhill edge stays lifted. It is the most important rule on a snowboard.",
        "Die bergseitige Kante (Ferse) greift, die talseitige bleibt oben. Das ist die wichtigste Regel auf dem Snowboard.",
      ),
      t(
        "速度靠立刃的多少来管：立得多就慢，平一点就快。",
        "Edge angle controls speed: more tilt slows you, less tilt speeds you up.",
        "Der Kantwinkel regelt das Tempo: mehr Winkel bremst, weniger macht schneller.",
      ),
      t(
        "画面右上角是脚下特写。绿线是山下那条刃离雪的高度，变成红圈就是碰到雪、要摔了。",
        "The little window shows your foot from close by. The green line is how far the downhill edge is off the snow; a red ring means it has touched, and you fall.",
        "Das kleine Fenster zeigt den Fuß von nahem. Die grüne Linie ist der Abstand der Talkante zum Schnee; ein roter Ring heißt: Sie berührt ihn, und du stürzt.",
      ),
      t(
        "两只脚一样重，板就一直横着。",
        "Equal weight on both feet keeps the board across the hill.",
        "Gleich viel Gewicht auf beiden Füßen hält das Brett quer.",
      ),
      t(
        "膝盖别锁死，给自己留点余地。",
        "Don't lock your knees. Leave yourself some room to react.",
        "Knie nicht durchstrecken. Lass dir Spielraum.",
      ),
    ],
    drill: [
      t(
        "上坡坐魔毯，怎么坐见第 16 课。到了上面，坐在雪道边把后脚穿好，再站起来。",
        "Take the carpet up, lesson 16 shows how. At the top, sit at the side of the run, do up your rear foot, then stand.",
        "Hinauf geht es mit dem Förderband, siehe Lektion 16. Oben am Pistenrand hinsetzen, den hinteren Fuß anschnallen, dann aufstehen.",
      ),
      t(
        "每滑一两米就停一次，连停十次。",
        "Stop every metre or two, ten times in a row.",
        "Alle ein bis zwei Meter anhalten, zehnmal hintereinander.",
      ),
      t(
        "再试着用一个很慢的、不变的速度推完整段坡。",
        "Then try the whole slope at one slow, steady speed.",
        "Dann den ganzen Hang in einem langsamen, gleichmäßigen Tempo.",
      ),
      t(
        "腿酸了就坐下歇，或者换前刃。",
        "Legs burning? Sit down, or switch to the toe edge.",
        "Brennen die Beine? Hinsetzen oder auf die Zehenkante wechseln.",
      ),
    ],
    pass: [
      t(
        "想停就停，一米左右停住",
        "You stop when you choose, within about a metre",
        "Du hältst an, wann du willst, auf etwa einem Meter",
      ),
      t(
        "能匀速往下推十米，板一直横着",
        "You slip ten metres at a steady speed with the board across the hill",
        "Du rutschst zehn Meter gleichmäßig, das Brett bleibt quer",
      ),
    ],
    safety: [
      t(
        "第一次最好有教练或会滑的朋友在旁边。",
        "Have an instructor, or a friend who can ride, next to you the first time.",
        "Beim ersten Mal sollte eine Lehrkraft oder jemand mit Erfahrung dabei sein.",
      ),
      t(
        "选又宽又缓、下面有平地的坡，走在边上，别横在雪道正中。",
        "Choose a wide, gentle slope with a flat run-out, and stay to the side rather than the middle.",
        "Wähle einen breiten, sanften Hang mit flachem Auslauf und bleib am Rand statt in der Mitte.",
      ),
    ],
    src: ["CASI", "NZSIA-heel", "DSLV-green"],
  },
  {
    id: "slip-toe",
    level: "gentle",
    title: t("前刃推坡", "Sideslip, toe edge", "Seitrutschen auf der Zehenkante"),
    lead: t(
      "面朝山上，用小腿压鞋舌来管速度。看不见山下，但站得更稳。",
      "Facing uphill, control your speed by pressing your shins into the boots. You cannot see the valley, but it feels steadier.",
      "Mit Blick zum Berg regelst du das Tempo über den Druck der Schienbeine. Das Tal siehst du nicht, dafür stehst du stabiler.",
    ),
    parts: [
      {
        scene: "slip_toe",
        steps: [
          {
            id: "stand",
            name: t("站住", "Stand still", "Ruhig stehen"),
            text: t(
              "面朝山上，重量在前脚掌。膝盖往前弯，小腿压住鞋舌，髋往山的方向送，胸口挺着。",
              "Face uphill, weight on the balls of your feet. Knees forward, shins on the boot tongues, hips toward the hill, chest up.",
              "Blick zum Berg, Gewicht auf den Fußballen. Knie nach vorn, Schienbeine an der Zunge, Hüfte zum Berg, Brust hoch.",
            ),
          },
          {
            id: "ease",
            name: t("脚跟放一点，开始滑", "Ease the heels, slide", "Fersen etwas senken, rutschen"),
            text: t(
              "脚跟轻轻往下放一点，板就往身后的山下推。脚跟不能碰到雪。",
              "Let your heels sink a touch and the board slips down behind you. They must never reach the snow.",
              "Die Fersen ein wenig sinken lassen, das Brett rutscht hinter dir talwärts. Sie dürfen nie den Schnee berühren.",
            ),
          },
          {
            id: "press",
            name: t("压膝盖，刹车", "Press the knees, brake", "Knie drücken, bremsen"),
            text: t(
              "膝盖和小腿往山上压，脚跟抬高。别用弯腰来刹车。",
              "Drive knees and shins into the hill, heels up. Never brake by folding at the waist.",
              "Knie und Schienbeine zum Berg drücken, Fersen hoch. Nie durch Abknicken in der Hüfte bremsen.",
            ),
          },
          {
            id: "stop",
            name: t("停稳，回头看", "Stop, look back", "Stehen, nach hinten schauen"),
            text: t(
              "停下来，转头看一眼山下和两边，再继续。",
              "Stand still, turn your head to check below and to the sides, then go on.",
              "Stehen bleiben, Kopf drehen, nach unten und zur Seite schauen, dann weiter.",
            ),
          },
        ],
        mistakes: [
          {
            id: "waist",
            name: t(
              "撅屁股，弯腰",
              "Bottom out, folded at the waist",
              "Po raus, in der Hüfte abgeknickt",
            ),
            look: t(
              "腿直了，髋离开前刃，脸朝着雪。刃上没有重量，随时会滑掉。",
              "Straight legs, hips off the toe edge, face to the snow. There is no weight on the edge and it can let go any time.",
              "Beine gestreckt, Hüfte weg von der Zehenkante, Gesicht zum Schnee. Auf der Kante liegt kein Gewicht, sie kann jederzeit abrutschen.",
            ),
            fix: t(
              "髋往前送，送到前脚掌上方，抬头看山上的一个点。",
              "Push your hips forward over the balls of your feet and look at a point up the hill.",
              "Schieb die Hüfte nach vorn über die Fußballen und schau auf einen Punkt oben am Hang.",
            ),
          },
          {
            id: "flat",
            name: t(
              "脚跟放太低，后刃挂住",
              "Heels too low, heel edge catches",
              "Fersen zu tief, Fersenkante verkantet",
            ),
            look: t(
              "山下的后刃碰到雪，人直接往后拍下去，后脑勺先着地。这是最危险的一种摔。",
              "The downhill heel edge touches and you are slammed over backwards, head first. It is the most dangerous fall there is.",
              "Die talseitige Fersenkante berührt den Schnee und du schlägst rückwärts auf, Kopf voran. Der gefährlichste Sturz überhaupt.",
            ),
            fix: t(
              "脚跟只放一点点，速度一起来就先压膝盖。头盔一定要戴。",
              "Release only a little, and press your knees as soon as you speed up. Always wear a helmet.",
              "Nur wenig nachgeben und beim ersten Tempo sofort die Knie drücken. Immer mit Helm.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "这次吃雪的是前刃（toe edge），抬着的是脚跟那侧。",
        "Now the toe edge bites and the heel side stays lifted.",
        "Jetzt greift die Zehenkante, die Fersenseite bleibt oben.",
      ),
      t(
        "髋在前脚掌上方，不是弯腰往前趴。",
        "Hips over the balls of your feet, not a bent back.",
        "Hüfte über den Fußballen, nicht der Rücken gebeugt.",
      ),
      t(
        "小腿前侧一直贴着鞋舌。",
        "Keep your shins against the boot tongues the whole time.",
        "Die Schienbeine bleiben die ganze Zeit an der Zunge.",
      ),
      t(
        "眼睛看山上远一点的地方，别看脚边的雪。",
        "Look at a spot well up the hill, not at the snow by your feet.",
        "Schau auf einen Punkt weiter oben, nicht auf den Schnee vor den Füßen.",
      ),
    ],
    drill: [
      t(
        "跪姿起身，站稳，推一米停一次，十次。",
        "Get up from your knees, settle, then slip a metre and stop. Ten times.",
        "Aus dem Knien aufstehen, ruhig stehen, einen Meter rutschen, anhalten. Zehnmal.",
      ),
      t(
        "和后刃推坡轮着来，正好让两边的肌肉歇一歇。",
        "Alternate with the heel edge, so each set of muscles gets a rest.",
        "Im Wechsel mit der Fersenkante, so ruhen die Muskeln abwechselnd.",
      ),
    ],
    pass: [
      t(
        "前刃也能一米左右停住",
        "You can stop within about a metre on the toe edge too",
        "Auch auf der Zehenkante hältst du auf etwa einem Meter an",
      ),
      t(
        "匀速推十米，髋没有往后翘",
        "You slip ten metres steadily without your hips drifting back",
        "Du rutschst zehn Meter gleichmäßig, ohne dass die Hüfte nach hinten geht",
      ),
      t(
        "两条刃都稳，再去练落叶飘",
        "Both edges feel secure before you go on to the falling leaf",
        "Beide Kanten sitzen, bevor du zum fallenden Blatt gehst",
      ),
    ],
    safety: [
      t(
        "背后看不见山下，所以每次开始前都要转头看清楚。",
        "You cannot see downhill, so turn and check before every start.",
        "Du siehst nicht ins Tal, also dreh dich vor jedem Start um und schau.",
      ),
      t(
        "站着休息时离雪道边近一点，别背对着人多的地方停太久。",
        "Rest near the edge of the run and don't stand for long with your back to traffic.",
        "Mach Pausen am Pistenrand und steh nicht lange mit dem Rücken zum Verkehr.",
      ),
    ],
    src: ["CASI", "NZSIA-toe", "DSLV-green", "nakaguchi-2002"],
  },
];
