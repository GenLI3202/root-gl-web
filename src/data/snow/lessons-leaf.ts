import type { SnowLesson } from "./types";
import { t } from "./text";

export const LEAF_LESSONS: SnowLesson[] = [
  {
    id: "leaf-heel",
    level: "leaf",
    title: t("后刃落叶飘", "Falling leaf, heel edge", "Fallendes Blatt auf der Fersenkante"),
    lead: t(
      "一直用后刃，像一片叶子那样左右飘着下山，想停就停。",
      "Stay on the heel edge and drift left and right down the hill like a leaf, stopping whenever you want.",
      "Du bleibst auf der Fersenkante, driftest wie ein Blatt nach links und rechts den Hang hinunter und hältst an, wann du willst.",
    ),
    points: [
      t(
        "全程只用后刃（heel edge）。板横在滚落线（fall line，球会自己滚下去的方向）上，脚尖那侧一直抬着。",
        "Only the heel edge, all the way. The board lies across the fall line (the way a ball would roll), its toe side always lifted.",
        "Nur die Fersenkante, die ganze Zeit. Das Brett liegt quer zur Falllinie (dorthin würde ein Ball rollen), die Zehenseite bleibt immer angehoben.",
      ),
      t(
        "想往哪边飘，就把重心移到哪只脚上，大约六四开。",
        "To drift one way, move your weight over the foot on that side: about 60 to 40.",
        "Willst du zu einer Seite, verlagere dein Gewicht auf den Fuß dieser Seite: etwa 60 zu 40.",
      ),
      t(
        "那只脚的脚尖轻轻放低一点，那一头就先往下滑。是放低，不是放平。",
        "Ease the toes of that foot down a little and that end starts to slide. Lower them, never flat.",
        "Senke die Zehen dieses Fußes ein wenig, dann rutscht dieses Ende los. Senken, nicht flach stellen.",
      ),
      t(
        "先看要去的方向，再动脚。肩膀和板平行，不甩。",
        "Look where you are going first, then move your feet. Shoulders stay in line with the board.",
        "Erst dorthin schauen, wo du hinwillst, dann die Füße bewegen. Die Schultern bleiben parallel zum Brett.",
      ),
      t(
        "想慢，两只脚一起勾脚尖，回到推坡；停稳了再换方向。",
        "To slow down, pull both feet's toes up and you are back in a sideslip. Settle, then change direction.",
        "Zum Bremsen ziehst du beide Fußspitzen hoch und bist wieder im Seitrutschen. Erst ruhig stehen, dann die Richtung wechseln.",
      ),
    ],
    parts: [
      {
        scene: "leaf_heel",
        steps: [
          {
            id: "set",
            name: t("推坡站稳", "Settle in a sideslip", "Ruhig seitrutschen"),
            text: t(
              "面朝山下，后刃吃住雪，慢慢往下推。膝盖弯，屁股坐在后刃上方。",
              "Face downhill on your heel edge and slip slowly. Knees bent, hips over the heel edge.",
              "Blick ins Tal, die Fersenkante greift, du rutschst langsam. Knie gebeugt, Hüfte über der Fersenkante.",
            ),
          },
          {
            id: "front",
            name: t("向前脚飘", "Drift toward the front foot", "Zum vorderen Fuß driften"),
            text: t(
              "头转向{左|右}边，重心移到{左|右}脚，{左|右}脚尖放低一点。板头先滑，人斜着飘过去。",
              "Turn your head to the {left|right}, shift onto your {left|right} foot and ease its toes down. The nose leads and you drift across.",
              "Kopf nach {links|rechts}, Gewicht auf den {linken|rechten} Fuß, dessen Zehen etwas senken. Die Nose geht voran, du driftest schräg hinüber.",
            ),
          },
          {
            id: "brake",
            name: t("勾脚尖，停", "Toes up, stop", "Zehen hoch, stopp"),
            text: t(
              "重心回到两脚中间，两只脚一起勾脚尖，往下坐一点。刃立起来，速度就没了。",
              "Weight back between your feet, both toes up, sink a little. The edge tilts up and the speed is gone.",
              "Gewicht zurück in die Mitte, beide Fußspitzen hoch, etwas tiefer gehen. Die Kante stellt sich auf, das Tempo ist weg.",
            ),
          },
          {
            id: "back",
            name: t("向后脚飘", "Drift toward the rear foot", "Zum hinteren Fuß driften"),
            text: t(
              "头转向{右|左}边，重心移到{右|左}脚，{右|左}脚尖放低一点。这次板尾领着走，还是后刃。",
              "Turn your head to the {right|left}, shift onto your {right|left} foot and ease its toes down. Now the tail leads, still on the heel edge.",
              "Kopf nach {rechts|links}, Gewicht auf den {rechten|linken} Fuß, dessen Zehen etwas senken. Jetzt geht das Tail voran, immer noch auf der Fersenkante.",
            ),
          },
          {
            id: "again",
            name: t("再停，再来", "Stop, and again", "Wieder stopp, und weiter"),
            text: t(
              "每次换方向之前都先停稳。左右连起来，就是一片往下飘的叶子。",
              "Settle before every change of direction. Link the two and you are a leaf floating down.",
              "Vor jedem Richtungswechsel erst ruhig stehen. Beides verbunden: ein Blatt, das zu Boden schwebt.",
            ),
          },
        ],
        mistakes: [
          {
            id: "look",
            name: t("弯腰看板", "Bent over, eyes on the board", "Vorgebeugt, Blick aufs Brett"),
            look: t(
              "腿是直的，腰弯下去，眼睛盯着脚。屁股翘到山上去，刃上没力，一颠就坐倒。",
              "Straight legs, bent waist, eyes on your feet. Your seat sticks out uphill, the edge has no grip and one bump sits you down.",
              "Beine gestreckt, Hüfte abgeknickt, Blick auf die Füße. Der Po schiebt bergwärts, die Kante greift nicht, der erste Buckel setzt dich hin.",
            ),
            fix: t(
              "弯膝盖和脚踝，胸口抬起来，看要去的那棵树、那根杆。",
              "Bend knees and ankles instead, lift your chest, and look at the tree or pole you are heading for.",
              "Beuge Knie und Sprunggelenke, richte die Brust auf und schau auf den Baum oder die Stange, zu der du willst.",
            ),
          },
          {
            id: "still",
            name: t("重心没移过去", "Weight stays in the middle", "Gewicht bleibt in der Mitte"),
            look: t(
              "头转了，人没动，板只会直直往下推，不往旁边飘。",
              "The head turns but the body does not: the board just slips straight down.",
              "Der Kopf dreht, der Körper nicht: Das Brett rutscht nur gerade hinunter.",
            ),
            fix: t(
              "把髋和膝盖一起移到那只脚的上方，感觉那只脚更沉。",
              "Move hip and knee together over that foot until it feels heavier.",
              "Schiebe Hüfte und Knie gemeinsam über diesen Fuß, bis er sich schwerer anfühlt.",
            ),
          },
          {
            id: "flat",
            name: t(
              "板放平，反刃摔",
              "Board goes flat, edge catches",
              "Brett wird flach und verkantet",
            ),
            look: t(
              "脚尖放得太多，前刃碰到雪。板一下子停住，人往山下扑出去，这就是反刃（卡刃，edge catch）。",
              "The toes go down too far and the toe edge touches the snow. The board stops dead and throws you downhill: a caught edge.",
              "Die Zehen gehen zu weit hinunter, die Zehenkante berührt den Schnee. Das Brett stoppt schlagartig und wirft dich talwärts: verkantet.",
            ),
            fix: t(
              "只放低一点点。只要还在横着滑，脚尖那侧就得抬着。",
              "Ease down only a touch. As long as you slide sideways, the toe side stays up.",
              "Nur ganz wenig senken. Solange du seitlich rutschst, bleibt die Zehenseite oben.",
            ),
          },
        ],
      },
    ],
    drill: [
      t(
        "先飘短的：两三米就停。稳了再加长。",
        "Start with short drifts: stop after two or three metres. Make them longer once they feel steady.",
        "Fang mit kurzen Stücken an: nach zwei, drei Metern stoppen. Länger erst, wenn es sicher sitzt.",
      ),
      t(
        "从坡上到坡下，左右各飘四次，速度一样，每次都停稳。",
        "From top to bottom, drift four times each way at the same speed, settling every time.",
        "Von oben bis unten viermal zu jeder Seite driften, gleiches Tempo, jedes Mal ruhig stehen.",
      ),
      t(
        "请人在下面喊“停”，听到就停。",
        "Have someone below call “stop”, and stop when you hear it.",
        "Lass jemanden von unten „Stopp“ rufen und halte sofort an.",
      ),
    ],
    pass: [
      t(
        "左右都能飘，向后脚那边也不慌",
        "You drift both ways, the rear-foot side included",
        "Du driftest nach beiden Seiten, auch zum hinteren Fuß",
      ),
      t(
        "说停就停，两米之内停住",
        "You stop on demand within two metres",
        "Du hältst auf Zuruf innerhalb von zwei Metern an",
      ),
      t(
        "整趟眼睛看着前面，没低头找板",
        "You look ahead for the whole run, not at the board",
        "Du schaust die ganze Abfahrt nach vorn, nicht aufs Brett",
      ),
    ],
    safety: [
      t(
        "横着飘会占很宽的雪道。每次换方向前先看山上有没有人下来。",
        "Drifting takes up a lot of the run. Look uphill before every change of direction.",
        "Beim Driften brauchst du viel Platz. Schau vor jedem Richtungswechsel nach oben.",
      ),
      t(
        "选又宽又缓、人少的最容易的雪道（中国、北美是绿道，阿尔卑斯多半是蓝道）。太平的地方反而更容易反刃。",
        "Pick a wide, quiet run of the easiest grade (green in China and North America, usually blue in the Alps). Almost flat ground makes catching an edge more likely, not less.",
        "Nimm eine breite, ruhige Piste der leichtesten Stufe (in China und Nordamerika Grün, in den Alpen meist Blau). Fast flaches Gelände macht Verkanten eher wahrscheinlicher.",
      ),
    ],
    src: ["CASI", "NZSIA-heel", "DSLV-green"],
  },
  {
    id: "leaf-toe",
    level: "leaf",
    title: t("前刃落叶飘", "Falling leaf, toe edge", "Fallendes Blatt auf der Zehenkante"),
    lead: t(
      "面朝山上，只用前刃，左右飘着下山。这课稳了，换刃就不怕了。",
      "Facing uphill, on the toe edge only, drift left and right down the hill. Once this is steady, changing edges is no longer scary.",
      "Mit Blick zum Berg, nur auf der Zehenkante, driftest du nach links und rechts den Hang hinunter. Sitzt das, verliert der Kantenwechsel seinen Schrecken.",
    ),
    parts: [
      {
        scene: "leaf_toe",
        steps: [
          {
            id: "set",
            name: t("前刃站稳", "Settle on the toe edge", "Ruhig auf der Zehenkante"),
            text: t(
              "面朝山上，小腿压住鞋舌，慢慢往下推。",
              "Face uphill, shins on the boot tongues, slipping slowly.",
              "Blick zum Berg, Schienbeine an der Zunge, langsam rutschen.",
            ),
          },
          {
            id: "front",
            name: t("向前脚飘", "Drift toward the front foot", "Zum vorderen Fuß driften"),
            text: t(
              "头转向{左|右}边，髋和膝盖移到{左|右}脚上方，{左|右}脚跟放低一点。板头先滑。",
              "Turn your head to the {left|right}, move hip and knee over your {left|right} foot and let its heel sink a little. The nose leads.",
              "Kopf nach {links|rechts}, Hüfte und Knie über den {linken|rechten} Fuß, dessen Ferse etwas sinken lassen. Die Nose geht voran.",
            ),
          },
          {
            id: "brake",
            name: t("压两只膝盖，停", "Press both knees, stop", "Beide Knie drücken, stopp"),
            text: t(
              "重心回中间，两只膝盖一起往山上压，脚跟抬起来。",
              "Weight back to the middle, press both knees into the hill, heels up.",
              "Gewicht zurück in die Mitte, beide Knie zum Berg drücken, Fersen hoch.",
            ),
          },
          {
            id: "back",
            name: t("向后脚飘", "Drift toward the rear foot", "Zum hinteren Fuß driften"),
            text: t(
              "头转向{右|左}边，移到{右|左}脚上方，{右|左}脚跟放低一点。这次板尾领着走。",
              "Turn your head to the {right|left}, move over your {right|left} foot and let its heel sink a little. Now the tail leads.",
              "Kopf nach {rechts|links}, über den {rechten|linken} Fuß gehen, dessen Ferse etwas sinken lassen. Jetzt geht das Tail voran.",
            ),
          },
          {
            id: "again",
            name: t("再停，再来", "Stop, and again", "Wieder stopp, und weiter"),
            text: t(
              "停稳，看一眼身后，再往另一边飘。",
              "Settle, glance behind you, then drift the other way.",
              "Ruhig stehen, kurz nach hinten schauen, dann zur anderen Seite driften.",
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
              "髋掉到板后面去了，前刃吃不住，一飘就滑脱。",
              "The hips drop behind the board, the toe edge loses its grip and the drift turns into a skid.",
              "Die Hüfte fällt hinter das Brett, die Zehenkante verliert den Halt und du rutschst weg.",
            ),
            fix: t(
              "髋往山上送，胸口抬起来，像有人从前面拉你的腰带。",
              "Hips to the hill, chest up, as if someone pulled you by the belt.",
              "Hüfte zum Berg, Brust hoch, als zöge dich jemand am Gürtel.",
            ),
          },
          {
            id: "swing",
            name: t(
              "甩肩膀，板乱转",
              "Shoulders swing, board spins",
              "Schultern schwingen, Brett dreht",
            ),
            look: t(
              "用上身去带方向，板像风车一样转过头，一下子冲着山下。",
              "You steer with your upper body, the board swings round like a windmill and suddenly points downhill.",
              "Du lenkst mit dem Oberkörper, das Brett dreht wie eine Windmühle und zeigt plötzlich talwärts.",
            ),
            fix: t(
              "动作缩小、放慢，只动脚踝和膝盖。乱了就先回到推坡。",
              "Make it smaller and slower: ankles and knees only. If it gets messy, go back to a sideslip.",
              "Kleiner und langsamer: nur Sprunggelenke und Knie. Wird es unruhig, zurück ins Seitrutschen.",
            ),
          },
          {
            id: "flat",
            name: t(
              "脚跟放过头，后刃挂住",
              "Heel too low, heel edge catches",
              "Ferse zu tief, Fersenkante verkantet",
            ),
            look: t(
              "在前刃上滑时后刃碰到雪，人会往后摔，后脑勺容易着地。",
              "Catching the heel edge while you ride the toe edge throws you backwards, and your head can hit.",
              "Berührt die Fersenkante den Schnee, während du auf der Zehenkante fährst, fällst du rückwärts und kannst mit dem Kopf aufschlagen.",
            ),
            fix: t(
              "脚跟只放一点，飘得慢一些。感觉不对就压膝盖停住。",
              "Let the heel down only a little and drift slowly. If it feels wrong, press your knees and stop.",
              "Ferse nur wenig senken und langsam driften. Fühlt es sich falsch an: Knie drücken, anhalten.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "全程只用前刃，脚跟那侧一直抬着。",
        "Only the toe edge, all the way, heel side always lifted.",
        "Nur die Zehenkante, die ganze Zeit, die Fersenseite bleibt oben.",
      ),
      t(
        "往哪边飘，就把髋和膝盖移到哪只脚上方，大约六四开。",
        "Move hip and knee over the foot on the side you want: about 60 to 40.",
        "Hüfte und Knie über den Fuß der gewünschten Seite schieben: etwa 60 zu 40.",
      ),
      t(
        "头要转到肩膀那边去看路，山下在你背后。",
        "Turn your head over your shoulder to see where you go: the valley is behind you.",
        "Dreh den Kopf über die Schulter, um zu sehen, wohin du fährst: Das Tal liegt hinter dir.",
      ),
      t(
        "换方向之前先停稳。",
        "Settle before you change direction.",
        "Vor dem Richtungswechsel ruhig stehen.",
      ),
    ],
    drill: [
      t(
        "先只往前脚那边飘，三次；再只往后脚那边，三次；最后连起来。",
        "First three drifts toward the front foot only, then three toward the rear foot, then link them.",
        "Erst dreimal nur zum vorderen Fuß, dann dreimal zum hinteren, dann verbinden.",
      ),
      t(
        "和后刃落叶飘轮着练，两条刃一样熟才算会。",
        "Alternate with the heel-edge leaf until both edges feel the same.",
        "Im Wechsel mit der Fersenkante, bis sich beide Kanten gleich anfühlen.",
      ),
    ],
    pass: [
      t(
        "前刃左右各飘四次，速度一样",
        "Four drifts each way on the toe edge at the same speed",
        "Viermal zu jeder Seite auf der Zehenkante, gleiches Tempo",
      ),
      t(
        "说停就停，两米之内停住",
        "You stop on demand within two metres",
        "Du hältst auf Zuruf innerhalb von zwei Metern an",
      ),
      t(
        "每次换方向前都回头看过",
        "You look behind you before every change of direction",
        "Du schaust vor jedem Richtungswechsel nach hinten",
      ),
    ],
    safety: [
      t(
        "背对山下的时候最容易撞到人。慢一点，多回头。",
        "With your back to the valley it is easy to hit someone. Go slowly and look round often.",
        "Mit dem Rücken zum Tal fährst du leicht jemanden an. Langsam fahren und oft umschauen.",
      ),
    ],
    src: ["CASI", "NZSIA-toe", "DSLV-green"],
  },
  {
    id: "traverse",
    level: "leaf",
    title: t("横穿和花瓣弯", "Traverses and garlands", "Querfahrt und Girlande"),
    lead: t(
      "斜着穿过整条雪道，中间让板头往下探一下，再拉回来。雪上的印子像一串花瓣。这就是一个弯的头和尾，只差换刃。",
      "Cross the whole run on a slant, let the nose dip downhill, then bring it back up; the track looks like a row of petals. That is the beginning and the end of a turn; only the edge change is missing.",
      "Quer über die ganze Piste fahren, die Nose kurz talwärts lassen und wieder hochholen; die Spur sieht aus wie eine Reihe Blütenblätter. Das sind Anfang und Ende einer Kurve, es fehlt nur der Kantenwechsel.",
    ),
    parts: [
      {
        scene: "dip_heel",
        name: t("后刃", "Heel edge", "Fersenkante"),
        steps: [
          {
            id: "across",
            name: t("横着穿过去", "Go across", "Quer fahren"),
            text: t(
              "板头比板尾低一点点，看着对面的雪道边，用后刃滑过去。",
              "Nose slightly lower than the tail, eyes on the far side of the run, gliding on the heel edge.",
              "Nose etwas tiefer als das Tail, Blick zum anderen Pistenrand, auf der Fersenkante hinüber.",
            ),
          },
          {
            id: "drop",
            name: t("板头往下探", "Let the nose dip", "Nose talwärts lassen"),
            text: t(
              "重心移到{左|右}脚，{左|右}脚尖放低，板头转向山下，速度起来。刃还是留着几度。",
              "Shift onto your {left|right} foot, ease its toes down and let the nose turn downhill. You speed up. Keep a few degrees of edge.",
              "Gewicht auf den {linken|rechten} Fuß, dessen Zehen senken, die Nose dreht talwärts, du wirst schneller. Ein paar Grad Kante behalten.",
            ),
          },
          {
            id: "up",
            name: t("拉回来", "Bring it back", "Wieder hochholen"),
            text: t(
              "还没指到正下方，就勾脚尖、往下坐，眼睛看回对面，板横过来，慢下来。",
              "Before it points straight down, toes up, sink, look back across the hill. The board comes round and slows.",
              "Bevor sie ganz nach unten zeigt: Zehen hoch, tiefer gehen, wieder quer schauen. Das Brett kommt herum und wird langsamer.",
            ),
          },
        ],
        mistakes: [
          {
            id: "slide",
            name: t(
              "一边横穿一边往下掉",
              "Slipping down instead of across",
              "Abrutschen statt queren",
            ),
            look: t(
              "板一直横着，刃又太平，走不远就滑到坡底了。",
              "The board stays fully across with too little edge, so you slip down rather than travel.",
              "Das Brett steht ganz quer mit zu wenig Kante, du rutschst ab, statt zu fahren.",
            ),
            fix: t(
              "刃多立一点，板头比板尾低一点，看着对面。",
              "A little more edge, nose a little lower than the tail, eyes on the far side.",
              "Etwas mehr Kante, Nose etwas tiefer als das Tail, Blick zur anderen Seite.",
            ),
          },
          {
            id: "late",
            name: t("探过头，拉不回来", "Dipping too far", "Zu weit nach unten"),
            look: t(
              "重心还在后脚，板头指着正下方，速度太快，刹不住。",
              "Weight on the rear foot, nose straight down, too fast to bring back.",
              "Gewicht auf dem hinteren Fuß, Nose gerade nach unten, zu schnell zum Zurückholen.",
            ),
            fix: t(
              "先只探一点点就拉回来，一次比一次多。",
              "Dip only a little at first, then a little more each time.",
              "Erst nur wenig absenken, dann jedes Mal etwas mehr.",
            ),
          },
        ],
      },
      {
        scene: "dip_toe",
        name: t("前刃", "Toe edge", "Zehenkante"),
        steps: [
          {
            id: "across",
            name: t("横着穿过去", "Go across", "Quer fahren"),
            text: t(
              "面朝山上，头转向要去的那边，小腿压着鞋舌。",
              "Facing uphill, head turned to where you are going, shins on the tongues.",
              "Blick zum Berg, Kopf in Fahrtrichtung, Schienbeine an der Zunge.",
            ),
          },
          {
            id: "drop",
            name: t("板头往下探", "Let the nose dip", "Nose talwärts lassen"),
            text: t(
              "移到{左|右}脚上，{左|右}脚跟放低一点，板头转向山下。",
              "Move over your {left|right} foot and let its heel sink a little. The nose turns downhill.",
              "Über den {linken|rechten} Fuß gehen, dessen Ferse etwas senken. Die Nose dreht talwärts.",
            ),
          },
          {
            id: "up",
            name: t("拉回来", "Bring it back", "Wieder hochholen"),
            text: t(
              "膝盖往山上压，髋往前送，看回山上，板横过来。",
              "Press your knees into the hill, hips forward, look back up. The board comes across.",
              "Knie zum Berg drücken, Hüfte nach vorn, wieder bergauf schauen. Das Brett stellt sich quer.",
            ),
          },
        ],
        mistakes: [],
      },
    ],
    points: [
      t(
        "全程不换刃。探下去和拉回来用的是同一条刃。",
        "No edge change at all. You dip and come back on the same edge.",
        "Kein Kantenwechsel. Runter und wieder hoch auf derselben Kante.",
      ),
      t(
        "板头去哪儿，先由眼睛决定，再由前膝带过去。",
        "Your eyes decide where the nose goes, then your front knee takes it there.",
        "Erst bestimmen die Augen, wohin die Nose geht, dann führt das vordere Knie.",
      ),
      t(
        "探的时候站高一点，拉回来的时候蹲低一点。",
        "Stand a little taller as you dip, sink as you bring it back.",
        "Beim Absenken etwas höher stehen, beim Hochholen tiefer gehen.",
      ),
    ],
    drill: [
      t(
        "先只横穿，前刃后刃各四趟，每趟都穿到雪道边停住。",
        "Traverses only at first: four on each edge, stopping at the side of the run.",
        "Zuerst nur queren: vier auf jeder Kante, am Pistenrand anhalten.",
      ),
      t(
        "再加一次下探，然后加到两次、三次。",
        "Then add one dip, then two, then three.",
        "Dann einmal absenken, dann zweimal, dreimal.",
      ),
    ],
    pass: [
      t(
        "能横穿雪道，几乎不往下掉",
        "You cross the run while hardly losing height",
        "Du querst die Piste fast ohne Höhenverlust",
      ),
      t(
        "两条刃都能探下去再拉回来，速度自己说了算",
        "You can dip and come back on both edges with your speed under control",
        "Du kannst auf beiden Kanten absenken und zurückholen und hast das Tempo im Griff",
      ),
    ],
    safety: [
      t(
        "横穿是在切别人的路线。起步前看山上，中间不停在雪道正中。",
        "Traversing cuts across other people's lines. Look uphill first and never stop in the middle.",
        "Beim Queren kreuzt du die Spuren anderer. Erst nach oben schauen und nie in der Mitte anhalten.",
      ),
    ],
    src: ["CASI", "NZSIA-steered", "DSLV-blue"],
  },
];
