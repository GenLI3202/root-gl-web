import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const GENTLE_STORY: Record<string, LessonStory<SnowKindId>> = {
  straight: {
    why: {
      kind: "around",
      works: { scene: "straight", beat: "glide" },
      text: t(
        "下缆车那几米，板自己往下滑。一怕往后仰，反而更快。先在底下是平地的小缓坡上练稳。",
        "Off the lift the board runs by itself. Lean back and it speeds up. Practise on a tiny slope first.",
        "Am Lift läuft das Brett von selbst. Rücklage macht es schneller. Üb erst an einem kleinen Hang.",
      ),
      told: [
        t("下缆车那几米，板自己会滑", "Off the lift, the board runs by itself", "Nach dem Lift läuft das Brett von selbst"),
        t("一害怕就往后仰，越滑越快", "You shy back, and it gets faster", "Du weichst zurück, und es wird schneller"),
        t("站回板中间，膝盖放松", "Back to the middle, knees soft", "Zurück zur Mitte, Knie locker"),
        t("滑出出口，后脚尖拖雪停下", "Clear of the exit, drag your toes to stop", "Aus dem Ausstieg, dann Zehen schleifen"),
      ],
      sure: t("直滑四五米自然停住，不摔也不用脚撑。", "You glide straight to a stop, without falling or a foot down.", "Du kommst gerade zum Stehen, ohne zu fallen oder abzusetzen."),
      helps: t("下缆车就靠这一招", "how you get off a lift", "so kommst du aus dem Lift"),
      when: t(
        "下缆车那几米就这样滑。先在最缓、下面是平地的小坡上练，停不住就从更低的地方开始。",
        "It is how you cover the last metres off a chairlift. Practise on the gentlest slope with a flat run-out; if you do not stop, start lower down.",
        "So fährst du die letzten Meter aus dem Sessellift. Übe am sanftesten Hang mit flachem Auslauf; hältst du nicht an, starte weiter unten.",
      ),
      after: {
        lesson: "skate",
        text: t("平地上得自己蹬。到了坡上板自己会滑，要会站稳和停下。", "On the flat you push yourself along. On a slope the board goes by itself, so now it is about standing still on it and stopping.", "Im Flachen schiebst du dich selbst an. Am Hang läuft das Brett von allein, jetzt geht es ums ruhige Stehen und Anhalten."),
      },
      care: t("下面要平，没有人和栏杆", "Flat run-out, no people, no fences", "Flacher Auslauf, keine Leute, kein Zaun"),
    },
    captions: {
      straight: {
        steps: {
          point: t("绕{左|右}脚转板，{右|左}脚上板贴住后固定器。", "Turn the nose downhill, {right|left} foot onto the board.", "Nose talwärts drehen, {rechten|linken} Fuß aufs Brett."),
          glide: t("两脚均匀用力，膝盖放松，别低头。", "Flat board, weight on both feet, eyes ahead.", "Brett flach, beide Füße gleich belastet, Blick voraus."),
          drag: t("{右|左}脚尖探出前刃，轻轻拖雪，别后仰。", "Drag your {right|left} toes. Do not lean back.", "{Rechte|Linke} Zehen schleifen lassen. Nicht zurücklehnen."),
          stop: t("停稳了，再动脚。", "Stop fully before you move a foot.", "Erst ganz stehen, dann den Fuß bewegen."),
        },
        slips: {
          back: [
            t("往后躲，板头翘起来，越滑越快。", "You lean back, the nose lifts and you speed up.", "Du lehnst dich zurück, die Nose steigt, du wirst schneller."),
            t("前手伸到板头上方，前脚踩实。", "Front hand over the nose, front foot firmly down.", "Vordere Hand über die Nose, vorderen Fuß fest belasten."),
          ],
          waist: [
            t("弯腰盯着板头，方向反而更偏。", "Bent over, watching the nose, you drift off line.", "Vorgebeugt, Blick auf die Nose: Du kommst vom Kurs ab."),
            t("抬起胸，看着想停的地方。", "Look at where you want to stop. The board follows.", "Schau dorthin, wo du anhalten willst. Das Brett folgt."),
          ],
        },
      },
    },
  },
  "slip-heel": {
    why: {
      kind: "speed",
      works: { scene: "slip_heel", beat: "press" },
      text: t(
        "两脚都绑上，后脚拖不了雪了。两脚用力不一样，一头就先冲下去。这一课用后刃来刹车。",
        "Both feet in, and no foot to drag. Press unevenly and one end shoots off. Brake with your heel edge.",
        "Beide Füße fest, keiner bremst. Drückst du ungleich, schießt ein Ende los. Brems mit der Ferse.",
      ),
      told: [
        t("两脚都绑上，后脚没法拖雪了", "Both feet strapped in: no foot to drag", "Beide Füße fest: Keiner kann schleifen"),
        t("哪只脚踩得重，哪头先冲下去", "The heavier foot’s end shoots off first", "Das schwerere Ende schießt zuerst los"),
        t("脚尖一起放低一点，板就滑", "Lower both toes a little, and you slide", "Beide Zehen etwas senken: Du rutschst"),
        t("两脚一起勾脚尖，后刃刹住", "Lift both toes: the heel edge brakes", "Beide Zehen hoch: Die Fersenkante bremst"),
      ],
      sure: t("想停就停，一米左右就站住。", "You stop when you want to, within about a metre.", "Du hältst an, wann du willst, nach etwa einem Meter."),
      helps: t("两脚都绑上，第一次下坡", "your first slope with both feet in", "erster Hang mit beiden Füßen fest"),
      when: t(
        "两脚都绑上以后，第一个管速度的办法。以后哪段坡不敢滑，也能这样推下来。",
        "The first way to control your speed with both feet strapped in. Later, too, you can slip down any stretch you do not dare to ride.",
        "Die erste Art, mit beiden Füßen in der Bindung das Tempo zu bestimmen. Auch später rutschst du so jedes Stück hinunter, das du dich nicht zu fahren traust.",
      ),
      after: {
        lesson: "straight",
        text: t("只绑前脚时，后脚能拖雪减速。两脚都绑住，就得靠板刃。", "With one foot free, you could drag your toes to slow down. With both feet strapped in, use the edge to brake.", "Bisher konntest du mit den Zehen des freien Fußes bremsen. Jetzt sind beide Füße angeschnallt und du bremst mit der Kante."),
      },
      start: 1,
      care: t("走雪道边上，别横在正中", "Stay at the side, not across the middle", "Am Rand bleiben, nicht quer in der Mitte"),
    },
    captions: {
      slip_heel: {
        steps: {
          stand: t("板横着，勾脚尖，像坐在高脚凳边上。", "Board across, toes up, as if perched on a bar stool.", "Brett quer, Zehen hoch, wie auf der Kante eines Barhockers."),
          ease: t("两脚一起放低脚尖，上身别跟着动。", "Lower both sets of toes a little, and it starts to slide.", "Beide Fußspitzen etwas senken, und es rutscht los."),
          press: t("脚尖慢慢勾起来，往下坐一点，就慢了。", "Toes slowly up, sink a little, and it slows.", "Zehen langsam hoch, etwas tiefer, und es wird langsamer."),
          stop: t("停两秒，看看前面，再放。", "Stand for two seconds, look ahead, then ease again.", "Zwei Sekunden stehen, vorausschauen, wieder senken."),
        },
        slips: {
          look: [
            t("低头找脚，腿就直了，刃时有时无。", "Look for your feet, and your legs go straight: no grip.", "Du suchst deine Füße, die Beine werden steif, kein Halt."),
            t("盯住山下一棵树，用脚去感觉刃。", "Fix on a tree below, and feel the edge with your feet.", "Schau auf einen Baum im Tal und spür die Kante mit den Füßen."),
          ],
          uneven: [
            t("重量偏到一只脚，那头先冲下去。", "Too much weight on one foot, and that end runs off.", "Zu viel Gewicht auf einem Fuß, und dieses Ende läuft los."),
            t("髋回到板中间，两只脚尖一起勾紧。", "Hips back to the middle, both sets of toes up hard.", "Hüfte zurück zur Mitte, beide Fußspitzen fest hoch."),
          ],
          flat: [
            t("脚尖放过头，前刃碰雪，人往前扑。", "Toes too low, the toe edge catches and you pitch forward.", "Zehen zu tief, die Zehenkante hakt und du kippst nach vorn."),
            t("一点一点地放，觉得快了就先勾回来。", "Lower them bit by bit. Too fast? Toes up again.", "Stück für Stück senken. Zu schnell? Zehen wieder hoch."),
          ],
        },
      },
    },
  },
  "slip-toe": {
    why: {
      kind: "speed",
      works: { scene: "slip_toe", beat: "press" },
      text: t(
        "后刃滑久了腿酸，得会换到前刃。可一弯腰，前刃就吃不住雪。挺起胸，用小腿压鞋舌。",
        "Legs tired on the heel edge? Use your toes. Don’t bend at the waist: shins into the boot tongues.",
        "Beine müde auf der Ferse? Nimm die Zehen. Nicht in der Hüfte knicken: Schienbein an die Zunge.",
      ),
      told: [
        t("面朝山上，换前刃来管速度", "Facing uphill, the toe edge controls speed", "Blick bergauf: Die Zehenkante bremst"),
        t("一弯腰，前刃就吃不住雪", "Bend at the waist, and the edge lets go", "Hüfte geknickt, und die Kante rutscht"),
        t("挺起胸，髋送到前脚掌上方", "Chest up, hips over the balls of your feet", "Brust hoch, Hüfte über die Fußballen"),
        t("膝盖往山上压，板就停", "Press your knees uphill, and you stop", "Knie zum Berg drücken: Du hältst an"),
      ],
      sure: t("用前刃也能一米左右停住。", "On the toe edge too, you stop within about a metre.", "Auch auf der Zehenkante stehst du nach etwa einem Meter."),
      helps: t("用后刃滑久了，腿酸", "when the heel side tires you", "wenn die Fersenseite müde macht"),
      when: t(
        "只会后刃，腿很快就酸，也转不了弯：每个弯都要换到另一条刃。",
        "With the heel edge alone your legs soon tire, and you cannot learn to turn: every turn goes from one edge to the other.",
        "Nur mit der Fersenkante werden die Beine schnell müde, und Kurven gehen nicht: Jede Kurve führt von einer Kante auf die andere.",
      ),
      after: {
        lesson: "slip-heel",
        text: t("还是推坡，这回面朝山上，刹车从勾脚尖换成压膝盖。", "It is still a sideslip, but now you face uphill, and you brake with your knees and not your toes.", "Wieder Seitrutschen, diesmal mit Blick bergauf. Gebremst wird mit den Knien, nicht mit den Zehen."),
      },
      care: t("看不见山下，每次先回头看", "You cannot see downhill: look back first", "Du siehst das Tal nicht: erst umschauen"),
    },
    captions: {
      slip_toe: {
        steps: {
          stand: t("面朝山上，小腿压住鞋舌，髋往前送。", "Face uphill, shins against the boots, hips forward.", "Blick bergauf, Schienbein an den Schuh, Hüfte vor."),
          ease: t("脚跟放低一点就滑，别让它碰到雪。", "Lower your heels a little to slide. Never onto the snow.", "Fersen etwas senken, schon rutscht es. Nie bis in den Schnee."),
          press: t("膝盖往山上压，脚跟抬高，就慢了。", "Press your knees uphill, heels up, and it slows.", "Knie zum Berg drücken, Fersen hoch, und es bremst."),
          stop: t("看清山下和两边，再接着滑。", "Stop, look back down the hill, then go on.", "Anhalten, kurz ins Tal schauen, dann weiter."),
        },
        slips: {
          waist: [
            t("腿直了，屁股翘着，刃上没有重量。", "Straight legs, seat out: no weight on the edge.", "Beine gerade, Po raus: kein Gewicht auf der Kante."),
            t("髋送到前脚掌上方，抬头看山上。", "Hips over the balls of your feet, eyes up the hill.", "Hüfte über die Fußballen, Blick den Hang hinauf."),
          ],
          flat: [
            t("后刃一碰雪，人往后摔，后脑勺先着地。", "The heel edge catches. You land on the back of your head.", "Die Fersenkante bleibt hängen, du fällst auf den Hinterkopf."),
            t("脚跟只放一点，一快就先压膝盖。", "Lower your heels a bit. As you speed up, press knees uphill.", "Fersen nur wenig senken. Zu schnell? Erst Knie drücken."),
          ],
        },
      },
    },
  },
};
