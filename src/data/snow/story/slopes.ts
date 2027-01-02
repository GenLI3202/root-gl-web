import type { LessonStory } from "@/data/lessons/told";
import { t } from "../text";
import type { SnowKindId } from "../types";

export const SLOPES_STORY: Record<string, LessonStory<SnowKindId>> = {
  "short-turns": {
    why: {
      kind: "speed",
      works: { scene: "short_turns", beat: "short" },
      text: t(
        "窄的地方大弯转不开，一急就甩肩膀，板反而迟一步。先从推坡里转一个，弯再一点点收小。",
        "Rush a tight turn with your shoulders and the board lags. Start with a sideslip, then tighten the turns.",
        "In der Enge gehen die Schultern voraus, das Brett folgt spät. Dreh aus dem Rutschen, dann immer enger.",
      ),
      told: [
        t("窄的地方，大弯转不开", "Where it is narrow, a big turn does not fit", "Wo es eng ist, passt kein großer Bogen"),
        t("一急先甩肩，板迟一步才到", "In a hurry the shoulders go, the board lags", "Die Schultern eilen voraus, das Brett hinkt"),
        t("推坡里转一个，横过来再推", "Slip, turn once, and slip again", "Rutschen, eine Kurve, wieder rutschen"),
        t("头沿直线往山下走，板在身下来回转", "Head moves straight downhill, the board turns under you", "Dein Kopf zieht gerade talwärts, das Brett dreht unter dir"),
      ],
      sure: t("六个小弯不出窄道，最后没比开头快。", "Six short turns inside the lane, and no faster at the end.", "Sechs kurze Kurven in der Gasse, am Ende nicht schneller."),
      helps: t("道窄、坡陡、人多的地方", "narrow, steep or busy runs", "enge, steile, volle Pisten"),
      when: t(
        "道窄、坡陡，或者旁边有人，大弯占不下的时候。先在缓一点、人少的坡上练熟。",
        "Where the run is narrow or steep, or there are people beside you and a big turn takes too much room. Learn it first on an easier, quiet slope.",
        "Wo die Piste eng oder steil ist oder Leute neben dir fahren und ein großer Bogen zu viel Platz braucht. Üb es zuerst an einem leichteren, leeren Hang.",
      ),
      after: {
        lesson: "shape",
        text: t(
          "弯转圆了，速度就管得住。可是圆弯占地方，道一窄，得把同样的弯收小。",
          "Round turns keep your speed down, but they take a lot of room. On a narrow run the same turn has to get smaller.",
          "Runde Kurven halten das Tempo, brauchen aber viel Platz. Auf einer engen Piste muss dieselbe Kurve kleiner werden.",
        ),
      },
      care: t("别停在窄处，或上面看不见的地方", "Never stop where it is narrow or people above can’t see you", "Nie an Engstellen halten oder wo man dich von oben nicht sieht"),
    },
    captions: {
      short_turns: {
        steps: {
          slip: t("推坡下去，心里画一条三五米宽的窄道。", "Slip down a lane you picture, three to five metres wide.", "Rutsch in einer gedachten Gasse, drei bis fünf Meter breit."),
          one: t("蹲低，{左|右}膝先往弯里去，板转过来。", "Stay low. Guide your {left|right} knee into the turn first.", "Bleib tief. Führe das {linke|rechte} Knie zuerst in die Kurve."),
          across: t("板一横，又是推坡，速度就掉下来。", "Once across you are slipping again, and you slow down.", "Quer heißt wieder rutschen, und du wirst langsamer."),
          short: t("推坡越来越短，直到每拍转一个弯。", "Shorten each sideslip until you make one turn per beat.", "Rutsch immer kürzer, bis du pro Schlag eine Kurve fährst."),
        },
        slips: {
          swing: [
            t("肩膀先甩出去，板迟一步才扫过来。", "The shoulders swing first, the board whips round late.", "Erst fliegen die Schultern, dann wischt das Brett nach."),
            t("{左|右}膝先动，肩膀晚一点再跟。", "{Left|Right} knee first. The shoulders follow a little later.", "Zuerst das {linke|rechte} Knie, die Schultern etwas später."),
          ],
          open: [
            t("板还没横过来就换刃，越转越快。", "Change edges before the board is across and you speed up.", "Du kantest um, bevor das Brett quer ist, und wirst schneller."),
            t("等板横过来，慢下来了，再转下一个。", "Wait until it is across and you have slowed. Then turn.", "Warte, bis das Brett quer steht und du langsamer bist."),
          ],
        },
      },
    },
  },
  black: {
    why: {
      kind: "safe",
      works: { scene: "black_in", beat: "stop" },
      text: t(
        "站在黑道口，心一慌就抢着转，两三个弯就收不住。先把第一个弯转圆、停住，再往下。",
        "At the top, nerves make you hurry, and soon you cannot stop. Make one round turn, stop, then go on.",
        "Aus Angst leitest du die nächste Kurve zu früh ein und wirst zu schnell. Fahr die erste rund und stopp.",
      ),
      told: [
        t("站在黑道口，下面很陡", "The top of a black run, and it is steep", "Oben an der schwarzen Piste: steil"),
        t("弯没转完就抢，越来越快", "Turns cut short: faster and faster", "Kurven abgekürzt: immer schneller"),
        t("第一个弯转圆，停得住", "One round turn, and you can stop", "Eine runde Kurve, und du stehst"),
        t("半路摘板，脚下抓不住雪", "Board off halfway: nothing grips", "Brett ab im Hang: nichts greift"),
        t("板不摘，推坡飘到边上", "Board on, slip over to the side", "Brett dran, zum Rand rutschen"),
      ],
      sure: t("第一弯停得住，也能推坡、落叶飘下来。", "One turn and stop. Slipping and drifting work too.", "Eine Kurve, Halt. Rutschen und fallendes Blatt sitzen auch."),
      helps: t("红道、黑道上陡的一段", "steep stretches on red and black", "steile Stücke auf Rot und Schwarz"),
      when: t(
        "蓝道、红道上已经想停就停，雪不硬，看得清，腿也不累。第一次挑一条短的，旁边就有容易的道。",
        "When you can stop at will on blue and red, the snow is not hard, you can see well and your legs are fresh. For the first time pick a short one with an easier run beside it.",
        "Wenn du auf Blau und Rot jederzeit anhalten kannst, der Schnee nicht hart ist, die Sicht gut und die Beine frisch. Nimm beim ersten Mal eine kurze mit einer leichteren Piste daneben.",
      ),
      after: {
        lesson: "short-turns",
        text: t(
          "小弯能管住速度了。黑道更陡，难的是第一个弯，还有滑不下去的时候怎么办。",
          "Short turns keep your speed in hand. A black run is steeper: what is hard is the first turn, and knowing what to do if you can’t ride on.",
          "Kurze Kurven halten das Tempo im Griff. Eine schwarze Piste ist steiler: Schwer ist die erste Kurve, und zu wissen, was du tust, wenn du nicht weiterkommst.",
        ),
      },
      care: t("雪硬的陡坡上，别摘板", "Hard snow on a steep slope: keep the board on", "Steil und hart: Brett anlassen"),
    },
    captions: {
      black_in: {
        steps: {
          look: t("停在边上，先看上面，再看下面哪里停。", "Stop at the side. Look uphill, then pick a spot to stop below.", "Halt am Rand. Schau bergauf und wähl unten einen Haltepunkt."),
          first: t("蹲低换刃，{左|右}髋往山下送，弯要最圆。", "Change low, {left|right} hip downhill, as round as you can.", "Tief umkanten, {linke|rechte} Hüfte talwärts. Ganz rund."),
          stop: t("转到横着，停住。停得住，再走。", "Right across, and stop. Only then go on.", "Ganz quer, und anhalten. Erst dann weiter."),
          small: t("后面的弯小一点，每个都转到横。", "Then smaller turns, every one finished right across.", "Dann kleinere Kurven, jede bis ganz quer."),
        },
        slips: {
          rush: [
            t("弯没转完就抢，两三个就收不住。", "You rush on, and two or three turns later you cannot stop.", "Du hetzt weiter, und nach zwei, drei Kurven hältst du nicht."),
            t("第一个弯转到横，停稳，再转下一个。", "Finish the first right across and stop. Then the next.", "Die erste bis ganz quer fahren, anhalten. Dann die nächste."),
          ],
        },
      },
      black_out: {
        steps: {
          slip: t("板不摘，坐低，后刃慢慢推坡。", "Board on, sit low, and slip down slowly on your heel edge.", "Brett dran. Tief sitzen, auf der Fersenkante abrutschen."),
          leaf: t("{左|右}脚踩重，斜着飘到雪道边上。", "Weight on the {left|right} foot, and drift across to the side.", "{Linken|Rechten} Fuß belasten und schräg zum Rand treiben."),
          slide: t("还在滑：脚先转到山下，再慢慢压刃。", "Sliding? Feet downhill first, then ease an edge in.", "Rutschst du? Erst die Füße talwärts, dann langsam aufkanten."),
        },
        slips: {
          off: [
            t("半坡摘了板，脚下没有刃，站不住。", "Board off halfway down: no edge under you, no hold.", "Mitten im Hang abgeschnallt: keine Kante, kein Halt."),
            t("板别摘，坐低，后刃一点点推坡。", "Keep it on, sit low and slip down on the heel edge.", "Anlassen, tief sitzen und auf der Fersenkante rutschen."),
          ],
        },
      },
    },
  },
  bumps: {
    why: {
      kind: "stand",
      works: { scene: "bumps", beat: "fold" },
      text: t(
        "腿一绷直，碰上雪包就容易被弹起来。上包时收腿，过了包顶再伸，头保持在同一高度。",
        "Stiff legs make you bounce. Bend your knees going up, extend past the top, and keep your head level.",
        "Mit steifen Beinen wirft dich jeder Buckel hoch. Beugen, drüber, strecken: Der Kopf bleibt ruhig.",
      ),
      told: [
        t("腿直着撞上包，人被弹起来", "Straight legs: the bump throws you up", "Steife Beine: Der Buckel wirft dich hoch"),
        t("一怕往后坐，顺着沟越冲越快", "Sit back, and the trough runs away with you", "Hinten sitzen: Die Mulde reißt dich mit"),
        t("包来了收腿，过了顶再伸", "Bend your knees going up, extend your legs past the top", "Knie beugen am Buckel, Beine strecken nach der Kuppe"),
        t("在包顶换刃，到背面把弯转圆", "Change edges on top, finish round behind", "Oben umkanten, dahinter rund beenden"),
      ],
      sure: t("横穿雪包，头不升不降，板不离雪。", "Cross the bumps, head level, board on the snow.", "Beim Queren bleibt dein Kopf gleich hoch, das Brett am Schnee."),
      helps: t("被滑出一个个包的道", "runs worn into bumps", "Pisten voller Buckel"),
      when: t(
        "没压过的道，或者压过的道滑的人多了，都会出包。头几次挑包小、雪软的，旁边就是平的道。",
        "On runs that are never groomed, and on groomed ones once many people have been down. For the first few times pick small, soft bumps with a smooth run right beside them.",
        "Auf nicht präparierten Pisten, und auf präparierten, wenn viele gefahren sind. Nimm anfangs kleine, weiche Buckel mit einer präparierten Piste direkt daneben.",
      ),
      after: {
        lesson: "short-turns",
        text: t(
          "小弯能一个接一个了。雪包里的弯也这么小，只是脚下一高一低，腿得先学会吃掉高低。",
          "You can link short turns. In the bumps they are just as short, but the ground goes up and down, and your legs have to learn to take that first.",
          "Kurze Kurven kannst du verbinden. In den Buckeln sind sie genauso kurz, nur geht es auf und ab, und das müssen die Beine erst schlucken lernen.",
        ),
      },
      care: t("别停在包后面，上面看不见", "Never stop behind a bump", "Nie hinter einem Buckel anhalten"),
    },
    captions: {
      bumps: {
        steps: {
          cross: t("先只横穿，眼睛看前面两三个包。", "Just cross for now, and look two or three bumps ahead.", "Erst nur queren und zwei, drei Buckel vorausschauen."),
          fold: t("包来了，膝盖收上来，头不升。", "Up the bump your knees come up, your head does not.", "Am Buckel kommen die Knie hoch, der Kopf nicht."),
          reach: t("板头一往下，腿往沟里伸，踩着雪。", "As the nose dips, extend your legs to stay on the snow.", "Sobald die Nose sinkt, streck die Beine in die Mulde."),
          turn: t("在包顶换刃，到背面把弯转圆。", "Change edges on the top, round the turn off behind it.", "Oben umkanten, auf der Rückseite rund zu Ende fahren."),
        },
        slips: {
          stiff: [
            t("腿直着撞上包，人被弹离了雪。", "Straight legs meet the bump, and it throws you off the snow.", "Steife Beine: Der Buckel wirft dich vom Schnee."),
            t("板头一碰到包，膝盖就往胸口收。", "As the nose meets the bump, lift your knees toward your chest.", "Sobald die Nose den Buckel berührt, Knie Richtung Brust."),
          ],
          gully: [
            t("往后坐，板头翘着，顺沟越冲越快。", "Sitting back: the nose is light, and the trough takes you.", "Hinten sitzen: Nose leicht, und die Mulde reißt dich mit."),
            t("肚子回到两脚之间，到包顶就换刃。", "Belly back between your feet, change edges on the top.", "Bauch zurück zwischen die Füße, und oben umkanten."),
          ],
        },
      },
    },
  },
};
