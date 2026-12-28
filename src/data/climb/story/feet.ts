import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { ClimbKindId } from "../types";

export const FEET_STORY: Record<string, LessonStory<ClimbKindId>> = {
  "feet-toes": {
    why: {
      kind: "stay",
      works: { scene: "toes", beat: "pivot" },
      text: t(
        "顺脚用脚心踩，胯会被顶住，转不动。改用鞋尖：放上去就不挪，还能原地转、换脚。",
        "Stand on your arch and your hips are blocked. On the tip of the shoe you can turn and swap feet.",
        "Auf der Fußmitte ist die Hüfte blockiert. Auf der Spitze kannst du drehen und umtreten.",
      ),
      told: [
        t("下一步，要踩这个小脚点", "Next you have to use this small foothold", "Als Nächstes kommt dieser kleine Tritt"),
        t("像走路那样，用脚心踩上去", "As if walking, you use the middle of the foot", "Wie beim Gehen nimmst du die Fußmitte"),
        t("胯被顶住了，转不过去", "Your hips are blocked and cannot turn", "Die Hüfte ist blockiert, nichts dreht"),
        t("换成鞋尖，放上去就不挪", "Use the tip of the shoe, and leave it there", "Nimm die Schuhspitze und lass sie stehen"),
        t("鞋尖不挪，胯也能转过去", "The toe stays, and your hips can turn", "Die Spitze bleibt, die Hüfte dreht sich"),
      ],
      sure: t("每一步都没出声，也没挪第二次。", "One whole climb, no sound from your feet, no second try.", "Ein ganzer Boulder ohne Trittgeräusch und ohne Nachsetzen."),
      helps: t("每一步都在用", "every single step", "bei jedem Schritt"),
      when: t(
        "每一步都用得上，脚点越小越要踩得准。下一步要用另一只脚站同一个点，就得换脚。",
        "You use it at every step of every climb. The smaller the foothold, the more exact you have to be, and when the next move needs the other foot on the same hold, you swap.",
        "Du brauchst es bei jedem Schritt. Je kleiner der Tritt, desto genauer musst du stehen. Und wenn der nächste Zug den anderen Fuß auf demselben Tritt braucht, wechselst du.",
      ),
      care: t("先在紧挨垫子的低处练换脚", "Practise the swap close to the mat", "Den Fußwechsel dicht über der Matte üben"),
    },
    captions: {
      toes: {
        steps: {
          look: t("眼睛盯着脚点，直到脚放上去。", "Keep your eyes on the foothold until the foot is on it.", "Schau auf den Tritt, bis der Fuß darauf steht."),
          place: t("大脚趾内侧的鞋尖，轻轻放上去。", "The tip of the shoe by the big toe, set down gently.", "Die Schuhspitze am großen Zeh, sanft aufsetzen."),
          weight: t("重心移过去，脚跟放稳不抖。", "Move your weight over it. The heel stays still.", "Gewicht darüber bringen. Die Ferse bleibt ruhig."),
          pivot: t("左右转一转胯，脚尖不离点。", "Turn your hips left and right. The toe stays on.", "Dreh die Hüfte hin und her. Die Spitze bleibt stehen."),
          clear: t("先移开重心，右脚再往外挪一点。", "To swap: take the weight off, then make some room.", "Zum Wechseln erst entlasten, dann Platz machen."),
          swap: t("左脚尖从上搭好，撤右脚，左脚踩实。", "Left toe on from above, right foot off, then weight on left.", "Links von oben aufsetzen, rechts weg, dann links belasten."),
        },
        slips: {
          arch: [
            t("整只脚怼上去，胯转不动，脚跟撞墙。", "The whole foot on: hips stuck, heel against the wall.", "Der ganze Fuß drauf: Hüfte fest, Ferse an der Wand."),
            t("踩之前停半秒，看清了再放鞋尖。", "Stop for half a second, look, then set the toe.", "Halbe Sekunde warten, hinschauen, dann die Spitze setzen."),
          ],
          scrape: [
            t("没看脚就抬，在墙上刮来刮去。", "You lift without looking and scrape about on the wall.", "Ohne Hinschauen gehoben, schabt der Fuß an der Wand."),
            t("练无声脚：放上去不出声。", "Practise silent feet: set them down without a sound.", "Übe leise Füße: aufsetzen, ohne dass man es hört."),
          ],
        },
      },
    },
  },
  "feet-arms": {
    why: {
      kind: "save",
      works: { scene: "arms", beat: "long" },
      text: t(
        "停下来找点、歇手时，胳膊容易一直弯着，很快就胀。手臂放直，人挂在下面，胳膊就能省力。",
        "When you stop to look or rest, bent arms soon tire. Hang on long arms and they can ease off.",
        "Beim Schauen und Rasten ermüden gebeugte Arme schnell. Häng an langen Armen, das entlastet.",
      ),
      told: [
        t("停下来，找下一个点", "You stop to look for the next hold", "Du hältst an und suchst den nächsten Griff"),
        t("胳膊一直弯着，很快就胀了", "Arms bent all the while: soon pumped", "Die Arme bleiben gebeugt: bald sind sie dick"),
        t("手臂放直，人往下沉", "Let your arms go long and sink down", "Arme lang lassen und absinken"),
        t("胳膊省力了，再慢慢找点", "Arms at ease, now take your time to look", "Die Arme ruhen, jetzt in Ruhe schauen"),
      ],
      sure: t("除了伸手那一下，肘基本是直的。", "Except when you reach, your elbows are nearly straight.", "Außer beim Greifen sind die Ellbogen fast gestreckt."),
      helps: t("停下来看路的时候", "whenever you stop to look", "immer wenn du anhältst und schaust"),
      when: t(
        "停住的时候都用得上：找点、换脚、歇手。前提是脚站得住，胯也放对。",
        "It helps whenever you are not moving: looking for a hold, changing feet, resting. Your feet have to hold you and your hips have to be in the right place.",
        "Es hilft immer dann, wenn du dich nicht bewegst: beim Suchen, beim Fußwechsel, beim Ausruhen. Dafür müssen die Füße halten und die Hüfte richtig liegen.",
      ),
      after: {
        lesson: "feet-toes",
        text: t("脚踩稳了，可停下来看路时，胳膊还在使劲。", "Your feet are steady now, but your arms still work while you stand and look.", "Die Füße stehen sicher, aber beim Schauen arbeiten die Arme noch mit."),
      },
      care: t("肩或肘疼就停", "Stop if a shoulder or elbow hurts", "Bei Schmerz in Schulter oder Ellbogen aufhören"),
    },
    captions: {
      arms: {
        steps: {
          set: t("两手抓大点，脚踩稳，手臂伸直。", "Hands on big holds, feet steady, arms straight.", "Große Griffe, sichere Füße, Arme lang."),
          sink: t("膝盖弯下去，胯往下走，手臂不弯。", "Bend your knees and sink. The arms stay straight.", "Knie beugen, Hüfte sinken lassen. Die Arme bleiben lang."),
          shoulder: t("肩膀轻轻收住，别耸到耳朵边。", "Hold your shoulders down, away from your ears.", "Halt die Schultern unten, weg von den Ohren."),
          bent: t("肘弯成直角，胳膊就得一直使劲。", "Bend the elbow, and the arm has to work all the time.", "Ellbogen gebeugt, und der Arm muss ständig arbeiten."),
          reach: t("够下一个点的那一下，才弯臂。", "Bend the arm only for the moment you reach.", "Den Arm nur in dem Moment beugen, in dem du greifst."),
          long: t("抓到了，马上把手臂放长。", "Got it? Straight back to a long arm.", "Hast du ihn, sofort den Arm wieder lang machen."),
        },
        slips: {
          pull: [
            t("弯着胳膊把自己拉近，越找越累。", "Afraid to hang away, you pull in and your arms burn.", "Aus Angst ziehst du dich ran, und die Arme brennen."),
            t("先把手臂放长，再找下一个点。", "Long arms first, then look for the next hold.", "Erst die Arme lang, dann den nächsten Griff suchen."),
          ],
          slack: [
            t("肩膀也松掉了，人整个吊着晃。", "The shoulders go slack too, and you just dangle.", "Auch die Schultern sind schlaff, du baumelst nur."),
            t("手臂伸直，肩膀稍稍用力，别耸肩。", "Keep your arms straight and your shoulders gently engaged.", "Lass die Arme lang und spann die Schultern leicht an."),
          ],
        },
      },
    },
  },
  "feet-hips": {
    why: {
      kind: "save",
      works: { scene: "hips", beat: "in" },
      text: t(
        "直壁上，胯离墙越远，手越费力。膝盖打开，把胯靠过去；找脚点时离开一点，踩稳再靠回来。",
        "The further your hips from the wall, the harder your hands work. Open your knees and bring them in.",
        "Je weiter die Hüfte von der Wand, desto mehr leisten die Hände. Knie auf, Hüfte ran.",
      ),
      told: [
        t("直壁上没爬多久，手就累了", "On a vertical wall your hands tire early", "An der Senkrechten ermüden die Hände schnell"),
        t("胯离墙越远，手就越费力", "The further your hips, the harder you pull", "Je weiter die Hüfte, desto mehr ziehst du"),
        t("膝盖往两边打开", "Open your knees to the sides", "Öffne die Knie zur Seite"),
        t("胯贴过去，重量回到脚上", "Hips in, and the weight is on your feet", "Hüfte ran, das Gewicht steht auf den Füßen"),
      ],
      sure: t("踩稳以后，胯能自己靠到墙边。", "With your feet set, your hips find the wall by themselves.", "Stehst du sicher, kommt die Hüfte von selbst an die Wand."),
      helps: t("直壁上手很快就累", "arms tired on a vertical wall", "müde Arme an der Senkrechten"),
      when: t(
        "直壁和仰角上，踩着好点手还是累，就看看胯是不是离墙太远。斜板（向里靠的墙）相反，胯要离墙远一点，重量才压得到脚上。",
        "On vertical and overhanging walls: if your hands tire although your feet are on good holds, see whether your hips are too far out. On a slab, which leans away from you, it is the other way round: hips off the wall, so that your weight is on your feet.",
        "An der Senkrechten und im Überhang: Werden die Hände müde, obwohl die Füße gut stehen, schau, ob die Hüfte zu weit weg ist. Auf der Platte, die sich nach hinten neigt, ist es umgekehrt: Hüfte weg von der Wand, damit das Gewicht auf den Füßen liegt.",
      ),
      after: {
        lesson: "feet-arms",
        text: t("手臂放直能省力，可胯离墙太远，手指还得使劲拉。", "Straightening your arms saves effort. If your hips stay out, your fingers still have to pull hard.", "Mit gestreckten Armen sparst du Kraft. Bleibt die Hüfte weit von der Wand weg, müssen die Finger weiter kräftig ziehen."),
      },
      care: t("胯或膝盖一疼就停", "Open your legs only as far as is painless", "Beine nur so weit öffnen, wie es nicht wehtut"),
    },
    captions: {
      hips: {
        steps: {
          out: t("胯在外面，手要拉住两成多体重。", "Hips out: your hands hold over a fifth of your weight.", "Hüfte draußen: Die Hände halten über ein Fünftel von dir."),
          open: t("两膝朝两边打开，像青蛙。", "Open both knees to the sides, like a frog.", "Beide Knie zur Seite öffnen, wie ein Frosch."),
          in: t("胯送到墙边，手上只剩不到一成。", "Hips to the wall: less than a tenth is left on your hands.", "Hüfte an die Wand: An den Händen bleibt kein Zehntel."),
          peek: t("头和胯稍往旁边挪，看准脚点再踩。", "Move your head and hips to the side, then look and step.", "Zum Schauen kurz seitlich raus. Die Hände spüren es."),
          back: t("脚踩稳了，胯马上回来。", "Foot set? Hips straight back in.", "Steht der Fuß, sofort mit der Hüfte zurück."),
        },
        slips: {
          stick: [
            t("低头找脚，屁股往后坐，手替脚干活。", "You look for your feet, sit back, and the hands do the work.", "Du suchst die Füße, sitzt nach hinten, die Hände arbeiten."),
            t("看完脚，马上把胯收回来。", "Look at the foot, then bring your hips straight back.", "Fuß anschauen, dann die Hüfte sofort zurückholen."),
          ],
          knees: [
            t("膝盖朝前顶着墙，胯进不去。", "Knees against the wall: your hips cannot get in.", "Die Knie stoßen an die Wand, die Hüfte kommt nicht ran."),
            t("先把膝盖朝外打开，再送胯。", "Open the knees outward first, then move the hips in.", "Erst die Knie nach außen, dann die Hüfte ran."),
          ],
        },
      },
    },
  },
  "feet-stand": {
    why: {
      kind: "save",
      works: { scene: "stand", beat: "stand" },
      text: t(
        "手点一高就想靠胳膊拽，没几步就拉不动。先抬脚、移重心、蹬直腿，最后才伸手。",
        "A high hold makes you haul on your arms, and they give out. Foot, weight, stand, then reach.",
        "Ein hoher Griff verleitet zum Ziehen, bis nichts mehr geht. Fuß, Gewicht, aufstehen, greifen.",
      ),
      told: [
        t("下一个手点很高，光想伸手", "The next hold is high, and you just reach", "Der nächste Griff ist hoch, du greifst nur"),
        t("光靠胳膊拽，脚也离开了点", "Haul on your arms and your feet come off", "Mit den Armen ziehen: Die Füße gehen ab"),
        t("先把脚踩到高一点的点", "First put a foot on a higher hold", "Setz erst einen Fuß höher"),
        t("重心挪到这只脚上", "Move your weight over that foot", "Bring dein Gewicht über diesen Fuß"),
        t("腿快蹬直了，再伸手去够", "Nearly standing? Now reach", "Fast gestreckt? Jetzt greifen"),
      ],
      sure: t("连着五步，都是脚、移、站、手。", "Five moves in a row: foot, shift, stand, reach.", "Fünf Züge am Stück: Fuß, verlagern, aufstehen, greifen."),
      helps: t("拉不动了，还得往上", "too tired to pull yourself up", "keine Kraft mehr, aber noch weiter"),
      when: t(
        "往上走都是这个顺序。手点看着远、又拉不动时，先找一个高一点的脚点。",
        "Every move upward goes in this order. When a hold looks far and you have no pull left, do not reach yet: find a higher foothold first.",
        "Jeder Zug nach oben läuft in dieser Reihenfolge. Wirkt ein Griff weit weg und du kannst nicht mehr ziehen, greif noch nicht: Such erst einen höheren Tritt.",
      ),
      after: {
        lesson: "feet-hips",
        text: t("胯贴着墙，停着省力了。接着往上走，换腿来推。", "With your hips in, standing still is easy. But you have to go up, and now the legs do the pushing.", "Mit der Hüfte an der Wand ist Stehen leicht. Aber du musst nach oben, und jetzt schieben die Beine."),
      },
      care: t("脚踩实了再蹬", "Push only when the foot is set", "Erst abdrücken, wenn der Fuß sicher steht"),
    },
    captions: {
      stand: {
        steps: {
          foot: t("手臂伸直，一只脚踩上高一点的脚点。", "Arms stay long. Put one foot up first.", "Die Arme bleiben lang. Stell erst einen Fuß höher."),
          shift: t("胯移到那只脚上方，另一只脚就轻了。", "Move your hips over it. The other foot gets light.", "Schieb die Hüfte darüber. Der andere Fuß wird leicht."),
          stand: t("这条腿蹬直，胯贴着墙往上走。", "Straighten that leg. Your hips slide up the wall.", "Streck dieses Bein. Die Hüfte gleitet an der Wand hoch."),
          reach: t("快站直了，再伸手去抓。", "Nearly standing? Now reach.", "Fast oben? Jetzt greifen."),
          settle: t("抓到以后手臂放长，胯回到点下面。", "Then long arms again, hips back under the hold.", "Dann die Arme wieder lang, die Hüfte unter den Griff."),
        },
        slips: {
          hand: [
            t("先伸手再找脚，全靠胳膊拉。", "Hand first, feet later: it is all arms.", "Erst die Hand, dann die Füße: Alles hängt an den Armen."),
            t("出声念：脚、移、站、手。", "Say it out loud: foot, shift, stand, reach.", "Sprich mit: Fuß, verlagern, aufstehen, greifen."),
          ],
          early: [
            t("重心还没过去就蹬，人被推离墙。", "Pushing too soon shoves you off the wall.", "Zu früh gedrückt, schiebst du dich von der Wand weg."),
            t("另一只脚能轻轻抬起来了，再蹬。", "Wait until the other foot lifts off easily, then push.", "Erst wenn der andere Fuß leicht abhebt, drückst du."),
          ],
        },
      },
    },
  },
};
