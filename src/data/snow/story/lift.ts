import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const LIFT_STORY: Record<string, LessonStory<SnowKindId>> = {
  chairlift: {
    why: {
      kind: "around",
      works: { scene: "chair", beat: "off" },
      text: t(
        "下缆车时后脚没绑，往后坐容易摔。板一碰雪就站起来直滑，离开出口再停。",
        "At the top one foot is loose. Stand as the board touches, glide straight, stop clear of the exit.",
        "Oben ist ein Fuß lose. Steh auf, sobald das Brett aufsetzt, gleit gerade, halt erst abseits.",
      ),
      told: [
        t("快到站了，后脚还松着", "Nearly there, and one foot is loose", "Fast oben, und ein Fuß ist lose"),
        t("一下去就往后坐，越滑越快", "You lean back as you leave, and speed up", "Rücklage beim Aussteigen: immer schneller"),
        t("快到时，先把板头抬起来", "Before the ramp, lift the nose", "Vor der Rampe die Nose anheben"),
        t("板碰到雪，后脚踩上板再站起", "Board on the snow, rear foot on it, stand up", "Brett am Schnee, Fuß drauf, aufstehen"),
        t("重心在前脚，直直滑出去", "Weight forward, glide straight off", "Gewicht nach vorn, gerade hinaus"),
      ],
      sure: t("下车直着滑出去，不用扶别人。", "You glide straight off without holding on to anyone.", "Du gleitest gerade hinaus, ohne dich festzuhalten."),
      helps: t("第一次坐缆车上山", "your first ride up", "deine erste Bergfahrt"),
      when: t(
        "想去更长的坡，多半要坐它。先会单脚滑行和单脚直滑降，再确定山上有一条下得来的道。",
        "Longer slopes are mostly reached by chair. First learn to skate and to glide straight on one foot, and make sure there is a run up there that you can get down.",
        "Zu längeren Hängen kommst du meist mit dem Sessel. Lern erst, mit einem Fuß zu rollen und geradeaus zu fahren, und schau, ob es oben eine Piste gibt, die du hinunterkommst.",
      ),
      after: {
        lesson: "straight",
        text: t("下车那几米就是单脚直滑降。多出来的是时机：什么时候坐下，什么时候站起来。", "The last metres are the straight glide on one foot. What is new is the timing: when to sit, when to stand.", "Die letzten Meter sind die Geradeausfahrt mit einem Fuß. Neu ist das Timing: wann hinsetzen, wann aufstehen."),
      },
      care: t("半路停了坐着等，绝不要跳", "If it stops, sit and wait. Never jump", "Bleibt er stehen: sitzen, nie springen"),
    },
    captions: {
      chair: {
        steps: {
          line: t("排队时松开{右|左}脚，背包挪到胸前。", "{Right|Left} foot out, push to the line, nose straight ahead.", "{Rechten|Linken} Fuß lösen, zur Linie schieben, Nose nach vorn."),
          look: t("站稳，回头看椅子，手准备扶。", "Stand still, look back for the chair, hand ready.", "Ruhig stehen, nach dem Sessel schauen, Hand bereit."),
          sit: t("椅子碰到腿就坐下，往里坐到底。", "When it touches your legs, sit down, right to the back.", "Berührt er die Beine, setz dich, ganz nach hinten."),
          ride: t("先说一声，再放护栏。板头一直朝前。", "Warn the others, then lower the bar. Keep the nose forward.", "Bescheid sagen, Bügel schließen. Die Nose bleibt vorn."),
          tips: t("看到牌子再抬护栏，{右|左}脚准备踩上板。", "After the sign, lift the bar, {right|left} foot ready for the board.", "Nach dem Schild Bügel hoch, {rechten|linken} Fuß bereithalten."),
          off: t("板碰雪，{右|左}脚贴着后固定器，滑远再停。", "Plant your {right|left} foot by the rear binding and glide clear.", "{Rechten|Linken} Fuß an die hintere Bindung, dann geradeaus weg."),
        },
      },
    },
  },
  draglift: {
    why: {
      kind: "around",
      works: { scene: "tbar", beat: "pull" },
      text: t(
        "拖牵的杆子看着像座位，一坐下去绳子就放长了。两脚站稳，让杆子推着大腿走。",
        "The bar looks like a seat, but sit and you land in the snow. Stand, knees soft, let it pull.",
        "Der Bügel sieht aus wie ein Sitz, doch wer sich setzt, landet im Schnee. Steh und lass dich ziehen.",
      ),
      told: [
        t("杆子过来了，拉人上坡", "Here comes the bar, to pull you up", "Da kommt der Bügel und zieht dich hoch"),
        t("往后一坐，绳子一长，人就摔了", "Sit back, the rope runs out, and you fall", "Hinsetzen: Das Seil gibt nach, du fällst"),
        t("站着，膝盖弯一点", "Stay standing, knees a little bent", "Bleib stehen, Knie leicht gebeugt"),
        t("板头朝前，让它拉着走", "Nose ahead, and let it pull you", "Nose nach vorn, und lass dich ziehen"),
      ],
      sure: t("站着被拉到顶，中途没坐下去。", "You stay on your feet all the way to the top.", "Er zieht dich stehend bis oben, ohne dass du dich setzt."),
      helps: t("在练习坡坐拖牵", "the way up on small slopes", "der Weg hinauf am Übungshang"),
      when: t(
        "小坡和练习区常见。魔毯最简单，第一天就用它；有座椅缆车就先坐座椅，拖牵留到后面。",
        "Drag lifts and magic carpets are common on small slopes. The carpet is the easiest; use it on day one. Where there is a chair as well, take that first and leave the drag lift for later.",
        "Schlepplift und Förderband gibt es oft an kleinen Hängen. Das Band ist am leichtesten, nimm es am ersten Tag. Gibt es auch einen Sessellift, fahr zuerst den und den Schlepper später.",
      ),
      after: {
        lesson: "skate",
        text: t("和单脚滑行一样，只绑前脚。这回后脚踩在板上，让杆子拉着上坡。", "Again you stand on the board with one foot in. This time a bar pulls you, and it goes uphill.", "Wieder stehst du mit einem Fuß in der Bindung auf dem Brett. Diesmal zieht dich ein Bügel, und es geht bergauf."),
      },
      care: t("摔了马上松手，离开拖牵道", "Fallen? Let go and leave the track", "Gestürzt? Loslassen, raus aus der Spur"),
    },
    captions: {
      tbar: {
        steps: {
          stand: t("{右|左}脚踩在固定器之间，杆放{左|右}大腿后。", "{Right|Left} foot between the bindings, bar behind your {left|right} thigh.", "{Rechter|Linker} Fuß zwischen die Bindungen, Bügel hinters {linke|rechte} Bein."),
          pull: t("手扶杆，膝盖微弯，两脚一起踩稳。", "Stand on your own legs and let it push you along.", "Steh auf den eigenen Beinen und lass dich schieben."),
          track: t("板放平，看前面，顺着沟走。", "Flat board, look ahead, stay in the track.", "Brett flach, Blick voraus, in der Spur bleiben."),
        },
        slips: {
          sit: [
            t("往后一坐，绳子放长，人坐到地上。", "Sit back, and the rope runs out until you hit the snow.", "Setz dich, und das Seil gibt nach, bis du im Schnee sitzt."),
            t("双腿撑住身体，让杆从后面推大腿。", "Keep standing. The bar only pushes your thigh.", "Bleib stehen. Der Bügel schiebt nur am Schenkel."),
          ],
        },
      },
    },
  },
};
