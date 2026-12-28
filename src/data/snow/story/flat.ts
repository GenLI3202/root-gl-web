import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const FLAT_STORY: Record<string, LessonStory<SnowKindId>> = {
  stance: {
    why: {
      kind: "stand",
      works: { scene: "stance", beat: "bend" },
      text: t(
        "腿一绷直，板晃人就跟着晃。脚踝、膝盖和髋都弯一点，腿才有余地缓冲。",
        "On straight legs you wobble with the board. Bend ankles, knees and hips a little to take it up.",
        "Auf steifen Beinen wackelst du mit. Beug Knöchel, Knie und Hüfte ein wenig, das federt.",
      ),
      told: [
        t("站在板上，板总有点晃", "Stand on a board, and it wobbles a bit", "Auf dem Brett wackelt es immer etwas"),
        t("怕晃就把腿锁直，反而站不稳", "You lock your legs, and that’s less steady", "Du drückst die Knie durch: noch wackliger"),
        t("膝盖放松，微微弯着", "Knees loose and a little bent", "Knie locker, leicht gebeugt"),
        t("板再晃，上身也能稳一些", "Let it wobble: your body stays steadier", "Lass es wackeln: Der Körper bleibt ruhiger"),
      ],
      sure: t("闭着眼睛，也能站回这个姿势。", "You find this stance again with your eyes shut.", "Du findest diese Haltung auch mit geschlossenen Augen."),
      helps: t("每一趟、每一个动作", "every run, every move", "jede Fahrt, jede Bewegung"),
      when: t(
        "站在板上的每一刻都用得上。滑着滑着觉得别扭，先回到这个姿势。",
        "Every moment on the board, and the starting point of every lesson that follows. When something feels wrong as you ride, come back to it first.",
        "In jedem Moment auf dem Brett, und jede weitere Lektion beginnt damit. Fühlt sich beim Fahren etwas falsch an, geh erst hierhin zurück.",
      ),
      care: t("在平地练，旁边留一米空", "Flat ground, a metre of space around you", "Im Flachen, rundum ein Meter Platz"),
    },
    captions: {
      stance: {
        steps: {
          even: t("两脚踩平，髋在板正中间。", "Half your weight on each foot, hips over the middle.", "Auf jedem Fuß die Hälfte, Hüfte über der Brettmitte."),
          bend: t("膝盖对着脚尖，小腿轻压鞋舌。", "Bend all three a little. Shins press the tongue of the boot.", "Alle drei etwas beugen. Das Schienbein drückt an die Zunge."),
          back: t("背挺直，手松松放在板的两头上方。", "Back straight, hands loose above both ends of the board.", "Rücken gerade, Hände locker über den Brettenden."),
          look: t("只把头转向{左|右}边，看板头要去的地方。", "Shoulders in line with the board. Only your head turns {left|right}.", "Schultern parallel zum Brett. Nur der Kopf dreht nach {links|rechts}."),
          play: t("慢慢蹲、再起来，脚尖、脚跟轮流压。", "Down and up slowly, then press toes and heels in turn.", "Langsam tief und hoch, dann Zehen und Fersen belasten."),
        },
        slips: {
          waist: [
            t("腿直着，腰折下去，没有一点缓冲。", "Straight legs, bent waist: nothing to absorb a bump.", "Gerade Beine, Hüfte abgeknickt: Nichts federt mehr."),
            t("先抬起胸，再弯脚踝和膝盖。", "Lift your chest first, then bend ankles and knees.", "Erst die Brust hoch, dann Knöchel und Knie beugen."),
          ],
          stiff: [
            t("像根棍子，板一晃人就跟着晃。", "Stiff as a pole, you wobble with the board.", "Steif wie ein Stock wackelst du mit dem Brett."),
            t("轻轻弹两下，停在弯着的位置。", "Bounce twice, and stop where your knees are bent.", "Zweimal federn und mit gebeugten Knien stehen bleiben."),
          ],
          twist: [
            t("上身拧向前面，板会自己跑偏。", "Your chest turned forward: the board drifts off line.", "Oberkörper nach vorn gedreht: Das Brett läuft aus der Spur."),
            t("肩、髋、膝转回来，只有头朝前看。", "Keep shoulders, hips and knees in line. Turn only your head.", "Schultern, Hüfte und Knie ausrichten. Nur den Kopf drehen."),
          ],
        },
      },
    },
  },
  fall: {
    why: {
      kind: "safe",
      works: { scene: "fall_back", beat: "roll" },
      text: t(
        "第一天一定会摔。往后倒时伸手去撑，容易伤手腕。先练蹲低、收手，让屁股先着地。",
        "You will fall on day one, and a hand goes out to catch you. Practise falling low and tucked up.",
        "Am ersten Tag fällst du, und die Hand will dich auffangen. Üb, tief und klein zu fallen.",
      ),
      told: [
        t("板一滑，人往后倒", "The board slips, and you go backwards", "Das Brett rutscht, du kippst nach hinten"),
        t("伸手一撑，重量全压在手腕上", "A hand goes down: all of you on one wrist", "Hand runter: alles auf dem Handgelenk"),
        t("先蹲低，握拳，手收到胸前", "Get low, make fists, hands to your chest", "Tief gehen, Fäuste, Hände an die Brust"),
        t("坐下去，收着下巴往后滚", "Sit, chin in, and roll back", "Hinsetzen, Kinn zur Brust, abrollen"),
      ],
      sure: t("一喊“倒”就蹲低、握拳，手不外伸。", "At “fall!” you sink, make fists and keep your hands in.", "Bei „Fallen!“ gehst du tief, machst Fäuste, Hände bleiben nah."),
      helps: t("第一天一定会摔", "you will fall on day one", "am ersten Tag fällst du"),
      when: t(
        "上坡之前。先在平的软雪上练熟。",
        "You will fall on your first day, so practise it on flat, soft snow before you go onto a slope.",
        "Am ersten Tag fällst du bestimmt. Übe es deshalb im flachen, weichen Schnee, bevor du an den Hang gehst.",
      ),
      after: {
        lesson: "stance",
        text: t("站稳了也会摔。蹲得低，离雪面近，摔下去就轻些。", "A good stance saves you some falls, not all. From low down it is also a shorter way to the snow.", "Eine gute Haltung erspart dir manche Stürze, nicht alle. Von weit unten ist auch der Weg in den Schnee kürzer."),
      },
      care: t("撞了头，当天不再滑", "Hit your head? Stop for the day", "Kopf angestoßen? Schluss für heute"),
    },
    captions: {
      fall_back: {
        steps: {
          low: t("感觉要倒，马上往下蹲。", "Feel yourself going? Sink at once.", "Merkst du, dass du fällst, geh sofort tief."),
          sit: t("手握拳收在胸前，屁股先着雪。", "Fists at your chest. Your seat lands first.", "Fäuste an der Brust. Der Po landet zuerst."),
          roll: t("下巴贴胸，背弓着滚，头不碰雪。", "Chin on chest, round back, roll. The head stays off the snow.", "Kinn zur Brust, runder Rücken, rollen. Der Kopf bleibt oben."),
          wait: t("还在滑就抬起板，停稳了再放下。", "Still sliding? Hold the board up until you stop.", "Halte das Brett hoch, bis du nicht mehr rutschst."),
        },
        slips: {
          hands: [
            t("胳膊伸直去接，全砸在手腕上。", "Arms straight to catch yourself: it all hits the wrists.", "Arme gestreckt zum Abfangen: Alles trifft die Handgelenke."),
            t("手一直松松握着，摔时收到胸前。", "Keep loose fists, and pull them to your chest as you fall.", "Halt lockere Fäuste und zieh sie beim Sturz zur Brust."),
          ],
          stiff: [
            t("直挺挺倒下去，后脑勺砸在雪上。", "Stiff as a board, you go over and hit the back of your head.", "Steif nach hinten, und der Hinterkopf schlägt auf."),
            t("先蹲低，握拳收在胸前，下巴贴胸。", "Three words: sink, fists, chin.", "Drei Wörter: tief, Fäuste, Kinn."),
          ],
        },
      },
      fall_front: {
        steps: {
          low: t("膝盖往前弯，人放低，握拳收胸前。", "Knees forward, get low, fists at your chest.", "Knie nach vorn, tief gehen, Fäuste an die Brust."),
          knees: t("膝盖先落到雪上，速度就小了。", "Knees touch down first and take off the speed.", "Die Knie landen zuerst und nehmen das Tempo raus."),
          arms: t("手肘弯着，整条前臂贴着雪往前滑。", "Whole forearms down together, and slide on.", "Beide Unterarme ganz auflegen und weiterrutschen."),
          lift: t("脸抬起来，小腿往后勾，板离开雪。", "Keep your face clear and bend your knees to lift the board.", "Gesicht hoch, Unterschenkel anziehen, Brett aus dem Schnee."),
        },
        slips: {
          hands: [
            t("胳膊伸直去推雪，力顶到肩膀。", "Straight arms push at the snow, and it jars your shoulders.", "Gestreckte Arme stoßen in den Schnee, bis in die Schulter."),
            t("先弯膝蹲低，双拳收在胸前。", "Bend your knees first. Low down, the hands stay in.", "Erst die Knie beugen. Wer tief ist, streckt die Hände nicht."),
          ],
        },
      },
    },
  },
  "get-up": {
    why: {
      kind: "stand",
      works: { scene: "up_heel", beat: "stand" },
      text: t(
        "两脚绑着，坐得离板越远，起来越费劲。先把屁股挪近；还起不来，就翻过身跪着起。",
        "The further you sit from the board, the harder it is. Move in close, or roll over and kneel up.",
        "Je weiter du vom Brett sitzt, desto schwerer. Rutsch heran, oder dreh dich um und knie dich hoch.",
      ),
      told: [
        t("摔了一下，两脚还绑在板上", "You fell, both feet still strapped in", "Gestürzt, beide Füße noch in der Bindung"),
        t("离板太远，使劲也起不来", "Too far from the board: you can’t get up", "Zu weit vom Brett: Du kommst nicht hoch"),
        t("先把屁股挪到脚跟旁边", "First shuffle right up to your heels", "Rutsch erst dicht an die Fersen"),
        t("一手撑雪，一手往前伸", "One hand on the snow, one reaching out", "Eine Hand im Schnee, eine nach vorn"),
        t("重心往前一送，站起来", "Weight forward, and up", "Gewicht nach vorn, und hoch"),
      ],
      sure: t("不用人拉就能起来，站住了板不溜。", "You get up without a hand, and the board stays put.", "Du kommst ohne Hilfe hoch, und das Brett bleibt stehen."),
      helps: t("摔了、歇了，都要站起来", "after every fall and every rest", "nach jedem Sturz, nach jeder Pause"),
      when: t(
        "摔一次、歇一次，就要起来一次。太平的地方难起，挪到有一点坡的地方再试。",
        "After every fall and every rest. On ground that is too flat it is hard, so move to where it slopes a little.",
        "Nach jedem Sturz und jeder Pause. Wo es zu flach ist, fällt es schwer: Rutsch dorthin, wo es ein wenig geneigt ist.",
      ),
      after: {
        lesson: "fall",
        text: t("摔会了，接着就是起来。朝前摔、朝后摔，起来的办法不一样。", "You can fall; next comes getting up. As you may land on your seat or your knees, there are two ways up.", "Fallen kannst du, jetzt kommt das Aufstehen. Mal landest du auf dem Po, mal auf den Knien, also gibt es zwei Wege."),
      },
      care: t("起身前，先看山上有没有人", "Look uphill before you stand", "Vor dem Aufstehen bergauf schauen"),
    },
    captions: {
      up_heel: {
        steps: {
          dig: t("板横在坡上，后刃往雪里磕两下。", "Board across the hill. Kick the heel edge in twice.", "Brett quer zum Hang. Schlag die Fersenkante zweimal ein."),
          close: t("屁股往脚跟挪，越近越省力。", "Shuffle your seat to your heels. Closer is easier.", "Rutsch mit dem Po zu den Fersen. Je näher, desto leichter."),
          hands: t("{右|左}手在身后握拳撑住，{左|右}手往前。", "{Right|Left} fist down behind you, {left|right} hand forward.", "{Rechte|Linke} Faust hinter dir, {linke|rechte} Hand nach vorn."),
          rock: t("手一推，胸口扑到膝盖上方，一下完成。", "Push, and throw your chest over your knees in one go.", "Abdrücken und die Brust in einem Zug über die Knie werfen."),
          stand: t("脚尖一直勾着，站到膝盖还弯着就好。", "Toes stay up. Rise, but keep your knees bent.", "Zehen bleiben oben. Aufstehen, aber Knie gebeugt lassen."),
        },
      },
      up_roll: {
        steps: {
          lie: t("往后躺，腿收回来，板抬离雪面。", "Lie back, pull your legs in, lift the board.", "Leg dich zurück, zieh die Beine an, heb das Brett."),
          swing: t("板尾轻点雪，身体跟着板往{右|左}翻。", "Pivot on the tail and roll to your {right|left} with the board.", "Setz das Tail leicht auf und roll nach {rechts|links}."),
          front: t("肩膀先过去，{左|右}手撑到那边，趴下。", "Shoulder first, {left|right} hand across, down on your front.", "Schulter voran, {linke|rechte} Hand hinüber, auf den Bauch."),
          knees: t("两拳撑雪，屁股往后移，面朝山上跪好。", "Push with both fists, shift your hips back and kneel up.", "Drück dich mit beiden Fäusten zurück in den Kniestand."),
          stand: t("前刃卡稳，手一推，髋往山上送。", "Toe edge in, push off, hips uphill.", "Zehenkante fest, abdrücken, Hüfte zum Berg."),
        },
      },
      up_toe: {
        steps: {
          dig: t("面朝山上跪着，前刃戳进雪里。", "Kneel facing uphill, toe edge dug in.", "Knie dich mit Blick bergauf, Zehenkante im Schnee."),
          hands: t("两拳撑在膝盖前，屁股抬起来。", "Both fists down near your knees, seat up.", "Beide Fäuste nah an den Knien aufsetzen, Po hoch."),
          push: t("手推雪，膝盖离地，重量到脚尖。", "Push, knees off the snow, weight onto your toes.", "Abdrücken, Knie hoch, Gewicht auf die Zehen."),
          stand: t("髋往山上送，抬胸，小腿压住鞋舌。", "Hips uphill, chest up, shins against the boots.", "Hüfte zum Berg, Brust hoch, Schienbein an den Schuh."),
        },
      },
    },
  },
  skate: {
    why: {
      kind: "around",
      works: { scene: "skate", beat: "glide" },
      text: t(
        "平地上板自己不走，得用后脚蹬。步子一大，板头就左右乱摆。重心留在前脚，小步蹬。",
        "On the flat you push with your rear foot. Big strides swing the nose about, so keep them small.",
        "Im Flachen schiebst du mit dem hinteren Fuß. Große Schritte lassen die Nose pendeln: klein bleiben.",
      ),
      told: [
        t("平地上滑不动，松开后脚来蹬", "The flat won’t carry you: push with one foot", "Im Flachen läuft nichts: hinten schieben"),
        t("步子一大，板头左右乱摆", "Big strides, and the nose swings about", "Große Schritte, und die Nose pendelt"),
        t("重心一直压在前脚上", "Keep your weight on the front foot", "Das Gewicht bleibt auf dem vorderen Fuß"),
        t("小步蹬，蹬完踩回板上", "Small pushes, then foot back on the board", "Klein schieben, Fuß zurück aufs Brett"),
      ],
      sure: t("单脚滑五米，不踩地，也不歪。", "Five metres on one foot, straight, without touching down.", "Fünf Meter auf einem Fuß, gerade und ohne Absetzen."),
      helps: t("排缆车、过平地", "lift queues and flat ground", "Liftschlange und flache Stücke"),
      when: t(
        "排缆车、在坡底走动、在平地停住了，都用得上。",
        "In the lift queue, moving about at the bottom, or whenever you come to a stop on the flat: rear foot out, and push.",
        "In der Liftschlange, unten am Hang oder wenn du im Flachen stehen bleibst: hinteren Fuß lösen und schieben.",
      ),
      after: {
        lesson: "stance",
        text: t("两脚都绑着，在平地上动不了。松开后脚，还是那个站姿，重心放到前脚。", "With both feet strapped in you cannot move on the flat. Take the rear one out: the same stance, with your weight on the front foot.", "Mit beiden Füßen in der Bindung kommst du im Flachen nicht weiter. Lös den hinteren: dieselbe Haltung, das Gewicht auf dem vorderen Fuß."),
      },
      care: t("转身抬板小步挪，别拧前膝", "Do not twist on your front knee", "Das vordere Knie nicht verdrehen"),
    },
    captions: {
      skate: {
        steps: {
          over: t("重心压在{左|右}脚，膝盖弯，看前面。", "Weight on your {left|right} foot, knee bent, look ahead.", "Gewicht auf den {linken|rechten} Fuß, Knie gebeugt, Blick voraus."),
          push: t("{右|左}脚踩在板旁，别迈到{左|右}脚前面。", "{Right|Left} foot beside the board, small pushes back.", "{Rechter|Linker} Fuß neben dem Brett, kleine Schritte nach hinten."),
          glide: t("蹬两三下，{右|左}脚上板贴住后固定器。", "Two or three pushes, {right|left} foot on the board, glide.", "Zwei, drei Schritte, {rechten|linken} Fuß aufs Brett, gleiten."),
          drag: t("{右|左}脚留一半在板上，脚尖轻轻拖雪。", "Let your {right|left} toes drag. Keep half your foot on the board.", "{Rechten|Linken} Fuß halb auf dem Brett lassen, Zehen leicht schleifen."),
        },
        slips: {
          reach: [
            t("步子太大，重心跑到后脚，越走越歪。", "Big strides put your weight on the rear foot: you veer off.", "Große Schritte, Gewicht hinten: Du kommst vom Kurs ab."),
            t("人站到前脚上，后脚的步子减一半。", "Stand on the front foot, and halve your stride.", "Steh auf dem vorderen Fuß und halbiere die Schritte."),
          ],
        },
      },
    },
  },
};
