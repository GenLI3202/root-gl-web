import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const TURN_STORY: Record<string, LessonStory<SnowKindId>> = {
  glide: {
    why: {
      kind: "stand",
      works: { scene: "glide", beat: "flat" },
      text: t(
        "换刃时，板头朝山下的那一小段最容易慌，低头一看板就滑偏。先在缓坡上把直滑练稳。",
        "Mid-turn, nose downhill, is where people freeze. Practise running straight on a gentle slope.",
        "Mitten in der Kurve, Nose im Tal, erstarren viele. Üb das Geradeausfahren am sanften Hang.",
      ),
      told: [
        t("换刃的中间，板要放平直滑", "Mid-turn, the board runs flat and straight", "Mitten in der Kurve läuft das Brett flach"),
        t("低头盯着板，滑偏了也没发觉", "Eyes on the board, you miss it going skew", "Blick aufs Brett: Es läuft unbemerkt schief"),
        t("后刃一卡，人就摔出去", "The heel edge catches, and you’re thrown", "Die Ferse verkantet, und es wirft dich"),
        t("板头对准滑的方向，再踩平", "Nose where you’re going, then flat", "Nose in Fahrtrichtung, dann flach"),
        t("板转横，两脚勾脚尖停住", "Bring it across, toes up, and stop", "Quer stellen, Zehen hoch, Halt"),
      ],
      sure: t("放平直滑十米，站高蹲低，板都不歪。", "Ten metres flat and straight, tall or low, and no wobble.", "Zehn Meter flach geradeaus, groß oder klein, ohne Wackeln."),
      helps: t("每次换刃，中间都是它", "the middle of every turn", "die Mitte jeder Kurve"),
      when: t(
        "会用后刃停住就可以练。选最缓的一段，下面是平地，最好微微往上，让板自己停。会换刃以后也值得常回来练。",
        "Start once you can stop on your heel edge. Take the gentlest stretch with a flat or slightly rising run-out, so the board stops by itself. Come back to it often, even when you can turn.",
        "Sobald du auf der Fersenkante anhalten kannst. Nimm das sanfteste Stück mit flachem oder leicht ansteigendem Auslauf, damit das Brett von selbst hält. Komm oft darauf zurück, auch wenn du schon Kurven fährst.",
      ),
      after: {
        lesson: "straight",
        text: t("单脚直滑时，后脚随时能拖雪刹车。这回两脚都绑上，要靠立刃停下来。", "On one foot you could always drag the other to brake. Now both are strapped in, and it is the edge that stops you.", "Mit einem Fuß konntest du immer mit dem anderen bremsen. Jetzt sind beide fest, und die Kante hält dich an."),
      },
      care: t("只在缓坡上直滑，下面要平", "Gentle slopes only, flat run-out", "Nur sanfter Hang, flacher Auslauf"),
    },
    captions: {
      glide: {
        steps: {
          drop: t("髋移到{左|右}脚，脚尖放下，板头朝山下。", "Hips over your {left|right} foot, toes down: the nose drops.", "Hüfte über den {linken|rechten} Fuß, Zehen senken: Nose talwärts."),
          flat: t("整个鞋底踩平，两脚一样重，看远处。", "Soles flat, weight even, eyes far ahead.", "Sohlen flach, Gewicht gleich verteilt, Blick weit voraus."),
          play: t("慢慢站高，再蹲低，板一直平着走。", "Slowly tall, then low. The board stays flat and straight.", "Langsam groß, dann klein. Das Brett bleibt flach und gerade."),
          brake: t("看向脚跟那侧，板横过来就勾脚尖，停。", "Look to your heel side. As it comes across, toes up and stop.", "Blick zur Fersenseite. Kommt es quer, Zehen hoch, anhalten."),
        },
        slips: {
          drift: [
            t("低头看板，板歪了没发觉，后刃卡住。", "Eyes down, you miss the board going skew. The heel edge bites.", "Blick nach unten, das Brett läuft schief, die Ferse verkantet."),
            t("板头对准去的方向才放平，眼睛看前面。", "Flat only while the nose points where you go. Eyes ahead.", "Nur flach, wenn die Nose in Fahrtrichtung zeigt. Blick voraus."),
          ],
          back: [
            t("怕快往后躲，板头乱晃，越滑越快。", "You lean away from the speed: the nose wanders, you speed up.", "Du weichst zurück: Die Nose schlingert, du wirst schneller."),
            t("膝盖松开，{左|右}脚踩实，回到板中间。", "Loosen your knees, press your {left|right} foot, back to centre.", "Knie locker, {linken|rechten} Fuß belasten, zurück zur Mitte."),
          ],
        },
      },
    },
  },
  "turn-heel": {
    why: {
      kind: "steer",
      works: { scene: "turn_heel", beat: "edge" },
      text: t(
        "换后刃，板头往下转，人也跟着倾。往后一靠，前脚轻了，板头咬不住雪，板就不转。",
        "Move with the nose as it turns downhill. Lean back, and there is too little weight up front to turn.",
        "Folge der Nose talwärts. Lehnst du dich zurück, fehlt vorn der Druck, und das Brett dreht nicht.",
      ),
      told: [
        t("换刃时，板头得先转向山下", "First, let the nose turn downhill", "Dazu muss die Nose erst ins Tal"),
        t("板头往下，人却往后靠", "The nose drops, and you lean back", "Die Nose sinkt, du lehnst dich zurück"),
        t("前脚一轻，板不转，直冲", "Front foot light? It won’t turn", "Vorn fehlt Druck: Das Brett dreht nicht"),
        t("顺着板长看，人和板垂直", "Seen along the board, stay at 90° to it", "In Längsrichtung senkrecht zum Brett"),
        t("过滚落线，小腿肚压高背", "Past the fall line, calf to highback", "Nach der Falllinie Wade ans Highback"),
      ],
      sure: t("连着五个弯，每个都能自己停住。", "Five turns in a row, and you stop by yourself after each.", "Fünf Kurven am Stück, und nach jeder hältst du selbst an."),
      helps: t("落叶飘熟了，想真的转弯", "ready to really turn", "bereit für richtige Kurven"),
      when: t(
        "两条刃都能飘、能停、能横穿以后再学。选一段闭着眼都能推下来的缓坡，下面要有一大片平地。",
        "Once you can drift, stop and cross the slope on both edges. Choose a gentle slope that you could slip down with your eyes shut, with plenty of flat ground below.",
        "Wenn du auf beiden Kanten driften, anhalten und queren kannst. Nimm einen sanften Hang, den du blind hinunterrutschen könntest, mit viel flachem Auslauf.",
      ),
      after: {
        lesson: "traverse",
        text: t("花瓣弯里，板头探下去又拉回来，一直是同一条刃。这回不拉回来，换到另一条刃上。", "In the garland the nose dipped and came back on the same edge. This time it does not come back: past the fall line you change to the other edge.", "In der Girlande sank die Nose und kam auf derselben Kante zurück. Diesmal kommt sie nicht zurück: Nach der Falllinie wechselst du auf die andere Kante."),
      },
      care: t("转之前先看山上，背后是盲区", "Look uphill first: you are blind behind", "Erst bergauf schauen: hinten bist du blind"),
    },
    captions: {
      turn_heel: {
        steps: {
          cross: t("面朝山上，前刃往{左|右}边慢慢斜滑。", "Facing uphill, cross slowly to the {left|right} on your toe edge.", "Blick bergauf, langsam auf den Zehen nach {links|rechts} queren."),
          look: t("山上没人，再看山下，重心到{左|右}脚。", "Clear above? Look down, weight on your {left|right} foot.", "Oben frei? Blick ins Tal, Gewicht auf den {linken|rechten} Fuß."),
          flat: t("人站高一点，{左|右}脚跟放下，板就平了。", "Rise a little, {left|right} heel down, and the board goes flat.", "Etwas hoch, {linke|rechte} Ferse senken, das Brett wird flach."),
          wait: t("踩实{左|右}脚，跟着板头往下倾，等它过线。", "Weight on your {left|right} foot, tip with the nose, and wait.", "{Links|Rechts} belasten, der Nose folgen, Falllinie abwarten."),
          edge: t("过了滚落线，勾{左|右}脚尖，再勾{右|左}脚尖。", "Past the fall line: {left|right} toes up, then {right|left}, and sit.", "Nach der Falllinie: {linke|rechte} Zehen hoch, dann {rechte|linke}, setzen."),
          finish: t("看着要去的方向，板横过来，停住。", "Look where you are going, let it come across, and stop.", "Schau, wohin du fährst, lass es quer kommen und halt an."),
        },
        slips: {
          rush: [
            t("板还横着就坐，后刃卡住，人往后拍。", "You sit while it is still across: it catches, you slam back.", "Du setzt dich zu früh, die Kante hakt, du fällst rücklings."),
            t("心里念：平、等、等、坐。", "Say it to yourself: flat, wait, wait, sit.", "Sag dir vor: flach, warten, warten, setzen."),
          ],
          back: [
            t("板头往下掉，人却往后靠，板就不转。", "The nose drops, you lean back, and the board won’t turn.", "Die Nose sinkt, du lehnst dich zurück, das Brett dreht nicht."),
            t("跟着板头倾。顺着板长看，人和板垂直。", "Follow the nose. Stay at 90° to the board along its length.", "Folge der Nose. Bleib in Längsrichtung senkrecht zum Brett."),
          ],
          waist: [
            t("腰折下去，腿是直的，后刃一路打滑。", "Bent at the waist on straight legs, the edge skids.", "Hüfte geknickt, Beine gerade: Die Kante rattert weg."),
            t("胸口抬起来，弯的是膝盖。", "Chest up. It is the knees that bend.", "Brust hoch. Gebeugt werden die Knie."),
          ],
        },
      },
    },
  },
  "turn-toe": {
    why: {
      kind: "steer",
      works: { scene: "turn_toe", beat: "edge" },
      text: t(
        "换前刃，髋要过到脚尖那边。光蹲下去，髋还在后刃这边，是甩肩的常见原因之一。",
        "Your hips have to cross to the toe side. If they stay back, you may end up flinging your shoulders.",
        "Die Hüfte muss auf die Zehenseite. Bleibt sie hinten, reißt du leicht die Schultern herum.",
      ),
      told: [
        t("换前刃，髋要过到脚尖这侧", "Move your hips across to the toe side", "Die Hüfte muss auf die Zehenseite"),
        t("只顾蹲，髋还在后刃这边", "You squat, hips still over the heel edge", "Du gehst tief, die Hüfte bleibt hinten"),
        t("板不转就甩肩，转过了头", "So you fling your shoulders: too far", "Du reißt die Schultern herum: zu weit"),
        t("{左|右}膝先过去，髋跟着过板", "{Left|Right} knee leads, hips follow across", "{Linkes|Rechtes} Knie führt, Hüfte folgt"),
        t("过滚落线，小腿顶鞋舌", "Past the fall line, shin to boot tongue", "Nach der Falllinie Schienbein zur Zunge"),
      ],
      sure: t("两个方向都能转，也都能停住。", "You can turn both ways, and stop after either.", "Du fährst Kurven in beide Richtungen und hältst nach jeder an."),
      helps: t("另一边的弯", "the turn to the other side", "die Kurve zur anderen Seite"),
      when: t(
        "会朝一边转了，再练另一边。两边都会，才能把弯连起来。哪边不顺就多练哪边。",
        "Once you can turn one way you need the other, or every turn ends in a stop. Practise your weaker side more.",
        "Kannst du eine Richtung, brauchst du auch die andere, sonst endet jede Kurve mit einem Halt. Üb die schwächere Seite öfter.",
      ),
      after: {
        lesson: "turn-heel",
        text: t("顺序一样：看、放平、等、立刃、转完。只是最后压膝盖，转完面朝山上。", "The order is exactly the same: look, flat, wait, edge, finish. The difference is that you press your knees at the end and finish facing uphill.", "Die Reihenfolge ist dieselbe: schauen, flach, warten, kanten, beenden. Nur drückst du am Ende die Knie und schaust danach bergauf."),
      },
      care: t("转弯占地方大，先看四周", "Turns need room: look all round first", "Kurven brauchen Platz: erst umschauen"),
    },
    captions: {
      turn_toe: {
        steps: {
          cross: t("面朝山下，后刃往{左|右}边斜着滑。", "Facing downhill, cross to the {left|right} on your heel edge.", "Blick ins Tal, auf den Fersen nach {links|rechts} queren."),
          look: t("回头看山上，再看弯里，重心到{左|右}脚。", "Look back uphill, then into the turn, weight {left|right}.", "Zurück bergauf schauen, dann in die Kurve, Gewicht {links|rechts}."),
          flat: t("人站高一点，{左|右}脚尖放平，板头朝下。", "Rise a little, {left|right} toes flat, and the nose drops.", "Etwas hoch, {linke|rechte} Zehen flach, die Nose sinkt."),
          wait: t("别急着踮脚，等板头过了滚落线。", "Wait until the nose passes the fall line before edging.", "Warte mit dem Aufkanten, bis die Nose die Falllinie passiert."),
          edge: t("{左|右}膝往脚尖压，{右|左}膝跟上，髋过板。", "{Left|Right} knee over toes, then the {right|left}. Hips follow.", "{Linkes|Rechtes} Knie zu den Zehen, dann das {rechte|linke}, Hüfte folgt."),
          finish: t("眼睛看着前进方向，板转横了就停。", "Look where you’re going and stop as the board comes across.", "Schau in Fahrtrichtung, bis du bergauf stehst, und halt an."),
        },
        slips: {
          rush: [
            t("板头还没朝下就踮脚，人往前扑出去。", "On your toes too early, it catches and throws you forward.", "Zu früh auf den Zehen: Es hakt und wirft dich nach vorn."),
            t("多等半拍。直着滑一小段是正常的。", "Wait half a beat more. Running straight for a bit is normal.", "Wart einen halben Takt. Ein Stück geradeaus ist normal."),
          ],
          back: [
            t("人往后坐，前刃压不住，弯转不完。", "Sitting back, you cannot press the edge or end the turn.", "Du sitzt hinten, die Kante greift nicht, die Kurve endet nie."),
            t("先把髋移到前脚上方，再放平。", "Move your hips over the front foot, then go flat.", "Erst die Hüfte über den vorderen Fuß, dann flach stellen."),
          ],
          waist: [
            t("弯腰去够雪，腿却是直的，前刃吃不住。", "You fold down with straight legs, and the edge does not hold.", "Du knickst mit geraden Beinen ab, und die Kante hält nicht."),
            t("上身直起来，小腿压鞋舌，髋往前送。", "Chest up, shins into the tongues, hips forward.", "Brust hoch, Schienbeine an die Zunge, Hüfte vor."),
          ],
          twist: [
            t("光蹲，髋还在后刃这边，容易甩肩。", "If your hips stay back, you may fling your shoulders.", "Bleibt die Hüfte hinten, reißt du leicht die Schultern herum."),
            t("{左|右}膝往脚尖移，髋跟着过板，手放稳。", "Lead with your {left|right} knee. Hips follow, hands stay still.", "{Linkes|Rechtes} Knie führt, Hüfte folgt, Hände bleiben ruhig."),
          ],
        },
      },
    },
  },
  "edge-catch": {
    why: {
      kind: "safe",
      works: { scene: "slip_toe", beat: "press" },
      text: t(
        "好好地横着滑，突然就被拍在地上，看着像运气不好。其实是山下那条刃碰了雪，板停了，人没停。",
        "Slammed down out of nowhere? Not bad luck: your downhill edge touched. The board stopped, you didn’t.",
        "Plötzlich hingeschlagen? Kein Pech: Die Talkante hat berührt. Das Brett stand, du nicht.",
      ),
      told: [
        t("板横着滑，山下那条刃抬着", "Sliding sideways, the downhill edge is up", "Quer rutschend ist die Talkante oben"),
        t("脚踝一松，山下的刃碰到雪", "An ankle goes soft, the low edge touches", "Knöchel locker: Die Talkante berührt"),
        t("板突然停住，人还在往后倒", "The board stops dead, and you keep going", "Das Brett steht, und du kippst weiter"),
        t("山下那条刃，别让它碰雪", "Never let that downhill edge touch", "Lass die Talkante nie den Schnee berühren"),
      ],
      sure: t("随时说得出，哪条刃在山下。", "At any moment you can say which edge is downhill.", "Du weißt jederzeit, welche Kante talseitig ist."),
      helps: t("缓坡、平路上最常见", "most often where it is nearly flat", "am häufigsten, wo es fast flach ist"),
      when: t(
        "越平的地方越容易：山下那条刃离雪很近，脚踝一松就碰上。板横着漂的时候最危险。",
        "The flatter it is, the easier it happens: on a gentle slope the downhill edge is close to the snow, and one lazy ankle is enough. It is worst when the board drifts sideways.",
        "Je flacher, desto leichter passiert es: Am sanften Hang ist die talseitige Kante nah am Schnee, ein lockerer Knöchel genügt. Am gefährlichsten ist es, wenn das Brett quer treibt.",
      ),
      after: {
        lesson: "turn-toe",
        text: t("换刃时那下“等一等”，就是在躲它。平路上也一样要躲。", "You can turn both ways, and the wait before each new edge was there to avoid this. Here is the reason behind it, and it holds on the flat as well.", "Du fährst Kurven nach beiden Seiten, und das Warten vor der neuen Kante sollte genau das verhindern. Hier ist der Grund dafür, er gilt auch im Flachen."),
      },
      care: t("摔完别急着起来，先看脖子和手", "Do not jump up: check neck and hands", "Nicht gleich aufstehen: Nacken, Hände prüfen"),
    },
    captions: {
      slip_toe: {
        steps: {
          stand: t("往身后滑，后刃在山下，脚跟抬着。", "You slide backwards: the heel edge is downhill. Keep it up.", "Du rutschst rückwärts: Die Fersenkante ist im Tal. Hoch damit."),
          ease: t("想快就少立一点，总要留几度。", "To go faster, tilt it less, but always keep a few degrees.", "Schneller? Weniger aufkanten, aber ein paar Grad bleiben."),
          press: t("一觉得板发飘，马上压膝盖。", "The moment it feels loose, press your knees.", "Sobald es sich schwammig anfühlt, Knie drücken."),
          stop: t("停住，站好了再走。", "Stop. Stand well, then go on.", "Anhalten. Richtig hinstellen, dann weiter."),
        },
        slips: {
          flat: [
            t("后刃一碰雪，板停了，人往后摔。", "The heel edge catches and you fall backwards.", "Die Fersenkante verkantet und du stürzt nach hinten."),
            t("脚跟抬一点，要摔就收下巴、抱胸。", "Keep the heels up a little. Too late? Tuck your chin.", "Fersen immer etwas hoch. Zu spät? Kinn zur Brust."),
          ],
        },
        cures: { flat: "fall" },
      },
      slip_heel: {
        steps: {
          stand: t("面朝山下，前刃在山下，脚尖抬着。", "Facing downhill, the toe edge is below you. Keep it up.", "Blick ins Tal: Die Zehenkante ist unten. Hoch damit."),
          ease: t("脚尖放低是为了滑，不要放平。", "Lower your toes to slide, never until flat.", "Senk die Zehen zum Rutschen, nie bis flach."),
          press: t("觉得不对，先勾脚尖再想别的。", "Something feels wrong? Toes up first, think later.", "Fühlt es sich falsch an? Erst Zehen hoch, dann denken."),
          stop: t("停住，站好了再走。", "Stop. Stand well, then go on.", "Anhalten. Richtig hinstellen, dann weiter."),
        },
        slips: {
          flat: [
            t("前刃一碰雪，人就往山下扑。", "The toes touch, and you are thrown down the hill.", "Die Zehen haken, und es wirft dich talwärts."),
            t("脚尖抬着，前扑时握拳，用前臂着地。", "Toes always up a little. Thrown? Land on your forearms.", "Zehen immer etwas hoch. Fliegst du? Auf die Unterarme."),
          ],
        },
        cures: { flat: "fall" },
      },
    },
  },
  link: {
    why: {
      kind: "steer",
      works: { scene: "link", beat: "cross" },
      text: t(
        "转完一个弯就停，很难连着滑；急着换刃，又越滑越快。先把板转横，再站高一点接下一个。",
        "One turn, one stop gets you nowhere, and rushing makes you fast. Come right across, then turn again.",
        "Kurve, Halt, Kurve bringt dich nicht weit, Hetzen macht schnell. Erst ganz quer, dann die nächste.",
      ),
      told: [
        t("单个弯会了，转完就停", "You can turn, and stop after each one", "Eine Kurve kannst du, dann hältst du an"),
        t("弯没转完就换刃，越滑越快", "Rush the next one, and you only speed up", "Zu früh gewechselt: Du wirst schneller"),
        t("等板横过来，速度慢了", "Let the board come across, and it slows", "Lass das Brett quer kommen: Es bremst"),
        t("再放平，接着转下一个", "Then go flat, into the next turn", "Dann flach, und in die nächste Kurve"),
      ],
      sure: t("连着十个弯，速度没有越来越快。", "Ten turns in a row, and you are no faster at the end.", "Zehn Kurven am Stück, und du bist am Ende nicht schneller."),
      helps: t("两边都会转，想不停地滑", "turns both ways, now without stopping", "beide Kurven, nun ohne Halt"),
      when: t(
        "两边的弯都能停住以后。先在最缓的坡上两个两个地连，稳了再加。",
        "When you can stop after a turn to either side. On the gentlest slope, link two at first, and add more once that is steady.",
        "Wenn du nach jeder Kurve anhalten kannst. Verbinde am sanftesten Hang erst zwei, und nimm mehr dazu, wenn das sicher geht.",
      ),
      after: {
        lesson: "turn-toe",
        text: t("两边的弯都会了。把上一个弯的结尾当成下一个的开头，就连起来了。", "You can make a turn, but stopping after each does not get you far. Make the end of one the beginning of the next, and they link up.", "Einzelne Kurven kannst du, aber mit einem Halt nach jeder kommst du nicht weit. Mach das Ende der einen zum Anfang der nächsten, und sie hängen zusammen."),
      },
      care: t("大腿发抖就收工", "Legs shaking? Call it a day", "Zittern die Beine, ist Schluss"),
    },
    captions: {
      link: {
        steps: {
          rise: t("弯快转完，腿伸一点，板头开始朝下。", "Near the end of the turn, straighten your legs a little.", "Gegen Ende die Beine strecken, das Brett wird flach."),
          toe: t("过了滚落线，压膝盖，慢慢蹲低。", "Past the fall line, press your knees and sink slowly.", "Nach der Falllinie Knie drücken und langsam tiefer gehen."),
          cross: t("觉得快就多横一会儿，慢了再站高。", "Too fast? Stay across a bit longer, then rise again.", "Zu schnell? Länger quer bleiben, dann wieder hoch."),
          heel: t("又过了滚落线，再往后坐，转到横着。", "Past the line again, sit back and come right across.", "Wieder nach der Falllinie setzen und ganz quer drehen."),
        },
        slips: {
          straight: [
            t("板头一直朝着山下，每个弯都在加速。", "The nose stays downhill, and every turn adds speed.", "Die Nose bleibt talwärts, jede Kurve macht schneller."),
            t("把板转到横着，再开始下一个弯。", "Bring the board right across, then start the next one.", "Fahr die Kurve ganz zu Ende, bis das Brett quer steht."),
          ],
          stiff: [
            t("腿一直是直的，板又重又笨。", "Legs straight all the way: the board feels heavy.", "Beine immer gestreckt: Das Brett fühlt sich träge an."),
            t("换刃时站高，转弯时蹲低。", "Say “high, low”: high to change, low in the turn.", "Sag „hoch, tief“: hoch beim Wechsel, tief in der Kurve."),
          ],
          twist: [
            t("肩膀来回甩，板总是慢半拍。", "Your shoulders swing, and the board is always late.", "Die Schultern schwingen, das Brett kommt immer zu spät."),
            t("想象两手端着托盘，托盘不晃。", "Imagine carrying a tray that must not tilt.", "Stell dir vor, du trägst ein Tablett, das nicht kippt."),
          ],
        },
      },
    },
  },
};
