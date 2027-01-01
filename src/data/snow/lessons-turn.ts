import type { SnowLesson } from "./types";
import { t } from "./text";

/** Changing edges: the straight run in the middle of it, one turn each way, the caught edge, then one turn into the next */
export const TURN_LESSONS: SnowLesson[] = [
  {
    id: "glide",
    level: "turn",
    title: t("双脚直滑降", "Straight run, both feet in", "Geradeaus mit beiden Füßen"),
    lead: t(
      "两只脚都绑上，板放平，板头朝山下，稳稳滑一段再停。每次换刃，中间都要经过这一下。",
      "Both feet strapped in, base flat, nose downhill: glide quietly for a stretch, then stop. Every edge change passes through this moment.",
      "Beide Füße fest, Belag flach, Nose talwärts: ein Stück ruhig gleiten, dann anhalten. Durch diesen Moment geht jeder Kantenwechsel.",
    ),
    parts: [
      {
        scene: "glide",
        steps: [
          {
            id: "drop",
            name: t("放下板头", "Let the nose drop", "Nose talwärts lassen"),
            text: t(
              "后刃站稳，先看山上没人。髋移到{左|右}脚上方，脚尖慢慢放下，板头自己会转向山下。",
              "Settle on your heel edge and check uphill first. Move your hips over your {left|right} foot and ease your toes down. The nose turns downhill by itself.",
              "Ruhig auf der Fersenkante stehen, erst bergauf schauen. Hüfte über den {linken|rechten} Fuß, Zehen langsam senken. Die Nose dreht von selbst talwärts.",
            ),
          },
          {
            id: "flat",
            name: t("放平，站中间", "Flat and centred", "Flach und mittig"),
            text: t(
              "板头朝正下方，整个鞋底踩平，两脚一样重。膝盖松，眼睛看要去的地方。",
              "Nose straight down, soles flat in your boots, weight even on both feet. Soft knees, eyes on where you are going.",
              "Nose genau talwärts, Sohlen flach im Schuh, beide Füße gleich belastet. Knie locker, Blick dorthin, wo du hinfährst.",
            ),
          },
          {
            id: "play",
            name: t("站高，再蹲低", "Stand tall, then get low", "Groß werden, dann klein"),
            text: t(
              "慢慢站高，再慢慢蹲低，像从一根横杆下面钻过去。板一直平、一直直，就说明站在中间。",
              "Slowly stand tall, then get low as if ducking under a bar. If the board stays flat and straight, you are standing in the middle.",
              "Langsam aufrichten, dann klein werden, als müsstest du unter einer Stange durch. Bleibt das Brett flach und gerade, stehst du in der Mitte.",
            ),
          },
          {
            id: "brake",
            name: t("看过去，停住", "Look across and stop", "Hinüberschauen und anhalten"),
            text: t(
              "髋先移到{左|右}脚上方，头和肩转向脚跟那一侧，膝盖和髋跟过去。板横过来，两脚一起勾脚尖，往下坐一点，停住。",
              "Hips over your {left|right} foot, turn head and shoulders toward your heel side, and let knees and hips follow. As the board comes across, lift both sets of toes, sit down a little and stop.",
              "Hüfte über den {linken|rechten} Fuß, Kopf und Schultern zur Fersenseite drehen, Knie und Hüfte folgen. Kommt das Brett quer, beide Fußspitzen hoch, etwas setzen, anhalten.",
            ),
          },
        ],
        mistakes: [
          {
            id: "drift",
            name: t("板歪了，还放平", "Flat on a board gone skew", "Flach auf schrägem Brett"),
            look: t(
              "低头看板，重心留在后脚，板慢慢歪了也没发觉。山下那条刃一咬，板停住，人往山下拍。这就是反刃，缓坡上一样会发生。",
              "Eyes on the board, weight on the rear foot, and you miss it swinging off line. The edge on the downhill side bites, the board stops and you are thrown downhill. That is a caught edge, and it happens on gentle slopes too.",
              "Blick aufs Brett, Gewicht auf dem hinteren Fuß, und du merkst nicht, wie es schräg läuft. Die Talkante greift, das Brett steht, und es wirft dich talwärts. Das ist Verkanten, und es passiert auch am sanften Hang.",
            ),
            fix: t(
              "只有板头对准滑的方向，才放平。一歪，就轻轻立起靠山上的那条刃，再把板头带回来，或者干脆停下。",
              "Stay flat only while the nose points where you are going. When it swings off, tip gently onto the uphill edge, then bring the nose back or simply stop.",
              "Nur flach bleiben, solange die Nose in Fahrtrichtung zeigt. Läuft sie weg, sanft auf die Bergkante kippen, dann die Nose zurückholen oder einfach anhalten.",
            ),
          },
          {
            id: "back",
            name: t("躲到后脚上", "Hiding on the rear foot", "Flucht auf den hinteren Fuß"),
            look: t(
              "怕快，人往后躲，腿也绷直了。板头上没有重量，左右乱晃；越滑越快，想转也转不动。",
              "The speed scares you, so you lean away on stiff legs. With no weight on it the nose wanders, you go faster and faster, and the board will not turn.",
              "Das Tempo macht dir Angst, du weichst mit steifen Beinen zurück. Ohne Gewicht schlingert die Nose, du wirst immer schneller, und das Brett dreht nicht.",
            ),
            fix: t(
              "膝盖松开，髋回到板中间，{左|右}脚踩实。还是怕，就换更缓、更短的坡，别硬撑。",
              "Loosen your knees, bring your hips back to the middle and stand firmly on your {left|right} foot. Still scared? Take a gentler, shorter slope.",
              "Knie locker, Hüfte zurück über die Brettmitte, den {linken|rechten} Fuß fest belasten. Immer noch Angst? Nimm einen sanfteren, kürzeren Hang.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "先会用后刃推坡、停住，再学这一课。",
        "Learn to sideslip and stop on your heel edge before this lesson.",
        "Vorher solltest du auf der Fersenkante rutschen und anhalten können.",
      ),
      t(
        "选很缓的坡，下面是一大片平地，最好再微微往上。板自己会停，心里才不慌。",
        "Choose a very gentle slope with a wide flat run-out, best of all one that rises a little at the end. The board stops by itself, and that takes the fear away.",
        "Nimm einen sehr sanften Hang mit großem, flachem Auslauf, am besten mit leichtem Gegenhang. Das Brett hält von selbst, das nimmt die Angst.",
      ),
      t(
        "肩膀和板平行，别拧着上身。上身一拧，板就走不直。",
        "Keep your shoulders in line with the board. Twist your upper body and the board will not run straight.",
        "Schultern parallel zum Brett. Verdrehst du den Oberkörper, fährt das Brett nicht geradeaus.",
      ),
      t(
        "长平路，或者速度快起来，就别一直放平，轻轻压着一条刃更稳。后面有一课专门讲平路。",
        "On a long flat, or once you pick up speed, do not stay flat for long: lightly on one edge is steadier. A later lesson is all about the flats.",
        "Auf langen Flachstücken oder bei mehr Tempo nicht lange flach bleiben: leicht auf einer Kante ist es ruhiger. Dazu kommt später eine eigene Lektion.",
      ),
    ],
    blocks: [
      {
        title: t("为什么值得多练", "Why it is worth the time", "Warum sich das Üben lohnt"),
        rows: [
          {
            head: t(
              "换刃的中间就是它",
              "It is the middle of every turn",
              "Es ist die Mitte jeder Kurve",
            ),
            body: t(
              "从一条刃到另一条刃，板都要先放平，朝山下滑一小段。这一小段站不稳，人就会急着立刃，弯也就乱了。",
              "Between one edge and the other the board lies flat and runs downhill for a moment. If you cannot stand still in that moment, you rush the new edge and the turn falls apart.",
              "Zwischen der einen und der anderen Kante liegt das Brett flach und läuft kurz talwärts. Stehst du da nicht ruhig, kantest du zu hastig, und die Kurve misslingt.",
            ),
          },
          {
            head: t("教材也这么说", "The manuals agree", "Das sagt auch der Lehrplan"),
            body: t(
              "德国滑雪教练协会的教材写着：滑行练得越多，以后的弯就越好。",
              "The German instructors' manual puts it plainly: the more time you spend on gliding, the better your turns will be later.",
              "Der DSLV-Lehrplan schreibt: Je mehr Übungszeit ins Gleiten fließt, desto besser klappt später das Kurvenfahren.",
            ),
          },
          {
            head: t(
              "不再怕板头朝下",
              "The fall line stops being scary",
              "Die Falllinie verliert ihren Schrecken",
            ),
            body: t(
              "朝山下的距离一次加长一点，慢慢就习惯了，不会一朝下就往后躲。",
              "Make the stretch downhill a little longer each time. You get used to it and no longer lean away as soon as the nose drops.",
              "Verlängere das Stück talwärts jedes Mal ein wenig. Du gewöhnst dich daran und weichst nicht mehr zurück, sobald die Nose sinkt.",
            ),
          },
          {
            head: t("别处也用得上", "You need it elsewhere too", "Du brauchst es auch anderswo"),
            body: t(
              "过平路、小跳、滑箱子，都从平板站稳开始。",
              "Crossing flats, small jumps and boxes all begin with standing quietly on a flat board.",
              "Flachstücke, kleine Sprünge und Boxen: Alles beginnt mit ruhigem Stehen auf dem flachen Brett.",
            ),
          },
        ],
      },
      {
        title: t("滑稳了，玩这几样", "Once it is steady, play", "Wenn es ruhig läuft: spielen"),
        text: t(
          "一次只玩一样，都在滑得慢的坡上。目的是找到“中间”在哪里。",
          "One at a time, always at low speed. The point is to find out where the middle is.",
          "Immer nur eins, immer langsam. Es geht darum, die Mitte zu finden.",
        ),
        rows: [
          {
            head: t("前和后", "Front and back", "Vorn und hinten"),
            body: t(
              "重量慢慢移到前脚，再移到后脚，最后回到中间。",
              "Shift your weight slowly to the front foot, then to the rear, and back to the middle.",
              "Gewicht langsam auf den vorderen Fuß, dann auf den hinteren, dann zurück zur Mitte.",
            ),
          },
          {
            head: t("看左，看右", "Look left, look right", "Nach links und rechts schauen"),
            body: t(
              "只慢慢转头。板会跟着画出很浅的蛇形，这就知道眼睛能带方向。",
              "Turn only your head, slowly. The board draws a very shallow snake: your eyes do steer.",
              "Nur den Kopf langsam drehen. Das Brett fährt ganz leichte Schlangenlinien: Der Blick lenkt mit.",
            ),
          },
          {
            head: t("轻轻一跳", "A tiny hop", "Ein kleiner Hüpfer"),
            body: t(
              "两脚一起跳起一点点，落下时膝盖弯，板还是平的、直的。",
              "Hop a little off both feet. Land on soft knees with the board still flat and straight.",
              "Mit beiden Füßen ein wenig abspringen. Weich in den Knien landen, das Brett bleibt flach und gerade.",
            ),
          },
        ],
      },
    ],
    drill: [
      t(
        "缓坡上放平直滑五米，后刃停住。五次都稳，再加到十米、二十米。",
        "On a gentle slope run flat for five metres and stop on your heel edge. Steady five times? Go on to ten metres, then twenty.",
        "Am sanften Hang fünf Meter flach geradeaus, auf der Fersenkante anhalten. Fünfmal sicher? Dann zehn Meter, dann zwanzig.",
      ),
      t(
        "同样的距离，改成前刃停住，五次。",
        "The same distance, but stop on your toe edge. Five times.",
        "Dieselbe Strecke, aber auf der Zehenkante anhalten. Fünfmal.",
      ),
      t(
        "换另一只脚在前，从头再来一遍。两边练得一样多。",
        "Put the other foot in front and start again. Practise both sides equally.",
        "Den anderen Fuß nach vorn und von vorn beginnen. Beide Seiten gleich viel üben.",
      ),
      t(
        "会换刃以后也别丢：每天先在缓坡上直滑三次，再开始转弯。",
        "Keep it once you can turn: three straight runs on a gentle slope each day before the first turn.",
        "Behalte es bei, wenn du Kurven fährst: jeden Tag drei Mal am sanften Hang geradeaus, dann erst die erste Kurve.",
      ),
    ],
    pass: [
      t(
        "放平直滑十米，站高、蹲低，板都不歪",
        "Ten metres flat and straight, standing tall and getting low, and the board does not swing off",
        "Zehn Meter flach geradeaus, groß und klein, und das Brett läuft nicht weg",
      ),
      t(
        "滑起来以后，后刃、前刃都能停在想停的地方",
        "Once gliding, you can stop where you want on either edge",
        "Aus dem Gleiten hältst du auf beiden Kanten dort an, wo du willst",
      ),
    ],
    safety: [
      t(
        "出发前看山上。下面没有人、没有栏杆，才放直。",
        "Look uphill before you start. Point it down only when there are no people and no fences below.",
        "Vor dem Start bergauf schauen. Erst geradeaus stellen, wenn unten keine Leute und keine Zäune sind.",
      ),
      t(
        "只在缓坡上直滑，不比快。停不住，就是坡太陡，或者放得太长。",
        "Gentle slopes only, and no racing. If you cannot stop, the slope is too steep or the run too long.",
        "Nur am sanften Hang, kein Wettrennen. Kannst du nicht anhalten, ist der Hang zu steil oder die Strecke zu lang.",
      ),
      t(
        "失控就按“怎么摔”做：蹲低、握拳、坐下去，别伸手撑。",
        "Out of control? Do what you learned about falling: low, fists, sit. Never reach out to catch yourself.",
        "Kontrolle verloren? Mach es wie beim Falltraining: tief, Fäuste, hinsetzen. Nie mit den Händen abstützen.",
      ),
    ],
    src: ["CASI", "DSLV-green", "DSLV-blue"],
  },
  {
    id: "turn-heel",
    level: "turn",
    title: t(
      "换刃：前刃到后刃",
      "First turn: toe edge to heel edge",
      "Erste Kurve: Zehen zu Ferse",
    ),
    lead: t(
      "从前刃斜着滑出去，让板头朝山下，再坐到后刃上停住。教练多半先教这一边。",
      "Traverse on your toe edge, let the nose drop downhill, then sit onto your heel edge and stop. Instructors usually teach this side first.",
      "Auf der Zehenkante schräg fahren, die Nose talwärts lassen, dann auf die Fersenkante setzen und anhalten. Meist wird diese Seite zuerst unterrichtet.",
    ),
    parts: [
      {
        scene: "turn_heel",
        steps: [
          {
            id: "cross",
            name: t("前刃斜滑", "Traverse on the toe edge", "Schrägfahrt auf der Zehenkante"),
            text: t(
              "面朝山上，用前刃往{左|右}边斜着滑，速度慢，姿势稳。",
              "Facing uphill, traverse slowly to your {left|right} on the toe edge, nice and steady.",
              "Mit Blick zum Berg langsam auf der Zehenkante nach {links|rechts} fahren, ruhig und stabil.",
            ),
          },
          {
            id: "look",
            name: t("先看山上，再看山下", "Look uphill, then down", "Erst bergauf, dann ins Tal"),
            text: t(
              "先看一眼山上，没人下来，再把头转向山下。肩膀跟着往板头那边转一点，重心移到{左|右}脚。",
              "Look up the hill first: nobody coming? Then turn your head downhill. Let your shoulders follow a little toward the nose and move onto your {left|right} foot.",
              "Erst bergauf schauen: Kommt niemand? Dann den Kopf talwärts drehen. Die Schultern folgen ein wenig zur Nose, Gewicht auf den {linken|rechten} Fuß.",
            ),
          },
          {
            id: "flat",
            name: t("放平，板头往下掉", "Go flat, the nose drops", "Flach stellen, die Nose fällt"),
            text: t(
              "身体升高一点，{左|右}脚跟放下来，板放平，板头自己会找滚落线。",
              "Rise a little, let your {left|right} heel down until the board is flat, and the nose finds the fall line by itself.",
              "Etwas aufrichten, die {linke|rechte} Ferse senken, bis das Brett flach liegt. Die Nose findet die Falllinie von selbst.",
            ),
          },
          {
            id: "wait",
            name: t("等一下", "Wait", "Abwarten"),
            text: t(
              "板直直朝山下的这一秒，最容易往后靠。顺着板长看，人和板垂直：板头往下倾，人也跟着倾。踩实{左|右}脚，等板头过了滚落线。",
              "In this one second straight downhill it is tempting to lean back. Seen along the board, stay at 90° to it: as the nose tips down, tip with it. Keep your weight on your {left|right} foot and wait until the nose has passed the fall line.",
              "In dieser einen Sekunde geradeaus lehnt man sich leicht zurück. Bleib in Längsrichtung senkrecht zum Brett: Neigt sich die Nose, neigst du dich mit. Belaste den {linken|rechten} Fuß, bis die Nose die Falllinie passiert hat.",
            ),
          },
          {
            id: "edge",
            name: t("坐到后刃上", "Sit onto the heel edge", "Auf die Fersenkante setzen"),
            text: t(
              "过了滚落线再立刃：先勾{左|右}脚尖，再勾{右|左}脚尖，屁股往后坐，像坐高脚凳。小腿肚靠上高背，后刃就压进雪里。",
              "Only past the fall line do you tip the board: {left|right} toes up, then {right|left} toes up, and sit back as if onto a bar stool. Your calves lean into the highbacks, and that presses the heel edge into the snow.",
              "Erst nach der Falllinie aufkanten: {linke|rechte} Zehen hoch, dann {rechte|linke} Zehen hoch, und hinsetzen wie auf einen Barhocker. Die Waden lehnen an den Highbacks und drücken so die Fersenkante in den Schnee.",
            ),
          },
          {
            id: "finish",
            name: t("横过来，停", "Across the hill, stop", "Quer stellen, anhalten"),
            text: t(
              "眼睛看板头要去的方向，重心回到两脚之间，让板一直转到横在坡上，变成后刃推坡，停住。",
              "Look where the nose is going, bring your weight back between both feet and let the board come all the way across the hill until you are in a heel-edge sideslip. Stop.",
              "Dorthin schauen, wohin die Nose fährt, das Gewicht zurück zwischen beide Füße, und das Brett ganz quer kommen lassen, bis du auf der Fersenkante rutschst. Anhalten.",
            ),
          },
        ],
        mistakes: [
          {
            id: "rush",
            name: t("刃立早了", "Edge too early", "Zu früh aufgekantet"),
            look: t(
              "板还横着就想坐后刃，山下的后刃先咬住雪，人往后拍下去。",
              "The board is still across the hill when you sit onto the heel edge. That is the downhill edge: it bites and slams you over backwards.",
              "Das Brett steht noch quer, und du setzt dich schon auf die Fersenkante. Das ist die Talkante: Sie greift und wirft dich nach hinten.",
            ),
            fix: t(
              "心里念：平、等、等、坐。板头朝下了再立刃。",
              "Say it to yourself: flat, wait, wait, sit. Tip the board only once the nose points down.",
              "Sag es dir vor: flach, warten, warten, setzen. Erst aufkanten, wenn die Nose nach unten zeigt.",
            ),
          },
          {
            id: "back",
            name: t("重心靠后", "Leaning back", "Rücklage"),
            look: t(
              "板头往下掉，心里一怕，人就往后靠。前脚轻了，板头咬不住雪，板不转，直直冲下去，越来越快。",
              "The nose drops, you get scared and lean back. The front foot goes light, the nose has no grip, and the board runs straight down, faster and faster.",
              "Die Nose sinkt, du bekommst Angst und lehnst dich zurück. Der vordere Fuß wird leicht, die Nose greift nicht, und das Brett fährt immer schneller geradeaus.",
            ),
            fix: t(
              "不用使劲往前压。顺着板长看，人和板垂直：板头往下倾多少，人就跟着倾多少。",
              "You don't need to force your weight forward. Seen along the board, stay at 90° to it: as the nose tips down, tip with it.",
              "Du musst dich nicht nach vorn werfen. Bleib in Längsrichtung senkrecht zum Brett und folge der Neigung der Nose.",
            ),
          },
          {
            id: "waist",
            name: t(
              "弯腰，不是坐下去",
              "Bending over instead of sitting",
              "Vorbeugen statt hinsetzen",
            ),
            look: t(
              "上身折向前，腿是直的，后刃抖着打滑，最后坐到地上。",
              "Your upper body folds forward over straight legs, the heel edge chatters and you end up on your seat.",
              "Der Oberkörper klappt nach vorn, die Beine sind gestreckt, die Fersenkante rattert und du sitzt am Ende im Schnee.",
            ),
            fix: t(
              "胸口抬起来，弯膝盖。能看见远处，姿势就对了。",
              "Lift your chest and bend your knees. If you can see far ahead, you are in the right shape.",
              "Brust hoch und Knie beugen. Wenn du weit nach vorn siehst, stimmt die Haltung.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "顺序是：看、放平、等、立刃、转完。",
        "The order: look, flat, wait, edge, finish.",
        "Die Reihenfolge: schauen, flach, warten, kanten, fertig drehen.",
      ),
      t(
        "初学时，等板头过了滚落线再立新刃。换刃时最典型的那种反刃，多半就是立早了。",
        "While you are learning, set the new edge only after the nose has passed the fall line. The typical caught edge in a turn comes from setting it too early.",
        "Am Anfang die neue Kante erst setzen, wenn die Nose über die Falllinie ist. Der typische Verkanter in der Kurve kommt vom zu frühen Aufkanten.",
      ),
      t(
        "起弯时前脚先动，也多踩一点。弯过了一半，重心回到两脚之间。",
        "Start the turn with your front foot and put a little more weight on it. From halfway through, bring your weight back between both feet.",
        "Leite die Kurve mit dem vorderen Fuß ein und belaste ihn etwas stärker. Ab der Kurvenmitte kommt das Gewicht zurück zwischen beide Füße.",
      ),
      t(
        "转的是膝盖和髋，肩膀只跟着走一点。",
        "Turn from your knees and hips. The shoulders only follow a little.",
        "Gedreht wird aus Knien und Hüfte. Die Schultern gehen nur wenig mit.",
      ),
    ],
    drill: [
      t(
        "先脱了板，在平地上把整个弯走一遍，嘴里念步骤。",
        "Without the board, walk the whole turn on the flat and say the steps aloud.",
        "Geh die ganze Kurve ohne Brett im Flachen ab und sprich die Schritte mit.",
      ),
      t(
        "板头朝下就慌，先回“双脚直滑降”滑几趟，再来转弯。",
        "If you panic when the nose points down, go back to the straight run on both feet for a few goes first.",
        "Wirst du nervös, sobald die Nose talwärts zeigt, fahr erst ein paar Mal mit beiden Füßen geradeaus.",
      ),
      t(
        "一次只做一个弯，停稳，再想下一个。这一边先做十个。",
        "One turn at a time: stop, think, then the next. Ten on this side first.",
        "Immer nur eine Kurve: anhalten, überlegen, dann die nächste. Erst zehn auf dieser Seite.",
      ),
      t(
        "选闭着眼都能推坡的缓坡，不要在更陡的地方试。",
        "Use a slope where sideslipping is already easy, not a steeper one.",
        "Nimm einen Hang, auf dem Seitrutschen schon leicht ist, keinen steileren.",
      ),
    ],
    pass: [
      t(
        "连着五个弯都能自己停住",
        "Five turns in a row, each stopped on your own",
        "Fünf Kurven hintereinander, jede selbst angehalten",
      ),
      t(
        "板朝山下的时候没有往后躲",
        "You no longer lean back when the board points downhill",
        "Du weichst nicht mehr nach hinten aus, wenn das Brett talwärts zeigt",
      ),
    ],
    safety: [
      t(
        "转弯前先回头看山上。转起来以后，后刃弯那一侧的背后是盲区。",
        "Look uphill before you turn. Once turning onto your heels, you cannot see behind your back.",
        "Vor der Kurve nach oben schauen. In der Fersenkurve siehst du nicht, was hinter deinem Rücken ist.",
      ),
      t(
        "下面要有一大片空地或平地。",
        "Have a wide, empty area or a flat run-out below you.",
        "Unter dir sollte viel freier Platz oder ein flacher Auslauf sein.",
      ),
    ],
    src: ["CASI", "NZSIA-cturn", "DSLV-blue", "nakaguchi-2002", "moore-tap"],
  },
  {
    id: "turn-toe",
    level: "turn",
    title: t(
      "换刃：后刃到前刃",
      "First turn: heel edge to toe edge",
      "Erste Kurve: Ferse zu Zehen",
    ),
    lead: t(
      "从后刃斜滑出去，板头朝下，再压到前刃上，面朝山上停住。",
      "Traverse on your heel edge, let the nose drop, then press onto your toe edge and stop facing uphill.",
      "Auf der Fersenkante schräg fahren, die Nose talwärts lassen, dann auf die Zehenkante drücken und mit Blick zum Berg anhalten.",
    ),
    parts: [
      {
        scene: "turn_toe",
        steps: [
          {
            id: "cross",
            name: t("后刃斜滑", "Traverse on the heel edge", "Schrägfahrt auf der Fersenkante"),
            text: t(
              "面朝山下，用后刃往{左|右}边斜着滑。",
              "Facing downhill, traverse to your {left|right} on the heel edge.",
              "Mit Blick ins Tal auf der Fersenkante nach {links|rechts} fahren.",
            ),
          },
          {
            id: "look",
            name: t(
              "先看山上，再看弯里",
              "Look uphill, then into the turn",
              "Erst bergauf, dann in die Kurve",
            ),
            text: t(
              "回头看一眼山上，没人下来，再把头转向山下，看要转去的那一边。重心移到{左|右}脚。",
              "Look back up the hill: nobody coming? Then look down the hill and on to the side you will turn to. Move onto your {left|right} foot.",
              "Zurück bergauf schauen: Kommt niemand? Dann talwärts und weiter dorthin, wohin die Kurve geht. Gewicht auf den {linken|rechten} Fuß.",
            ),
          },
          {
            id: "flat",
            name: t("脚尖放平", "Toes down to flat", "Zehen senken, flach"),
            text: t(
              "身体升高一点，{左|右}脚尖放下来，板放平，板头开始朝下。",
              "Rise a little and lower your {left|right} toes until the board is flat and the nose starts to drop.",
              "Etwas aufrichten, die {linken|rechten} Zehen senken, bis das Brett flach liegt und die Nose nach unten geht.",
            ),
          },
          {
            id: "wait",
            name: t("等一下", "Wait", "Abwarten"),
            text: t(
              "板直着朝下时别急着踮脚，等板头过了滚落线。",
              "While the board runs straight, don't rush onto your toes. Wait for the nose to pass the fall line.",
              "Solange das Brett geradeaus läuft, nicht hastig auf die Zehen gehen. Warten, bis die Nose über die Falllinie ist.",
            ),
          },
          {
            id: "edge",
            name: t("膝盖压向前刃", "Press onto the toe edge", "Auf die Zehenkante drücken"),
            text: t(
              "先{左|右}膝，再{右|左}膝，往脚尖方向压，小腿顶住鞋舌，髋跟着过到脚尖这一侧。只蹲下去、髋还留在后刃这边，不算换刃。",
              "{Left|Right} knee first, then the {right|left}: press them over your toes, shins into the tongues, and let your hips follow across to the toe side. Squatting with your hips still over the heel edge is not an edge change.",
              "Erst das {linke|rechte}, dann das {rechte|linke} Knie über die Zehen drücken, Schienbeine an die Zunge, und die Hüfte kommt mit auf die Zehenseite. In die Hocke gehen und die Hüfte über der Fersenkante lassen ist kein Kantenwechsel.",
            ),
          },
          {
            id: "finish",
            name: t("转到面朝山上", "Finish facing uphill", "Bis zum Blick bergauf drehen"),
            text: t(
              "眼睛还是看板头要去的方向。让板转到横在坡上，变成前刃推坡，停住。现在是面朝山上。",
              "Keep looking where the nose is going and let the board come across the hill until you are in a toe-edge sideslip. Stop. You now face uphill.",
              "Weiter dorthin schauen, wohin die Nose fährt, und das Brett quer kommen lassen, bis du auf der Zehenkante rutschst. Anhalten. Jetzt blickst du bergauf.",
            ),
          },
        ],
        mistakes: [
          {
            id: "rush",
            name: t("刃立早了", "Edge too early", "Zu früh aufgekantet"),
            look: t(
              "板头还没朝下就踮脚，山下的前刃咬住雪，人往前扑出去。",
              "You rise onto your toes before the nose points down. The downhill toe edge bites and throws you forward.",
              "Du gehst auf die Zehen, bevor die Nose nach unten zeigt. Die talseitige Zehenkante greift und wirft dich nach vorn.",
            ),
            fix: t(
              "多等半拍。板直着滑一小段是正常的，不是失控。",
              "Wait half a beat longer. Running straight for a moment is normal, not a loss of control.",
              "Einen halben Moment länger warten. Ein kurzes Stück geradeaus ist normal, kein Kontrollverlust.",
            ),
          },
          {
            id: "back",
            name: t("重心靠后", "Leaning back", "Rücklage"),
            look: t(
              "后坐以后板头发飘，前刃压不下去，弯永远转不完。",
              "Sitting back makes the nose float. You cannot press the toe edge and the turn never ends.",
              "In Rücklage schwimmt die Nose, die Zehenkante bekommt keinen Druck, die Kurve hört nicht auf.",
            ),
            fix: t(
              "起弯前先把髋移到前脚上方，再放平。",
              "Move your hips over the front foot before you flatten the board.",
              "Erst die Hüfte über den vorderen Fuß bringen, dann das Brett flach stellen.",
            ),
          },
          {
            id: "waist",
            name: t("弯腰去够雪", "Folding at the waist", "In der Hüfte abknicken"),
            look: t(
              "想压前刃，压下去的却是上身：腿是直的，头朝着雪。前刃吃不住，也看不见弯往哪走。",
              "You mean to press the toe edge, but it is your chest that goes down: legs straight, face to the snow. The edge doesn't hold and you can't see where the turn leads.",
              "Du willst die Zehenkante drücken, aber nach unten geht der Oberkörper: Beine gestreckt, Gesicht zum Schnee. Die Kante hält nicht, und du siehst nicht, wohin die Kurve führt.",
            ),
            fix: t(
              "上身直起来，小腿顶住鞋舌，髋往前送。眼睛看弯的出口，别看板。",
              "Chest up, shins into the tongues, hips forward. Look at the end of the turn, not at the board.",
              "Brust hoch, Schienbeine an die Zunge, Hüfte nach vorn. Schau zum Ende der Kurve, nicht aufs Brett.",
            ),
          },
          {
            id: "twist",
            name: t(
              "髋没过去，甩肩来凑",
              "Turning with your shoulders",
              "Mit den Schultern drehen",
            ),
            look: t(
              "只蹲下去，髋还在后刃这边，重心没过板，这是甩肩的常见原因之一。板迟迟不转，就先往反方向拧肩，再猛地甩回来，板一下转过头，刹不住。",
              "Squatting while your hips stay over the heel edge is one common reason for flinging your shoulders. The board is slow to turn, so you wind up the other way and swing round. The board turns too far and you struggle to stop.",
              "Ein häufiger Grund fürs Herumreißen der Schultern: Du gehst tief, aber die Hüfte bleibt über der Fersenkante. Das Brett dreht kaum, also holst du in die Gegenrichtung aus und reißt die Schultern herum. Das Brett überdreht, und du kannst kaum noch bremsen.",
            ),
            fix: t(
              "{左|右}膝先往脚尖移，髋跟着过板，手稳在板的两头上方。慢慢转，数三下。",
              "Lead with your {left|right} knee toward your toes, let your hips follow across the board and keep your hands still over nose and tail. Turn slowly: count to three.",
              "Das {linke|rechte} Knie führt zu den Zehen, die Hüfte folgt übers Brett, die Hände bleiben ruhig über Nose und Tail. Langsam drehen und bis drei zählen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "和前刃到后刃是同一个顺序：看、放平、等、立刃、转完。",
        "The same order as before: look, flat, wait, edge, finish.",
        "Dieselbe Reihenfolge wie vorher: schauen, flach, warten, kanten, fertig drehen.",
      ),
      t(
        "压的是膝盖和小腿，不是弯腰去够雪。",
        "Press with knees and shins. Don't bend down toward the snow.",
        "Drück mit Knien und Schienbeinen, statt dich zum Schnee zu beugen.",
      ),
      t(
        "转完时是面朝山上的，所以头要继续往前进方向看。",
        "You finish facing uphill, so keep turning your head toward where you travel.",
        "Am Ende schaust du zum Berg, also dreh den Kopf weiter in Fahrtrichtung.",
      ),
    ],
    drill: [
      t(
        "还是一次一个弯，停稳。这一边也做十个。",
        "Again one turn at a time, stopping each time. Ten on this side as well.",
        "Wieder eine Kurve nach der anderen, jedes Mal anhalten. Auch hier zehn.",
      ),
      t(
        "哪边更差，就多练哪边，别只滑顺的那边。",
        "Practise your weaker side more, not the one that feels good.",
        "Übe die schwächere Seite mehr, nicht die, die sich gut anfühlt.",
      ),
      t(
        "请人从侧面拍一个前刃弯。脚踝、髋、肩连起来接近一条斜线，就对了；在腰上折成两段，先回去练前刃推坡。",
        "Have someone film one toe-side turn from the side. Ankles, hips and shoulders close to one slanting line: good. A fold at the waist: go back to the toe-edge sideslip first.",
        "Lass eine Zehenkurve von der Seite filmen. Knöchel, Hüfte und Schultern fast auf einer schrägen Linie: gut. Ein Knick in der Hüfte: erst zurück zum Seitrutschen auf der Zehenkante.",
      ),
    ],
    pass: [
      t(
        "两个方向的弯都能做，也都能停住",
        "You can turn both ways and stop after each",
        "Du kannst in beide Richtungen drehen und danach anhalten",
      ),
      t(
        "说得出为什么要等板头过了滚落线",
        "You can explain why you wait for the nose to pass the fall line",
        "Du kannst erklären, warum du wartest, bis die Nose über die Falllinie ist",
      ),
    ],
    safety: [
      t(
        "转弯占的地方比落叶飘大，先确认左右和山上都空着。",
        "A turn needs more room than a falling leaf. Check that both sides and the hill above are clear.",
        "Eine Kurve braucht mehr Platz als das fallende Blatt. Prüf, ob beide Seiten und der Hang über dir frei sind.",
      ),
    ],
    src: ["CASI", "NZSIA-cturn", "DSLV-blue", "moore-tap"],
  },
  {
    id: "edge-catch",
    level: "turn",
    title: t("反刃：怎么躲开", "Caught edges: how to avoid them", "Verkanten vermeiden"),
    lead: t(
      "反刃（卡刃，edge catch）不是运气不好，是一条能记住的规律。",
      "A caught edge is not bad luck. It follows one rule, and you can learn it.",
      "Verkanten ist kein Pech. Es folgt einer Regel, und die kannst du dir merken.",
    ),
    parts: [
      {
        scene: "slip_toe",
        name: t("前刃时反刃", "From the toe edge", "Von der Zehenkante"),
        steps: [
          {
            id: "stand",
            name: t("脚跟抬着", "Heels up", "Fersen hoch"),
            text: t(
              "板横着往身后滑，山下是后刃，它必须离开雪面。",
              "The board slides sideways behind you. The heel edge is downhill, so it has to stay off the snow.",
              "Das Brett rutscht seitlich hinter dir. Talseitig ist die Fersenkante, sie muss vom Schnee weg bleiben.",
            ),
          },
          {
            id: "ease",
            name: t("只放一点", "Release a little", "Nur wenig nachgeben"),
            text: t(
              "想快就少立一点刃，永远留着几度。",
              "Want to go faster? Reduce the angle, but always keep a few degrees.",
              "Schneller? Den Winkel verkleinern, aber immer ein paar Grad behalten.",
            ),
          },
          {
            id: "press",
            name: t("不对劲就压膝", "Feels wrong? Press", "Komisches Gefühl? Drücken"),
            text: t(
              "一感觉板发飘，马上压膝盖，把前刃立回去。",
              "The moment the board feels loose, press your knees and bring the toe edge back.",
              "Sobald sich das Brett schwammig anfühlt, Knie drücken und die Zehenkante zurückholen.",
            ),
          },
          {
            id: "stop",
            name: t("停稳再说", "Stop first", "Erst anhalten"),
            text: t(
              "停住，重新站好，再继续。",
              "Stop, find your stance, then go on.",
              "Anhalten, Haltung finden, dann weiter.",
            ),
          },
        ],
        mistakes: [
          {
            id: "flat",
            name: t(
              "后刃碰雪，往后拍",
              "Heel edge touches, slammed backwards",
              "Fersenkante greift, Sturz nach hinten",
            ),
            look: t(
              "看右上角的脚下特写：脚跟那侧在山下，一碰到雪，板停、人不停，后脑勺先到。",
              "Watch the foot in the little window: the heel side is downhill. When it touches, the board stops and you don't, and your head arrives first.",
              "Achte auf den Fuß im kleinen Fenster: Die Fersenseite liegt talwärts. Berührt sie den Schnee, stoppt das Brett, du nicht, und dein Kopf ist zuerst unten.",
            ),
            fix: t(
              "脚跟永远留几度。来不及了就收下巴、抱胸，别往后伸手。",
              "Keep your heels a few degrees up, always. If it is too late, tuck your chin and hug your chest; never reach back.",
              "Fersen immer ein paar Grad oben lassen. Ist es zu spät: Kinn zur Brust, Arme an den Körper, nie nach hinten greifen.",
            ),
          },
        ],
      },
      {
        scene: "slip_heel",
        name: t("后刃时反刃", "From the heel edge", "Von der Fersenkante"),
        steps: [
          {
            id: "stand",
            name: t("脚尖抬着", "Toes up", "Zehen hoch"),
            text: t(
              "面朝山下，山下是前刃，脚尖那侧必须离开雪面。",
              "Facing downhill, the toe edge is below you, so the toe side stays off the snow.",
              "Mit Blick ins Tal liegt die Zehenkante unten, also bleibt die Zehenseite vom Schnee weg.",
            ),
          },
          {
            id: "ease",
            name: t("只放一点", "Release a little", "Nur wenig nachgeben"),
            text: t(
              "脚尖放低是为了滑，不是为了放平。",
              "Lower your toes to slide, not to go flat.",
              "Die Zehen senkst du zum Rutschen, nicht zum Flachstellen.",
            ),
          },
          {
            id: "press",
            name: t("不对劲就勾脚尖", "Feels wrong? Toes up", "Komisches Gefühl? Zehen hoch"),
            text: t(
              "先勾脚尖再想别的。",
              "Toes up first, think later.",
              "Erst die Zehen hoch, dann nachdenken.",
            ),
          },
          {
            id: "stop",
            name: t("停稳再说", "Stop first", "Erst anhalten"),
            text: t(
              "停住，重新站好，再继续。",
              "Stop, find your stance, then go on.",
              "Anhalten, Haltung finden, dann weiter.",
            ),
          },
        ],
        mistakes: [
          {
            id: "flat",
            name: t(
              "前刃碰雪，往前扑",
              "Toe edge touches, thrown forward",
              "Zehenkante greift, Sturz nach vorn",
            ),
            look: t(
              "脚尖那侧在山下，一碰到雪，人就往山下扑出去。",
              "The toe side is downhill. When it touches, you are thrown down the hill.",
              "Die Zehenseite liegt talwärts. Berührt sie den Schnee, wirft es dich den Hang hinunter.",
            ),
            fix: t(
              "脚尖永远留几度。扑出去时弯膝、握拳、前臂着地。",
              "Keep your toes a few degrees up. If you do go, bend your knees, make fists and land on your forearms.",
              "Zehen immer ein paar Grad oben lassen. Wenn es dich wirft: Knie beugen, Fäuste machen, auf den Unterarmen landen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "规律只有一句：板横着滑的时候，山下那条刃不能碰雪。",
        "There is one rule: while the board slides sideways, the downhill edge must not touch the snow.",
        "Es gibt nur eine Regel: Solange das Brett seitlich rutscht, darf die Talkante den Schnee nicht berühren.",
      ),
      t(
        "板顺着自己的方向跑时很难反刃；稍微一横着漂，漂过去那一侧的刃就可能挂住（在坡上就是山下那条刃）。所以越是平地越要留意。",
        "A board running straight along its own length hardly ever catches. The moment it drifts sideways, the edge on the side it is drifting toward can bite (on a slope, the downhill edge), so stay alert, especially on flat ground.",
        "Ein Brett, das genau in Längsrichtung läuft, verkantet kaum. Sobald es seitlich driftet, kann die Kante auf der Seite greifen, zu der es driftet (am Hang die Talkante), also gerade im Flachen aufmerksam bleiben.",
      ),
      t(
        "所以换刃的时机是板头朝山下、顺着自己的方向跑的那一刻。",
        "So the moment to change edges is when the nose points downhill and the board runs along its own length.",
        "Der richtige Moment für den Kantenwechsel ist also, wenn die Nose talwärts zeigt und das Brett in Längsrichtung läuft.",
      ),
    ],
    blocks: [
      {
        title: t("最容易反刃的四个时候", "Four moments when it happens", "Vier typische Momente"),
        rows: [
          {
            head: t("缓坡和平路", "Gentle and flat ground", "Flache Stellen"),
            body: t(
              "坡越缓，山下那条刃离雪越近，脚踝稍一松就碰上。越平越要想着留几度，或者干脆让板直着走。",
              "The gentler the slope, the less room there is before the lower edge touches. Keep a few degrees, or let the board run straight.",
              "Je flacher der Hang, desto weniger Spielraum hat die Talkante. Ein paar Grad behalten oder das Brett geradeaus laufen lassen.",
            ),
          },
          {
            head: t("换刃太早", "Changing edges too early", "Zu früher Kantenwechsel"),
            body: t(
              "板还横着，新刃就下去了。",
              "The board is still across the hill when the new edge goes down.",
              "Das Brett steht noch quer, die neue Kante ist schon unten.",
            ),
          },
          {
            head: t("换刃太晚", "Changing edges too late", "Zu später Kantenwechsel"),
            body: t(
              "板已经转过去了，旧刃还压着，它变成了山下那条。",
              "The board has already come round while you still stand on the old edge, which is now the downhill one.",
              "Das Brett ist schon herum, du stehst aber noch auf der alten Kante, und die liegt jetzt talseitig.",
            ),
          },
          {
            head: t("累了、走神", "Tired or distracted", "Müde oder abgelenkt"),
            body: t(
              "停下来看风景、快到缆车站时最容易放松脚踝。",
              "Ankles go slack when you admire the view or roll up to the lift.",
              "Beim Blick in die Landschaft oder kurz vor dem Lift werden die Sprunggelenke schlaff.",
            ),
          },
        ],
      },
    ],
    drill: [
      t(
        "站着不动，慢慢把刃放到快平，再立回去，记住“快到了”的感觉。",
        "Standing still, ease the edge until it is almost flat, then bring it back. Learn what “almost” feels like.",
        "Im Stehen die Kante fast flach stellen und wieder aufkanten. Merk dir, wie sich „fast“ anfühlt.",
      ),
      t(
        "用很慢的速度推坡，全程保持同一个小角度。",
        "Sideslip very slowly and hold one small angle the whole way.",
        "Sehr langsam seitrutschen und durchgehend denselben kleinen Winkel halten.",
      ),
    ],
    pass: [
      t(
        "随时说得出哪条刃在山下",
        "At any moment you can say which edge is downhill",
        "Du weißt jederzeit, welche Kante talseitig ist",
      ),
      t(
        "慢速推坡时能一直留着几度",
        "You keep a few degrees even when slipping slowly",
        "Du behältst auch beim langsamen Rutschen ein paar Grad",
      ),
    ],
    safety: [
      t(
        "红边画面是错误示范，专门用来认出它，不要照着练。",
        "Pictures with a red frame show the mistake so you can recognise it. Never practise it.",
        "Bilder mit rotem Rahmen zeigen den Fehler, damit du ihn erkennst. Bitte nicht nachmachen.",
      ),
      t(
        "反刃摔完别急着起来。脖子疼、手脚发麻或没力：别动，叫救援。手腕很疼或变形：别活动它，去看医生。撞了头：当天停。",
        "Don't jump up after a caught edge. Neck pain, tingling or weakness: stay still and call for help. A wrist that hurts badly or looks bent: don't try it out, get it seen. Hit your head? Stop for the day.",
        "Nach einem Verkanter nicht aufspringen. Nackenschmerzen, Kribbeln oder Schwäche: liegen bleiben, Hilfe rufen. Starke Schmerzen oder Fehlstellung am Handgelenk: nicht bewegen, zum Arzt. Kopf gestoßen: Schluss für heute.",
      ),
    ],
    src: ["nakaguchi-2002", "NZSIA-heel", "NZSIA-toe", "DSLV-blue", "CASI", "selector-edge"],
  },
  {
    id: "link",
    level: "turn",
    title: t("连续转弯", "Linking turns", "Kurven verbinden"),
    lead: t(
      "一个弯的结尾，就是下一个弯的开头。连起来，就算会滑单板了。",
      "The end of one turn is the start of the next. Link them and you can snowboard.",
      "Das Ende der einen Kurve ist der Anfang der nächsten. Verbinde sie, und du kannst snowboarden.",
    ),
    parts: [
      {
        scene: "link",
        steps: [
          {
            id: "rise",
            name: t("升起来，放平", "Rise, go flat", "Aufrichten, flach stellen"),
            text: t(
              "弯快结束时腿伸开一点，人升高，板自然变平，板头开始往下掉。",
              "As a turn ends, stretch your legs a little. You rise, the board goes flat and the nose starts to drop.",
              "Am Ende der Kurve die Beine etwas strecken. Du kommst hoch, das Brett wird flach, die Nose geht nach unten.",
            ),
          },
          {
            id: "toe",
            name: t("压前刃，转过去", "Press the toe edge", "Zehenkante drücken"),
            text: t(
              "过了滚落线再压膝盖，慢慢蹲低，让弯转圆。",
              "Past the fall line, press your knees and sink slowly to round out the turn.",
              "Nach der Falllinie die Knie drücken und langsam tiefer gehen, damit die Kurve rund wird.",
            ),
          },
          {
            id: "cross",
            name: t(
              "横穿一小段，再升起来",
              "Cross a little, rise again",
              "Kurz queren, wieder hoch",
            ),
            text: t(
              "觉得快就多横一会儿，速度下来了再开始下一个弯。",
              "Going fast? Stay across the hill a little longer and start the next turn once you have slowed.",
              "Zu schnell? Etwas länger queren und die nächste Kurve erst beginnen, wenn du langsamer bist.",
            ),
          },
          {
            id: "heel",
            name: t("坐后刃，转回来", "Sit onto the heel edge", "Auf die Fersenkante setzen"),
            text: t(
              "同样等过了滚落线，再往后坐，转到横着。",
              "Again wait for the fall line, then sit back and bring the board across.",
              "Wieder die Falllinie abwarten, dann hinsetzen und das Brett quer bringen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "straight",
            name: t("弯没转完就换", "Turns cut short", "Kurven nicht zu Ende gefahren"),
            look: t(
              "板头一直差不多朝着山下，每个弯都在加速，几个弯以后就收不住了。",
              "The nose never really leaves the fall line. Every turn adds speed, and after a few you cannot hold it.",
              "Die Nose bleibt fast in der Falllinie. Jede Kurve macht dich schneller, bis du es nicht mehr halten kannst.",
            ),
            fix: t(
              "把板转到横在坡上再起下一个弯。速度是靠转圆来管的，不是靠刹。",
              "Bring the board across the hill before you start the next turn. Round turns control speed, not braking.",
              "Bring das Brett quer zum Hang, bevor die nächste Kurve kommt. Das Tempo regelst du mit runden Kurven, nicht mit Bremsen.",
            ),
          },
          {
            id: "stiff",
            name: t("腿一直是直的", "Legs stay straight", "Beine bleiben gestreckt"),
            look: t(
              "人不升也不降，换刃时没有轻的那一下，板显得很笨。",
              "You neither rise nor sink, so the board is never light at the edge change and feels heavy.",
              "Du gehst weder hoch noch tief, das Brett wird beim Kantenwechsel nie leicht und fühlt sich träge an.",
            ),
            fix: t(
              "嘴里念“高、低、高、低”：换刃时高，弯里面低。",
              "Say “tall, low, tall, low”: tall as you change edges, low in the turn.",
              "Sag „hoch, tief, hoch, tief“: hoch beim Kantenwechsel, tief in der Kurve.",
            ),
          },
          {
            id: "twist",
            name: t(
              "每个弯都甩肩膀",
              "Shoulders swinging every turn",
              "Schultern schwingen in jeder Kurve",
            ),
            look: t(
              "上身来回拧，板总是慢半拍，弯又急又短。",
              "The upper body winds back and forth, the board lags behind and the turns get jerky.",
              "Der Oberkörper dreht hin und her, das Brett hinkt hinterher, die Kurven werden ruckig.",
            ),
            fix: t(
              "想象两只手端着一个托盘，托盘不晃。",
              "Imagine carrying a tray in both hands. The tray stays level.",
              "Stell dir vor, du trägst ein Tablett. Es bleibt ruhig.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "节奏是高、低、高、低：换刃时站高，弯里面蹲低。这是刚学连弯的节奏；坡再陡些，也可以换刃时蹲低，见“陡一点的坡”。",
        "The rhythm is tall, low, tall, low: tall at the edge change, low in the turn. That is the rhythm of your first linked turns; on steeper ground you can go low at the change instead, see “Steeper slopes”.",
        "Der Rhythmus ist hoch, tief, hoch, tief: hoch beim Kantenwechsel, tief in der Kurve. Das ist der Rhythmus der ersten verbundenen Kurven; im Steileren kannst du beim Wechsel auch tief gehen, siehe „Steilere Hänge“.",
      ),
      t(
        "每个弯都转到横着，再开始下一个。",
        "Finish every turn across the hill before you start the next.",
        "Jede Kurve quer zum Hang beenden, dann erst die nächste beginnen.",
      ),
      t(
        "眼睛永远看下一个弯，不看板。",
        "Always look at the next turn, never at the board.",
        "Schau immer zur nächsten Kurve, nie aufs Brett.",
      ),
      t(
        "快了就把弯画大画圆，多横一会儿。",
        "Too fast? Make the turn bigger and rounder and stay across longer.",
        "Zu schnell? Größere, rundere Kurven fahren und länger queren.",
      ),
    ],
    drill: [
      t(
        "两个弯一组：左一个，右一个，停。五组。",
        "In pairs: one each way, then stop. Five times.",
        "Immer zwei: eine je Seite, dann anhalten. Fünfmal.",
      ),
      t(
        "再加到四个一组，中间的横穿一次比一次短。",
        "Then four in a row, with a shorter traverse between them each time.",
        "Dann vier am Stück, die Querfahrt dazwischen jedes Mal kürzer.",
      ),
      t(
        "最后整段坡不停，每个弯数一样的拍子。",
        "Finally the whole slope without stopping, every turn to the same count.",
        "Zum Schluss den ganzen Hang ohne Pause, jede Kurve im gleichen Takt.",
      ),
    ],
    pass: [
      t(
        "绿道或最缓的蓝道上，连着十个弯，速度不越来越快",
        "Ten linked turns on a green or very easy blue without speeding up",
        "Zehn verbundene Kurven auf einer grünen oder ganz leichten blauen Piste, ohne schneller zu werden",
      ),
      t(
        "随时能在一个弯里停下来",
        "You can stop within any turn",
        "Du kannst in jeder Kurve anhalten",
      ),
    ],
    safety: [
      t(
        "连着转的时候会忘了看山上。每停一次，先看再起步。",
        "When turns flow, you forget to look uphill. Look every time you set off again.",
        "Im Fluss vergisst man, nach oben zu schauen. Vor jedem Losfahren erst schauen.",
      ),
      t(
        "大腿发抖就收工，累的时候最容易反刃。",
        "Thighs shaking? Call it a day. A tired ankle lets the edge drop.",
        "Zittern die Oberschenkel, ist Feierabend. Müde Sprunggelenke lassen die Kante sinken.",
      ),
    ],
    src: ["CASI", "NZSIA-link", "DSLV-blue"],
  },
];
