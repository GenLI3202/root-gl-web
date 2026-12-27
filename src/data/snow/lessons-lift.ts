import type { SnowLesson } from "./types";
import { t } from "./text";

/** One foot out of the binding: skating on the flat, the first glide, and the lifts */
export const SKATE_LESSON: SnowLesson = {
  id: "skate",
  level: "flat",
  title: t("穿板和单脚滑行", "Strapping in and skating", "Anschnallen und mit einem Fuß rollen"),
  lead: t(
    "只绑前脚，用后脚蹬着走。排缆车、过平路全靠它。",
    "Only the front foot is strapped in; the rear foot pushes. You need this for every lift queue and every flat stretch.",
    "Nur der vordere Fuß ist fest, der hintere schiebt an. Das brauchst du an jedem Lift und auf jedem flachen Stück.",
  ),
  parts: [
    {
      scene: "skate",
      steps: [
        {
          id: "over",
          name: t("站在前脚上", "Stand on the front foot", "Auf dem vorderen Fuß stehen"),
          text: t(
            "重心压在{左|右}脚上，{左|右}膝弯着，眼睛看板头要去的地方。",
            "Weight on your {left|right} foot, {left|right} knee bent, eyes where the nose will go.",
            "Gewicht auf dem {linken|rechten} Fuß, {linkes|rechtes} Knie gebeugt, Blick dorthin, wo die Nose hin soll.",
          ),
        },
        {
          id: "push",
          name: t("小步往后蹬", "Small pushes", "Kleine Schritte schieben"),
          text: t(
            "{右|左}脚踩在板旁边的雪上、两个固定器之间的位置，往后蹬，不要跨到{左|右}脚前面去。步子小，慢慢来。",
            "Set your {right|left} foot on the snow beside the board, level with the gap between the bindings, and push back. Never step past your front foot. Small and slow.",
            "{Rechten|Linken} Fuß neben dem Brett auf Höhe zwischen den Bindungen in den Schnee setzen und nach hinten schieben. Nie vor den vorderen Fuß treten. Klein und langsam.",
          ),
        },
        {
          id: "glide",
          name: t("后脚放上板，滑", "Foot on the board, glide", "Fuß aufs Brett, gleiten"),
          text: t(
            "蹬两三下，把{右|左}脚放到板上、贴着后固定器，回到基本站姿，让它自己滑。",
            "After two or three pushes, put your {right|left} foot on the board against the rear binding, take your basic stance and let it run.",
            "Nach zwei, drei Schritten den {rechten|linken} Fuß aufs Brett an die hintere Bindung stellen, Grundposition einnehmen und rollen lassen.",
          ),
        },
        {
          id: "drag",
          name: t("脚尖拖雪，停", "Drag your toes, stop", "Zehen schleifen, stopp"),
          text: t(
            "{右|左}脚往前刃那边挪一点，脚尖轻轻拖在雪上，慢慢停下。脚的一半留在板上。",
            "Slide your {right|left} foot a little over the toe edge and let the toes drag lightly. Keep half the foot on the board.",
            "Den {rechten|linken} Fuß etwas über die Zehenkante schieben und die Zehen leicht schleifen lassen. Der halbe Fuß bleibt auf dem Brett.",
          ),
        },
      ],
      mistakes: [
        {
          id: "reach",
          name: t(
            "步子太大，重心在后脚",
            "Big steps, weight behind",
            "Große Schritte, Gewicht hinten",
          ),
          look: t(
            "像滑滑板车那样大步蹬，板头左右乱摆，越走越歪。",
            "You push off in big strides and the nose swings from side to side.",
            "Du stößt dich mit großen Schritten ab, die Nose pendelt hin und her.",
          ),
          fix: t(
            "整个人站到前脚上，后脚只轻轻推，步子减一半。",
            "Stand fully on the front foot, push lightly and halve your steps.",
            "Ganz auf dem vorderen Fuß stehen, nur leicht schieben und die Schritte halbieren.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "先找平地。清掉鞋底和固定器里的雪，先系防溜绳（有的话），脚跟推到底，先绑脚踝那条，再绑脚趾那条。",
      "Find flat ground. Clear the snow off your sole and binding, fasten the leash if you have one, push the heel right back, then ankle strap, then toe strap.",
      "Such ebenes Gelände. Schnee von Sohle und Bindung entfernen, Fangleine anlegen, falls vorhanden, Ferse ganz nach hinten, erst Knöchel-, dann Zehenriemen schließen.",
    ),
    t(
      "重心一直在前脚上，后脚只是帮忙。",
      "Your weight stays on the front foot. The rear foot only helps.",
      "Das Gewicht bleibt auf dem vorderen Fuß. Der hintere hilft nur.",
    ),
    t(
      "往上走小坡：板横过来，前刃卡住雪，空着的脚大步，板小步。",
      "Going up a little: board across the slope, toe edge in, big step with the free foot, small step with the board.",
      "Ein Stück bergauf: Brett quer, Zehenkante in den Schnee, großer Schritt mit dem freien Fuß, kleiner mit dem Brett.",
    ),
    t(
      "脱板也在平地。先脱后脚，板扣过来放，或者手一直抓着它。",
      "Take the board off on the flat too. Rear foot first, then lay it bindings down or keep hold of it.",
      "Auch das Abschnallen im Flachen. Erst den hinteren Fuß, dann das Brett mit der Bindung nach unten ablegen oder festhalten.",
    ),
  ],
  drill: [
    t(
      "绕一个大圈，前刃那边蹬五分钟，再换到后刃那边蹬。",
      "Skate a big circle for five minutes with the foot on the toe side, then on the heel side.",
      "Fünf Minuten im großen Kreis rollen, der Fuß auf der Zehenseite, dann auf der Fersenseite.",
    ),
    t(
      "蹬三下、滑到停，十次。看能不能滑成一条直线。",
      "Three pushes and glide to a stop, ten times. Try to leave one straight line.",
      "Dreimal schieben und ausrollen, zehnmal. Versuch, eine gerade Linie zu ziehen.",
    ),
  ],
  pass: [
    t(
      "能单脚滑五米，不踩地、不歪",
      "You glide five metres on one foot, straight, without stepping off",
      "Du rollst fünf Meter geradeaus, ohne abzusetzen",
    ),
    t(
      "能用后脚拖着停在想停的地方",
      "You can stop where you want by dragging your foot",
      "Du hältst durch Schleifen an, wo du willst",
    ),
  ],
  safety: [
    t(
      "前膝被固定住了，别扭着身子转，要转就抬起板小步挪。",
      "Your front knee is locked to the board. Don't twist on it; lift the board and step round.",
      "Dein vorderes Knie ist fixiert. Nicht darauf verdrehen, sondern das Brett anheben und in kleinen Schritten drehen.",
    ),
    t(
      "单脚的时候离坡远一点，刹车只靠一只脚。",
      "Stay away from slopes with one foot out: you have only one foot to brake with.",
      "Mit einem freien Fuß vom Hang fernbleiben: Du bremst nur mit einem Fuß.",
    ),
  ],
  src: ["CASI", "NZSIA-skate", "DSLV-green"],
};

export const STRAIGHT_LESSON: SnowLesson = {
  id: "straight",
  level: "gentle",
  title: t(
    "单脚直滑降和停",
    "First glide with one foot, and stopping",
    "Erste Fahrt mit einem Fuß und Anhalten",
  ),
  lead: t(
    "在最缓的小坡上直直滑几米，自己停下来。下缆车用的就是这一招，以后换刃也靠它打底。",
    "Glide a few metres straight down the gentlest slope and stop by yourself. This is how you leave a chairlift, and the groundwork for every turn.",
    "Auf dem sanftesten Hang ein paar Meter geradeaus gleiten und selbst anhalten. So steigst du aus dem Sessellift aus, und jede Kurve baut darauf auf.",
  ),
  parts: [
    {
      scene: "straight",
      steps: [
        {
          id: "point",
          name: t("板头朝下", "Point the nose down", "Nose nach unten"),
          text: t(
            "绕着{左|右}脚把板转到朝山下，{右|左}脚踩上板，贴着后固定器。",
            "Turn the board around your {left|right} foot until it points downhill, then step on with your {right|left} foot against the rear binding.",
            "Das Brett um den {linken|rechten} Fuß drehen, bis es talwärts zeigt, dann den {rechten|linken} Fuß an die hintere Bindung stellen.",
          ),
        },
        {
          id: "glide",
          name: t("放平，看前面", "Stay flat, look ahead", "Flach bleiben, nach vorn schauen"),
          text: t(
            "板底放平，两脚一样重，膝盖松，眼睛看前面，别看板。",
            "Base flat, weight even, knees soft, eyes ahead, not on the board.",
            "Belag flach, Gewicht gleichmäßig, Knie locker, Blick nach vorn, nicht aufs Brett.",
          ),
        },
        {
          id: "drag",
          name: t("脚尖拖雪", "Drag your toes", "Zehen schleifen"),
          text: t(
            "{右|左}脚尖探出前刃，轻轻拖着，人别往后仰。",
            "Let your {right|left} toes reach over the toe edge and drag lightly. Don't lean back.",
            "Die {rechten|linken} Zehen über die Zehenkante schieben und leicht schleifen lassen. Nicht zurücklehnen.",
          ),
        },
        {
          id: "stop",
          name: t("站着停下", "Stop standing", "Im Stehen anhalten"),
          text: t(
            "停稳以后再动脚。",
            "Come to a full stop before you move your feet.",
            "Erst ganz stehen, dann die Füße bewegen.",
          ),
        },
      ],
      mistakes: [
        {
          id: "back",
          name: t("往后坐", "Leaning back", "Rücklage"),
          look: t(
            "一滑起来就往后躲，板头翘起，越来越快，最后坐倒。",
            "As soon as it moves you lean away. The nose lifts, you speed up and end up on your seat.",
            "Sobald es losgeht, lehnst du dich zurück. Die Nose hebt sich, du wirst schneller und sitzt am Ende.",
          ),
          fix: t(
            "前手伸到板头上方，前脚踩实。从更低的地方开始。",
            "Reach your front hand over the nose and press the front foot. Start lower down the slope.",
            "Vordere Hand über die Nose, vorderen Fuß belasten. Weiter unten am Hang starten.",
          ),
        },
        {
          id: "waist",
          name: t("弯腰看板", "Bent over, eyes on the board", "Vorgebeugt, Blick aufs Brett"),
          look: t(
            "看着板头滑，方向反而更偏。",
            "Staring at the nose makes the board wander even more.",
            "Wer auf die Nose starrt, fährt erst recht schief.",
          ),
          fix: t(
            "看着终点站好，板会跟过去。",
            "Stand tall and look at where you want to stop. The board follows.",
            "Aufrecht stehen und zum Ziel schauen. Das Brett folgt.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "坡要缓到不用刹车，自己滑四五米也会停。停不住就往下挪。",
      "The slope should be so gentle that you stop by yourself after four or five metres. If not, start lower.",
      "Der Hang ist so flach, dass du nach vier, fünf Metern von selbst stehst. Wenn nicht, weiter unten starten.",
    ),
    t(
      "别急着跳过这一课。滑行练得越多，以后的弯越好学。",
      "Don't rush through this one. The more you glide now, the easier your turns will be.",
      "Überspring das nicht. Je mehr du jetzt gleitest, desto leichter werden später die Kurven.",
    ),
    t(
      "肩膀不要转向板头，还是和板平行。",
      "Don't turn your shoulders to the nose. Keep them in line with the board.",
      "Schultern nicht zur Nose drehen, sie bleiben parallel zum Brett.",
    ),
    t(
      "下一步是 J 弯：滑起来以后，看向要去的那一边，膝盖和髋跟着往那边带，板拐到横过来，自己停住。",
      "Next comes the J-turn: once gliding, look to one side and let knees and hips follow until the board comes across and stops.",
      "Danach kommt der J-Turn: Aus dem Gleiten zu einer Seite schauen, Knie und Hüfte folgen, bis das Brett quer steht und anhält.",
    ),
  ],
  drill: [
    t(
      "走上去几步，滑下来，停住。五次。",
      "Walk up a few steps, glide down, stop. Five times.",
      "Ein paar Schritte hoch, hinuntergleiten, anhalten. Fünfmal.",
    ),
    t(
      "再练 J 弯：往脚跟那边拐五次，再往脚尖那边拐五次。",
      "Then the J-turn: five times toward your heels, then five times toward your toes.",
      "Dann den J-Turn: fünfmal zu den Fersen hin, dann fünfmal zu den Zehen hin.",
    ),
    t(
      "滑稳了就加点花样：边滑边站高、蹲低；再把重量移到前脚、后脚，最后回到中间。",
      "Once it is steady, play: stand tall and get low while gliding, then shift your weight to the front foot, the rear foot and back to the middle.",
      "Läuft es ruhig, dann spiel: beim Gleiten groß und klein werden, dann das Gewicht nach vorn, nach hinten und zurück zur Mitte verlagern.",
    ),
    t(
      "换成绑另一只脚，从头再来五次。两只脚都绑上的直滑，在“换刃”那一段的第一课。",
      "Strap in the other foot instead and do five more. The straight run with both feet in is the first lesson of the part on turning.",
      "Schnall den anderen Fuß an und mach noch fünf. Geradeaus mit beiden Füßen kommt als erste Lektion im Abschnitt Kurven.",
    ),
  ],
  pass: [
    t(
      "直着滑到自己停下（四五米），不倒，也不用脚去撑",
      "You glide straight until the board stops by itself (four or five metres), without falling or stepping off",
      "Du gleitest geradeaus, bis du von selbst stehst (vier bis fünf Meter), ohne zu fallen oder abzusetzen",
    ),
    t(
      "两边都能拐到停",
      "You can turn to a stop on both sides",
      "Du kannst zu beiden Seiten bis zum Stopp drehen",
    ),
  ],
  safety: [
    t(
      "只绑一只脚时慢慢滑，不比谁快，容易受伤。",
      "With one foot in, go slowly and never race: that is how people get hurt.",
      "Mit nur einem Fuß in der Bindung langsam fahren und nie um die Wette: Dabei verletzt man sich leicht.",
    ),
    t(
      "下面必须是平地，或者往上的坡，没有人、没有栏杆。",
      "Below you: flat ground or a rise, no people, no fences.",
      "Unter dir: ebenes Gelände oder ein Gegenhang, keine Leute, keine Zäune.",
    ),
    t(
      "失控就按“怎么摔”做：蹲低、握拳、坐下去。",
      "Out of control? Do what you learned about falling: low, fists, sit.",
      "Kontrolle verloren? Mach es wie beim Falltraining: tief, Fäuste, hinsetzen.",
    ),
  ],
  src: ["CASI", "NZSIA-straight", "DSLV-green"],
};

export const LIFT_LESSONS: SnowLesson[] = [
  {
    id: "chairlift",
    level: "lift",
    title: t("座椅缆车", "The chairlift", "Der Sessellift"),
    lead: t(
      "上车靠时机，下车靠一段单脚直滑降。新手常在下车那几米摔倒。",
      "Getting on is timing; getting off is a one-footed glide. Beginners often fall in those last few metres.",
      "Einsteigen ist Timing, Aussteigen ist Gleiten mit einem Fuß. Auf diesen letzten Metern stürzen viele Anfänger.",
    ),
    parts: [
      {
        scene: "chair",
        steps: [
          {
            id: "line",
            name: t(
              "松开后脚，蹬到等候线",
              "Rear foot out, skate to the line",
              "Hinteren Fuß lösen, zur Linie rollen",
            ),
            text: t(
              "排队时就把{右|左}脚松开。轮到你，蹬到等候线，板头朝正前方。背包拿到身前。",
              "Take your {right|left} foot out in the queue. On your turn, skate to the line with the nose straight ahead. Backpack in front of you.",
              "Schon in der Schlange den {rechten|linken} Fuß lösen. Wenn du dran bist, zur Linie rollen, Nose geradeaus. Rucksack nach vorn.",
            ),
          },
          {
            id: "look",
            name: t("回头看椅子", "Look back for the chair", "Nach dem Sessel schauen"),
            text: t(
              "站稳别动，转头看椅子过来，手准备扶住椅面或椅背。",
              "Stand still, turn your head to see the chair come, and have a hand ready for it.",
              "Ruhig stehen, Kopf drehen, den Sessel kommen sehen und eine Hand bereithalten.",
            ),
          },
          {
            id: "sit",
            name: t(
              "碰到腿就坐下",
              "Sit when it touches your legs",
              "Hinsetzen, wenn er die Beine berührt",
            ),
            text: t(
              "椅子碰到腿时坐下去，往里坐到底。不要跳，也不要追。",
              "Sit as it reaches your legs and slide right back. Don't jump and don't chase it.",
              "Hinsetzen, sobald er deine Beine berührt, und ganz nach hinten rutschen. Nicht springen, nicht hinterherlaufen.",
            ),
          },
          {
            id: "ride",
            name: t("放下护栏，坐稳", "Bar down, sit still", "Bügel zu, ruhig sitzen"),
            text: t(
              "提醒旁边的人，再放护栏。板头一直朝前，别晃，别往下扔东西。",
              "Warn the others, then lower the bar. Keep the nose pointing forward, don't swing, drop nothing.",
              "Die anderen warnen, dann den Bügel schließen. Nose nach vorn, nicht schaukeln, nichts fallen lassen.",
            ),
          },
          {
            id: "tips",
            name: t("到站前抬板头", "Nose up before the ramp", "Vor der Rampe Nose hoch"),
            text: t(
              "看到牌子再抬护栏。板头抬起来、朝正前方，{右|左}脚准备踩到板上。",
              "Lift the bar at the sign. Raise the nose, point it straight ahead and get your {right|left} foot ready for the board.",
              "Bügel erst beim Schild öffnen. Nose anheben, geradeaus, den {rechten|linken} Fuß bereit fürs Brett.",
            ),
          },
          {
            id: "off",
            name: t("站起来，直直滑走", "Stand up and glide away", "Aufstehen und weggleiten"),
            text: t(
              "板碰到雪，{右|左}脚踩在两个固定器之间、贴着后固定器，站起来，重心在前脚，直着滑出去，滑远了再停。",
              "When the board touches snow, set your {right|left} foot between the bindings, against the rear one, stand up, weight on the front foot, and glide straight out before you stop.",
              "Wenn das Brett den Schnee berührt, {rechten|linken} Fuß zwischen die Bindungen an die hintere setzen, aufstehen, Gewicht vorn, geradeaus hinausgleiten und erst dann anhalten.",
            ),
          },
        ],
        mistakes: [
          {
            name: t("下车时板歪着", "Board crooked at the top", "Brett schief beim Aussteigen"),
            look: t(
              "板头朝着旁边的人落地，两个人绊在一起。",
              "The nose lands pointing at your neighbour and you trip each other.",
              "Die Nose zeigt beim Aufsetzen zum Nachbarn und ihr stolpert übereinander.",
            ),
            fix: t(
              "到站前先把板摆正，请旁边的人让一让方向。第一次就坐在最外侧。",
              "Straighten the board before the ramp and agree who goes where. Take an outside seat the first time.",
              "Das Brett vor der Rampe gerade ausrichten und absprechen, wer wohin fährt. Beim ersten Mal außen sitzen.",
            ),
          },
          {
            name: t(
              "一下车就停在坡口",
              "Stopping right at the top of the ramp",
              "Direkt an der Rampe anhalten",
            ),
            look: t(
              "后面的椅子一直在来，后下车的人躲不开你。",
              "The next chair is already there and its riders cannot avoid you.",
              "Der nächste Sessel kommt schon, und die Leute können dir nicht ausweichen.",
            ),
            fix: t(
              "一直滑到人少的平地，再坐下绑后脚。",
              "Keep gliding to open flat ground, then strap in.",
              "Bis auf eine freie ebene Fläche weitergleiten, dann anschnallen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "先会单脚滑行和单脚直滑降，再坐缆车。",
        "Learn to skate and glide on one foot before you take a chairlift.",
        "Lerne erst das Rollen und Gleiten mit einem Fuß, dann fahr mit dem Sessellift.",
      ),
      t(
        "第一次坐，直接告诉工作人员，他们可以放慢。",
        "Tell the attendant it is your first time. They can slow the lift.",
        "Sag dem Personal, dass es dein erstes Mal ist. Sie können den Lift verlangsamen.",
      ),
      t(
        "没坐上就让开，等下一把。没人会怪你。",
        "Missed the chair? Step aside and take the next. Nobody minds.",
        "Verpasst? Zur Seite gehen und den nächsten nehmen. Das stört niemanden.",
      ),
      t(
        "没坐稳，趁椅子还没升高，马上松手让开，别抓着不放。",
        "Not properly on? Let go at once, before the chair rises, and step aside. Don't hang on to it.",
        "Nicht richtig drauf? Sofort loslassen, bevor der Sessel steigt, und zur Seite. Nicht daran festhalten.",
      ),
      t(
        "看牌子：蓝色圆牌是“必须做”，红圈斜杠是“不许做”。坐缆车时一般先见“放下护栏”，快到站见“抬起板头”和“打开护栏”。",
        'Read the round signs: blue means do it, a red ring with a bar means don\'t. You usually see "close the bar" first, then near the top "tips up" and "open the bar".',
        "Runde Schilder: Blau heißt tu es, roter Ring mit Schrägbalken heißt lass es. Meist kommt zuerst „Bügel schließen“, oben dann „Spitzen hoch“ und „Bügel öffnen“.",
      ),
      t(
        "带孩子：欧洲很多地方，身高不到1.25米要有大人挨着坐、帮着开关护栏。以当地告示为准。",
        "With children: in much of Europe, anyone under 1.25 m needs an adult beside them to help with the bar. Check the local notice.",
        "Mit Kindern: In vielen Ländern Europas brauchen Kinder unter 1,25 m eine erwachsene Person neben sich, die beim Bügel hilft. Aushang beachten.",
      ),
    ],
    drill: [
      t(
        "先在旁边看十把椅子上下，看清站哪儿、从哪儿滑走。",
        "Watch ten chairs load and unload first: see where people stand and which way they leave.",
        "Schau erst bei zehn Sesseln zu: wo die Leute stehen und wohin sie wegfahren.",
      ),
      t(
        "在平地练：从椅子或雪堆上坐着站起来，直着滑三米。",
        "Practise on the flat: stand up from a bench or a heap of snow and glide three metres straight.",
        "Üb im Flachen: von einer Bank oder einem Schneehaufen aufstehen und drei Meter geradeaus gleiten.",
      ),
    ],
    pass: [
      t(
        "下车能直着滑出去，不扶别人",
        "You glide straight off without holding on to anyone",
        "Du gleitest geradeaus weg, ohne dich an jemandem festzuhalten",
      ),
      t(
        "山上那条道你确定能滑下来",
        "You are sure you can ride down the run at the top",
        "Du bist sicher, dass du die Abfahrt oben bewältigst",
      ),
    ],
    safety: [
      t(
        "下车摔了，低着头，先滚开或爬开，把出口让出来，再站起来。",
        "If you fall getting off, keep your head down, roll or crawl out of the way, then get up.",
        "Stürzt du beim Aussteigen: Kopf unten halten, erst aus dem Weg rollen oder kriechen, dann aufstehen.",
      ),
      t(
        "错过了下车点就坐着别动，别跳。前面那道拦线是急停装置，别抬起脚和板去躲它，碰到它缆车就会停，等工作人员来帮你。",
        "Missed the exit? Stay seated. Don't jump, and don't lift your feet over the stop gate. The lift will stop; wait for the staff.",
        "Ausstieg verpasst? Sitzen bleiben, nicht springen und die Füße nicht über die Abschaltschranke heben. Der Lift hält an, warte auf das Personal.",
      ),
      t(
        "缆车半路停了，坐着等，别开护栏，绝对不要跳。东西掉了随它掉，到站告诉工作人员。",
        "If the lift stops, stay seated, keep the bar down and never jump. If you drop something, let it fall and tell the staff.",
        "Bleibt der Lift stehen: sitzen bleiben, Bügel geschlossen lassen, nie abspringen. Fällt etwas runter: fallen lassen und dem Personal sagen.",
      ),
      t(
        "上去之前看清楚：山顶有没有绿道或最容易的蓝道可以下来。上错了就看“雪道颜色和十条规则”里的办法。",
        "Check before you ride up: is there an easy run back down from the top? If you end up on the wrong one, see “Piste colours and the ten rules”.",
        "Prüf vorher, ob von oben eine leichte Abfahrt hinunterführt. Falsche Piste erwischt? Siehe „Pistenfarben und die zehn Regeln“.",
      ),
    ],
    src: [
      "WKO-chair",
      "DSF",
      "haute-savoie",
      "CWSAA",
      "SUVA",
      "ISO-7010",
      "SKUS",
      "DSLV-blue",
      "NSAA",
      "feldberg",
      "progresspedia",
    ],
  },
  {
    id: "draglift",
    level: "lift",
    title: t("拖牵和魔毯", "Drag lifts and the magic carpet", "Schlepplift und Förderband"),
    lead: t(
      "魔毯最简单，第一天就用它。拖牵记住一句话：站着让它拉，不要坐。",
      "The magic carpet is easiest: use it on day one. For drag lifts remember one thing: stand and let it pull. Don't sit.",
      "Das Förderband ist am einfachsten, nimm es am ersten Tag. Beim Schlepplift gilt: stehen und ziehen lassen, nicht setzen.",
    ),
    parts: [
      {
        scene: "tbar",
        steps: [
          {
            id: "stand",
            name: t("板头朝山上站好", "Nose uphill, stand ready", "Nose bergauf, bereitstehen"),
            text: t(
              "{右|左}脚松开，踩在两个固定器中间。看着杆子过来，把一头放到{左|右}大腿后面。",
              "{Right|Left} foot out, resting between the bindings. Watch the bar come and put one end behind your {left|right} thigh.",
              "{Rechter|Linker} Fuß gelöst, zwischen den Bindungen. Den Bügel kommen sehen und eine Seite hinter den {linken|rechten} Oberschenkel nehmen.",
            ),
          },
          {
            id: "pull",
            name: t("站着，让它拉", "Stand and let it pull", "Stehen und ziehen lassen"),
            text: t(
              "手扶着杆，腿微弯，身体直着，两脚一起受力，轻轻靠住。它是拉你的，不是给你坐的；也别只用手拽着走。",
              "Hold the pole, knees soft, body upright, weight on both legs, and lean on it lightly. It pulls you; it is not a seat. Don't hang on with your hands alone.",
              "Die Stange halten, Knie locker, Körper aufrecht, beide Beine belasten, leicht anlehnen. Er zieht dich, er ist kein Sitz. Nicht nur mit den Händen daran hängen.",
            ),
          },
          {
            id: "track",
            name: t(
              "板放平，顺着沟走",
              "Flat board, stay in the track",
              "Brett flach, in der Spur bleiben",
            ),
            text: t(
              "板底放平，眼睛看前面那个人，跟着压出来的沟走。到了下车区，把杆拉到侧面，顺着前进方向轻轻放开，马上滑走。",
              "Keep the base flat, look ahead and follow the track. At the unload area, pull the bar out to the side, release it gently forwards and glide clear.",
              "Belag flach, nach vorn schauen und der Spur folgen. Erst an der Ausstiegsstelle den Bügel zur Seite ziehen, sanft in Fahrtrichtung loslassen und wegfahren.",
            ),
          },
        ],
        mistakes: [
          {
            id: "sit",
            name: t("当凳子坐下去", "Sitting on it", "Draufsetzen"),
            look: t(
              "往后一坐，绳子就放长，人直接坐到地上。",
              "You sit back, the cord runs out and you land on the snow.",
              "Du setzt dich, das Seil gibt nach, und du landest im Schnee.",
            ),
            fix: t(
              "腿一直是你自己在站着，杆只从后面推你的大腿。",
              "Your own legs do the standing. The bar only pushes against your thigh.",
              "Du stehst auf deinen eigenen Beinen. Der Bügel schiebt nur am Oberschenkel.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "拖牵比座椅缆车难。两种都有的话，新手先坐座椅或魔毯。",
        "Drag lifts are harder than chairs. If you can choose, take the carpet or a chair first.",
        "Schlepplifte sind schwerer als Sessellifte. Wenn du wählen kannst, nimm erst Förderband oder Sessel.",
      ),
      t(
        "圆盘式的：杆从两腿中间穿过，圆盘贴着前腿大腿内侧，一样不要坐。",
        "Button lift: pole between your legs, disc against the inside of your front thigh. Again, don't sit.",
        "Tellerlift: Stange zwischen die Beine, Teller an die Innenseite des vorderen Oberschenkels. Auch hier nicht setzen.",
      ),
      t(
        "魔毯：一般先松开后脚，板顺着传送带放直，站着别走也别坐，带子停了就原地站好，到头马上让开。有的雪场要求脱板，看牌子。",
        "Magic carpet: usually rear foot out, board straight along the belt. Stand, never walk or sit; if it stops, stand still; clear the exit at once. Some resorts want the board off: read the sign.",
        "Förderband: meist hinteren Fuß lösen, Brett gerade in Laufrichtung. Stehen, nicht gehen oder setzen; hält das Band, stehen bleiben; oben sofort Platz machen. Manche Gebiete verlangen, abzuschnallen: Schild lesen.",
      ),
    ],
    drill: [
      t(
        "先坐最短、最缓的那条，连着三趟。",
        "Start with the shortest, gentlest one, three rides in a row.",
        "Fang mit dem kürzesten, flachsten an, dreimal hintereinander.",
      ),
      t(
        "第一次最好一个人用一根杆，不用配合别人。",
        "Take the bar alone the first time, so you need not match anyone.",
        "Nimm den Bügel beim ersten Mal allein, dann musst du dich nach niemandem richten.",
      ),
    ],
    pass: [
      t(
        "能站着拉到顶，不坐下去",
        "You reach the top standing, without sitting down",
        "Du kommst stehend oben an, ohne dich zu setzen",
      ),
      t(
        "摔了知道先松手、再离开沟",
        "If you fall, you know to let go first and then leave the track",
        "Du weißt: Beim Sturz erst loslassen, dann aus der Spur",
      ),
    ],
    safety: [
      t(
        "摔了马上松手，从侧面离开拖牵道，后面的人正在上来。一时起不来就挥手喊人，工作人员可以停机。",
        "If you fall, let go at once and leave the track sideways: others are coming up. If you can't get off the track, wave and shout so the staff can stop the lift.",
        "Bei einem Sturz sofort loslassen und die Spur seitlich verlassen: Hinter dir kommen andere. Schaffst du es nicht, wink und ruf, damit das Personal den Lift anhält.",
      ),
      t(
        "围巾、背包带、长头发都收好，别被杆挂住。",
        "Tuck away scarves, backpack straps and long hair so nothing catches on the bar.",
        "Schal, Rucksackriemen und lange Haare verstauen, damit nichts am Bügel hängen bleibt.",
      ),
      t(
        "很多雪场规定：坐拖牵的单板要系好防溜绳（或装止滑器），因为后脚是松开的。",
        "Many resorts require a leash (or a stopper) on your board for drag lifts, as your rear foot is free.",
        "Viele Skigebiete verlangen im Schlepplift Fangriemen (oder Stopper) am Snowboard, weil der hintere Fuß frei ist.",
      ),
    ],
    src: [
      "SIS-drag",
      "WKO-drag",
      "SUVA",
      "feldberg",
      "notschrei",
      "SKUS",
      "DSLV-blue",
      "skisnug",
      "carpet",
    ],
  },
];
