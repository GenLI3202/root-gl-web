import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const TURN_STORY: Record<string, LessonStory<SnowKindId>> = {
  glide: {
    why: {
      kind: "stand",
      open: { scene: "glide", mistake: "drift" },
      at: 2,
      works: { scene: "glide", beat: "flat" },
      stuck: t("板头一朝下就慌，板歪了也没发觉。", "Nose downhill, you freeze, and miss the board going skew.", "Nose talwärts, du erstarrst, und das Brett läuft schief."),
      sure: t("放平直滑十米，站高蹲低，板都不歪。", "Ten metres flat and straight, tall or low, and no wobble.", "Zehn Meter flach geradeaus, groß oder klein, ohne Wackeln."),
      helps: t("每次换刃，中间都是它", "the middle of every turn", "die Mitte jeder Kurve"),
      when: t(
        "会用后刃停住以后就可以练。选最缓的一段，下面是平地，最好微微往上，让板自己停。会换刃以后，也值得常回来练。",
        "Start once you can stop on your heel edge. Take the gentlest stretch with a flat or slightly rising run-out, so the board stops by itself. Come back to it often, even when you can turn.",
        "Sobald du auf der Fersenkante anhalten kannst. Nimm das sanfteste Stück mit flachem oder leicht ansteigendem Auslauf, damit das Brett von selbst hält. Komm oft darauf zurück, auch wenn du schon Kurven fährst.",
      ),
      after: {
        lesson: "straight",
        text: t("单脚直滑时，后脚随时能拖雪刹车。这回两只脚都绑上了，要靠立刃停下来。", "On one foot you could always drag the other to brake. Now both are strapped in, and it is the edge that stops you.", "Mit einem Fuß konntest du immer mit dem anderen bremsen. Jetzt sind beide fest, und die Kante hält dich an."),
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
      open: { scene: "turn_heel", mistake: "back" },
      at: 1.6,
      works: { scene: "turn_heel", beat: "edge" },
      stuck: t("板头一朝下就往后躲，板直冲下去。", "The nose drops, you lean back, and the board shoots off.", "Die Nose fällt, du weichst zurück, und das Brett schießt los."),
      sure: t("连着五个弯，每个都能自己停住。", "Five turns in a row, and you stop by yourself after each.", "Fünf Kurven am Stück, und nach jeder hältst du selbst an."),
      helps: t("落叶飘熟了，想真的转弯", "ready to really turn", "bereit für richtige Kurven"),
      when: t(
        "两条刃都能飘、能停、能横穿以后再学。选一段你闭着眼都能推下来的缓坡，下面要有一大片平地。",
        "Once you can drift, stop and cross the slope on both edges. Choose a gentle slope that you could slip down with your eyes shut, with plenty of flat ground below.",
        "Wenn du auf beiden Kanten driften, anhalten und queren kannst. Nimm einen sanften Hang, den du blind hinunterrutschen könntest, mit viel flachem Auslauf.",
      ),
      after: {
        lesson: "traverse",
        text: t("花瓣弯里，板头探下去又拉回来，一直是同一条刃。这回不拉回来，过了滚落线换到另一条刃上。", "In the garland the nose dipped and came back on the same edge. This time it does not come back: past the fall line you change to the other edge.", "In der Girlande sank die Nose und kam auf derselben Kante zurück. Diesmal kommt sie nicht zurück: Nach der Falllinie wechselst du auf die andere Kante."),
      },
      care: t("转之前先看山上，背后是盲区", "Look uphill first: you are blind behind", "Erst bergauf schauen: hinten bist du blind"),
    },
    captions: {
      turn_heel: {
        steps: {
          cross: t("面朝山上，前刃往{左|右}边慢慢斜滑。", "Facing uphill, cross slowly to the {left|right} on your toe edge.", "Blick bergauf, langsam auf den Zehen nach {links|rechts} queren."),
          look: t("山上没人，再看山下，重心到{左|右}脚。", "Clear above? Look down, weight on your {left|right} foot.", "Oben frei? Blick ins Tal, Gewicht auf den {linken|rechten} Fuß."),
          flat: t("人站高一点，{左|右}脚跟放下，板就平了。", "Rise a little, {left|right} heel down, and the board goes flat.", "Etwas hoch, {linke|rechte} Ferse senken, das Brett wird flach."),
          wait: t("重心留在{左|右}脚，等板头过了滚落线。", "Stay on your {left|right} foot until the nose passes the fall line.", "Gewicht {links|rechts} lassen, bis die Nose die Falllinie passiert."),
          edge: t("过了滚落线，勾{左|右}脚尖，再勾{右|左}脚尖。", "Past the fall line: {left|right} toes up, then {right|left}, and sit.", "Nach der Falllinie: {linke|rechte} Zehen hoch, dann {rechte|linke}, setzen."),
          finish: t("看着要去的方向，板横过来，停住。", "Look where you are going, let it come across, and stop.", "Schau, wohin du fährst, lass es quer kommen und halt an."),
        },
        slips: {
          rush: [
            t("板还横着就坐，后刃卡住，人往后拍。", "You sit while it is still across: it catches, you slam back.", "Du setzt dich zu früh, die Kante hakt, du fällst rücklings."),
            t("心里念：平、等、等、坐。", "Say it to yourself: flat, wait, wait, sit.", "Sag dir vor: flach, warten, warten, setzen."),
          ],
          back: [
            t("往后脚躲，板头翘起来，板不肯转。", "You lean back, the nose lifts and the board won’t turn.", "Gewicht hinten: Die Nose hebt ab und dreht nicht."),
            t("重心放在前脚，胸口对着前膝。", "Keep your weight forward, chest facing your front knee.", "Je mehr Angst, desto mehr aufs vordere Bein."),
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
      open: { scene: "turn_toe", mistake: "twist" },
      at: 2.9,
      works: { scene: "turn_toe", beat: "edge" },
      stuck: t("用肩膀硬拧，板先不动，又一下甩过头。", "You twist your shoulders: nothing, then it whips too far.", "Du verdrehst die Schultern: erst nichts, dann schleudert es."),
      sure: t("两个方向都能转，也都能停住。", "You can turn both ways, and stop after either.", "Du fährst Kurven in beide Richtungen und hältst nach jeder an."),
      helps: t("另一边的弯", "the turn to the other side", "die Kurve zur anderen Seite"),
      when: t(
        "学会朝一边转，再练另一边。两边都会了，才能把弯连起来。哪边不顺，就多练哪边。",
        "Once you can turn one way you need the other, or every turn ends in a stop. Practise your weaker side more.",
        "Kannst du eine Richtung, brauchst du auch die andere, sonst endet jede Kurve mit einem Halt. Üb die schwächere Seite öfter.",
      ),
      after: {
        lesson: "turn-heel",
        text: t("顺序一模一样：看、放平、等、立刃、转完。不同的是最后压膝盖，转完面朝山上。", "The order is exactly the same: look, flat, wait, edge, finish. The difference is that you press your knees at the end and finish facing uphill.", "Die Reihenfolge ist dieselbe: schauen, flach, warten, kanten, beenden. Nur drückst du am Ende die Knie und schaust danach bergauf."),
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
          edge: t("{左|右}膝先往脚尖压，{右|左}膝跟上，髋往前送。", "{Left|Right} knee presses, then the {right|left}, hips forward.", "{Linkes|Rechtes} Knie drückt, dann das {rechte|linke}, Hüfte vor."),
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
            t("肩膀先往反方向蓄力，再一下甩过去。", "You wind your shoulders up, then fling them round.", "Du holst mit den Schultern aus und schleuderst sie herum."),
            t("手放在板的两头上方别动，用前膝带。", "Hands still above the board. Lead with the front knee.", "Hände ruhig über dem Brett. Das vordere Knie führt."),
          ],
        },
      },
    },
  },
  "edge-catch": {
    why: {
      kind: "safe",
      open: { scene: "slip_toe", mistake: "flat" },
      works: { scene: "slip_toe", beat: "press" },
      stuck: t("好好地滑着，一下子被拍在地上。", "You are sliding along nicely, and then you are slammed down.", "Du rutschst gemütlich dahin, und plötzlich schlägst du hin."),
      sure: t("随时说得出，哪条刃在山下。", "At any moment you can say which edge is downhill.", "Du weißt jederzeit, welche Kante talseitig ist."),
      helps: t("缓坡、平路上最常见", "most often where it is nearly flat", "am häufigsten, wo es fast flach ist"),
      when: t(
        "越平的地方越容易：坡缓，山下那条刃离雪很近，脚踝一松就碰上。板横着漂的时候最危险。",
        "The flatter it is, the easier it happens: on a gentle slope the downhill edge is close to the snow, and one lazy ankle is enough. It is worst when the board drifts sideways.",
        "Je flacher, desto leichter passiert es: Am sanften Hang ist die talseitige Kante nah am Schnee, ein lockerer Knöchel genügt. Am gefährlichsten ist es, wenn das Brett quer treibt.",
      ),
      after: {
        lesson: "turn-toe",
        text: t("两边的弯都会了，换刃时那下“等一等”就是在躲它。这一课把道理讲清楚，平路上也用得上。", "You can turn both ways, and the wait before each new edge was there to avoid this. Here is the reason behind it, and it holds on the flat as well.", "Du fährst Kurven nach beiden Seiten, und das Warten vor der neuen Kante sollte genau das verhindern. Hier ist der Grund dafür, er gilt auch im Flachen."),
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
      open: { scene: "link", mistake: "straight" },
      works: { scene: "link", beat: "cross" },
      stuck: t("弯没转完就换，一个比一个快，收不住。", "You change before the turn is done, and get faster each time.", "Du wechselst zu früh, jede Kurve wird schneller, kein Halten."),
      sure: t("连着十个弯，速度没有越来越快。", "Ten turns in a row, and you are no faster at the end.", "Zehn Kurven am Stück, und du bist am Ende nicht schneller."),
      helps: t("两边都会转，想不停地滑", "turns both ways, now without stopping", "beide Kurven, nun ohne Halt"),
      when: t(
        "两边的弯都能停住以后。先在最缓的坡上两个一组地连，稳了再加。",
        "When you can stop after a turn to either side. On the gentlest slope, link two at first, and add more once that is steady.",
        "Wenn du nach jeder Kurve anhalten kannst. Verbinde am sanftesten Hang erst zwei, und nimm mehr dazu, wenn das sicher geht.",
      ),
      after: {
        lesson: "turn-toe",
        text: t("一个弯会了，可是转一次停一次，走不远。把上一个弯的结尾当成下一个的开头，就连起来了。", "You can make a turn, but stopping after each does not get you far. Make the end of one the beginning of the next, and they link up.", "Einzelne Kurven kannst du, aber mit einem Halt nach jeder kommst du nicht weit. Mach das Ende der einen zum Anfang der nächsten, und sie hängen zusammen."),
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
