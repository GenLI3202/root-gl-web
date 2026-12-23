import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const LIFT_STORY: Record<string, LessonStory<SnowKindId>> = {
  chairlift: {
    why: {
      kind: "around",
      open: { scene: "chair", beat: "tips" },
      works: { scene: "chair", beat: "off" },
      stuck: t("椅子快到站了，后脚松着，怎么下去？", "The top is near, your rear foot is loose. How do you get off?", "Gleich bist du oben, ein Fuß ist frei. Wie kommst du raus?"),
      sure: t("下车直着滑出去，不用扶别人。", "You glide straight off without holding on to anyone.", "Du gleitest gerade hinaus, ohne dich festzuhalten."),
      helps: t("第一次坐缆车上山", "your first ride up", "deine erste Bergfahrt"),
      when: t(
        "想去更长的坡，多半要坐它。先会单脚滑行和单脚直滑降，再确定山上有一条你下得来的道。",
        "Longer slopes are mostly reached by chair. First learn to skate and to glide straight on one foot, and make sure there is a run up there that you can get down.",
        "Zu längeren Hängen kommst du meist mit dem Sessel. Lern erst, mit einem Fuß zu rollen und geradeaus zu fahren, und schau, ob es oben eine Piste gibt, die du hinunterkommst.",
      ),
      after: {
        lesson: "straight",
        text: t("下车那几米，就是单脚直滑降。多出来的是时机：什么时候坐下，什么时候站起来。", "The last metres are the straight glide on one foot. What is new is the timing: when to sit, when to stand.", "Die letzten Meter sind die Geradeausfahrt mit einem Fuß. Neu ist das Timing: wann hinsetzen, wann aufstehen."),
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
      open: { scene: "tbar", mistake: "sit" },
      at: 3.2,
      works: { scene: "tbar", beat: "pull" },
      stuck: t("杆子来了，往后一坐，直接坐到地上。", "The bar comes, you sit back on it, and land in the snow.", "Der Bügel kommt, du setzt dich drauf und sitzt im Schnee."),
      sure: t("站着被拉到顶，中途没坐下去。", "You stay on your feet all the way to the top.", "Er zieht dich stehend bis oben, ohne dass du dich setzt."),
      helps: t("在练习坡坐拖牵", "the way up on small slopes", "der Weg hinauf am Übungshang"),
      when: t(
        "小坡和练习区常见拖牵和魔毯。魔毯最简单，第一天就用它。两种缆车都有，就先坐座椅，拖牵留到后面。",
        "Drag lifts and magic carpets are common on small slopes. The carpet is the easiest; use it on day one. Where there is a chair as well, take that first and leave the drag lift for later.",
        "Schlepplift und Förderband gibt es oft an kleinen Hängen. Das Band ist am leichtesten, nimm es am ersten Tag. Gibt es auch einen Sessellift, fahr zuerst den und den Schlepper später.",
      ),
      after: {
        lesson: "skate",
        text: t("和单脚滑行一样，只绑前脚。这回后脚也踩在板上，让杆子拉你上坡。", "Again you stand on the board with one foot in. This time a bar pulls you, and it goes uphill.", "Wieder stehst du mit einem Fuß in der Bindung auf dem Brett. Diesmal zieht dich ein Bügel, und es geht bergauf."),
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
