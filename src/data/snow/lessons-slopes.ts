import type { SnowRef } from "./refs";
import { t } from "./text";
import type { SnowLesson } from "./types";

/** In this order, as the tree has them: short-turns, black, bumps */
export const SLOPES_LESSONS: SnowLesson[] = [
  {
    id: "short-turns",
    level: "slopes",
    title: t("快速小弯", "Short turns", "Kurzschwung"),
    lead: t(
      "大弯转不开的地方，把弯收进一条窄道里，速度还管得住。",
      "Where a big turn does not fit, keep your turns inside a narrow lane and your speed in hand.",
      "Wo kein großer Bogen passt, bleiben die Kurven in einer schmalen Gasse und das Tempo im Griff.",
    ),
    parts: [
      {
        scene: "short_turns",
        steps: [
          {
            id: "slip",
            name: t("推坡，量好窄道", "Slip, and picture the lane", "Rutschen und die Gasse abstecken"),
            text: t(
              "在心里画一条三五米宽的窄道，差不多是压雪车压过的一道。从正中间推坡下去。",
              "Picture a lane three to five metres wide, about one pass of a groomer, and sideslip down the middle of it.",
              "Denk dir eine Gasse, drei bis fünf Meter breit, etwa eine Spur der Pistenraupe, und rutsch in ihrer Mitte hinunter.",
            ),
          },
          {
            id: "one",
            name: t("只转一个", "Turn once", "Eine einzige Kurve"),
            text: t(
              "推稳了再转。蹲低，{左|右}膝先往弯里去，板在身下转过来。上身跟着走，不抢在前面。",
              "Wait until the slip is steady. Stay low and move your {left|right} knee into the turn first. Let the board turn underneath you. Your upper body follows; it does not go first.",
              "Erst ruhig rutschen. Bleib tief und führe zuerst das {linke|rechte} Knie in die Kurve. Das Brett dreht sich unter dir. Der Oberkörper geht mit, aber nicht voraus.",
            ),
          },
          {
            id: "across",
            name: t("一横过来，又是推坡", "Once across, slip again", "Quer, und wieder rutschen"),
            text: t(
              "板横过来，速度就掉下来，人已经在另一条刃上推坡了。站稳，再转回去。",
              "Once the board is across you slow down, and you are slipping again, on the other edge. Settle, then turn back.",
              "Liegt das Brett quer, wirst du langsamer und rutschst wieder, auf der anderen Kante. Ruhig werden, dann zurückdrehen.",
            ),
          },
          {
            id: "short",
            name: t("推坡越来越短", "Shorter and shorter slips", "Immer kürzer rutschen"),
            text: t(
              "每次推坡都短一点，直到弯接着弯，一拍一个。节奏快了，换刃时蹲低，进弯后再伸腿。",
              "Cut every slip shorter until turn follows turn, one to a beat. As the turns come closer together, stay low through the edge change, then extend your legs in the turn.",
              "Jedes Rutschen kürzer, bis Kurve auf Kurve folgt, eine pro Schlag. Wenn die Kurven schneller aufeinanderfolgen, bleib beim Kantenwechsel tief und streck die Beine in der Kurve.",
            ),
          },
        ],
        mistakes: [
          {
            id: "swing",
            name: t("甩肩膀", "Throwing the shoulders", "Schultern werfen"),
            look: t(
              "一急，肩膀先甩出去，板迟一步才扫过来。走成 Z 字，人站不稳，还冲出了窄道。",
              "In a hurry the shoulders go first and the board whips round late. The track is a Z, you wobble, and you end up outside the lane.",
              "In der Eile gehen die Schultern voraus, das Brett wischt zu spät herum. Die Spur wird ein Z, du wackelst und landest neben der Gasse.",
            ),
            fix: t(
              "回到推坡，站稳。{左|右}膝先动，肩膀晚一点再跟。",
              "Go back to the slip and settle. Move your {left|right} knee into the turn first and let the shoulders come a little later.",
              "Zurück ins Rutschen, ruhig werden. Zuerst das {linke|rechte} Knie in die Kurve, die Schultern kommen etwas später.",
            ),
          },
          {
            id: "open",
            name: t("弯没转横就换", "Changing before you are across", "Zu früh gewechselt"),
            look: t(
              "板头刚偏一点就抢下一个弯，没有一个弯真正减速，一个比一个快。",
              "The nose has hardly turned and you are off into the next one. No turn slows you, so each is faster than the last.",
              "Die Nose ist kaum herum, schon kommt die nächste. Keine Kurve bremst, also wird jede schneller.",
            ),
            fix: t(
              "等板横过来，感觉又在推坡了，再转下一个。",
              "Wait until the board is across and it feels like slipping again. Then turn.",
              "Warte, bis das Brett quer liegt und sich wieder wie Rutschen anfühlt. Dann drehen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "腿离板近，转得快；上身不急着跟，腿就有东西可以顶着转。",
        "Your legs are close to the board, so they turn it quickly. A body that is in no hurry gives them something to turn against.",
        "Die Beine sind nah am Brett und drehen es schnell. Ein Oberkörper, der sich Zeit lässt, gibt ihnen Halt dafür.",
      ),
      t(
        "常听说“上身要死死对着山下”。其实只要肩膀不抢在板前面甩，上身跟着转一点没关系。",
        "People say the upper body must stay locked downhill. It is enough that the shoulders do not swing ahead of the board; turning a little with it is fine.",
        "Oft heißt es, der Oberkörper müsse starr ins Tal zeigen. Es genügt, dass die Schultern dem Brett nicht vorauseilen; etwas mitdrehen ist in Ordnung.",
      ),
      t(
        "刚开始练小弯，换刃时站高一点也行。等弯接得快了，蹲低换刃才来得及。",
        "When you first practise short turns, it is fine to rise as you change edges. As the rhythm picks up, stay low so that you have time.",
        "Solange du die Kurven erst verkleinerst, darfst du zum Wechseln auch hochkommen. Folgen sie schneller aufeinander, reicht die Zeit nur, wenn du tief bleibst.",
      ),
      t(
        "看雪往哪儿喷，可以当参考：往两边喷，弯多半是圆的；全喷向山下，多半是只甩了板尾。",
        "The snow you throw is a clue: to both sides, your turns are most likely round; all of it downhill, and you most likely only swung the tail.",
        "Wohin der Schnee fliegt, gibt einen Hinweis: nach beiden Seiten, dann sind die Kurven meist rund; nur talwärts, dann hast du meist bloß das Tail geworfen.",
      ),
    ],
    drill: [
      t(
        "缓一点的坡：推坡大约十五米，转一个，再推坡，再转一个。",
        "On an easier slope: slip for about fifteen metres, turn once, slip again, turn once.",
        "Am leichteren Hang: etwa fünfzehn Meter rutschen, eine Kurve, wieder rutschen, eine Kurve.",
      ),
      t(
        "下一趟，每段推坡减短一半，直到弯接着弯，人还在窄道里。",
        "Next run, halve every slip, until turn follows turn and you are still in the lane.",
        "Beim nächsten Mal jedes Rutschen halbieren, bis Kurve auf Kurve folgt und du noch in der Gasse bist.",
      ),
      t(
        "顺了以后，不用再想着窄道。动作放小，像走路换脚一样轻。",
        "Once it flows, forget the lane. Make the movements small, as light as changing feet when you walk.",
        "Wenn es läuft, vergiss die Gasse. Mach die Bewegungen klein, so leicht wie Schritte beim Gehen.",
      ),
    ],
    pass: [
      t(
        "六个小弯连着转，人没出窄道，最后一个不比第一个快",
        "Six short turns in a row inside the lane, and the last is no faster than the first",
        "Sechs kurze Kurven am Stück in der Gasse, und die letzte ist nicht schneller als die erste",
      ),
    ],
    safety: [
      t(
        "先在缓的坡上做熟，再拿到陡的、窄的地方用。",
        "Get it solid on an easy slope before you take it anywhere steep or narrow.",
        "Erst am leichten Hang sicher werden, dann ins Steile oder Enge.",
      ),
      t(
        "起步前看上面。别停在窄的地方，也别停在上面的人看不见的地方。",
        "Look uphill before you set off. Never stop where it is narrow, or where people above cannot see you.",
        "Vor dem Losfahren nach oben schauen. Nie an engen Stellen halten, und nie dort, wo man dich von oben nicht sieht.",
      ),
      t("小弯费腿，腿累了就停。", "Short turns are hard on your legs. When they tire, stop.", "Kurze Kurven gehen in die Beine. Werden sie müde, mach Pause."),
    ],
    src: ["CASI", "CASI-L2", "AASI-activities", "AASI-performance", "DSLV-philosophy", "FIS"],
  },
  {
    id: "black",
    level: "slopes",
    title: t("黑道", "Black runs", "Schwarze Piste"),
    lead: t(
      "先看清楚该不该滑，再把第一个弯转好。还要学会怎么退到雪道边，什么时候该叫巡逻队。",
      "First decide whether to ride it at all, then make the first turn a good one. Learn too how to get to the side of the run, and when to call the ski patrol.",
      "Erst entscheiden, ob du sie überhaupt fährst, dann die erste Kurve gut machen. Lern auch, wie du an den Pistenrand kommst und wann du die Pistenrettung rufst.",
    ),
    parts: [
      {
        scene: "black_in",
        name: t("往下滑", "Riding it", "Hinunterfahren"),
        steps: [
          {
            id: "look",
            name: t("先看清楚", "Look first", "Erst schauen"),
            text: t(
              "停在边上、上面的人看得见的地方。先回头看上面有没有人，再看下面：哪里硬，哪里有坑，第一个弯转完停在哪儿。",
              "Stand at the side, where people above can see you. Look uphill for others, then down: where is it hard, where are the holes, where will you stop after your first turn?",
              "Steh am Rand, wo man dich von oben sieht. Erst bergauf schauen, ob jemand kommt, dann nach unten: Wo ist es hart, wo sind Löcher, wo hältst du nach der ersten Kurve an?",
            ),
          },
          {
            id: "first",
            name: t("第一个弯，最圆的一个", "The first turn, the roundest", "Die erste Kurve, die rundeste"),
            text: t(
              "蹲低换刃，{左|右}髋往山下那边送过去。不抢，把它转成全程最圆的一个。",
              "Change edges low, with your {left|right} hip going over to the downhill side. Take your time and make it the roundest turn of the whole run.",
              "Tief umkanten, die {linke|rechte} Hüfte geht auf die Talseite. Lass dir Zeit: Es soll die rundeste Kurve der ganzen Abfahrt werden.",
            ),
          },
          {
            id: "stop",
            name: t("转到横，停一下", "Across, and stop", "Quer, und anhalten"),
            text: t(
              "板转到横着，刃立稳，停住。停得住，才转第二个。",
              "Bring the board right across, hold the edge, and stop. Only if you can stop do you start the second turn.",
              "Das Brett ganz quer stellen, Kante halten, stehen. Nur wer anhalten kann, fährt die zweite.",
            ),
          },
          {
            id: "small",
            name: t("再接小而圆的弯", "Then small, round turns", "Dann kleine, runde Kurven"),
            text: t(
              "接下来滑快速小弯，每个都转到横着。看向雪道两侧，别盯着正下方。",
              "Go on with short turns and finish every one right across. Look to the sides of the run, not straight down it.",
              "Weiter mit kurzen Kurven, jede bis ganz quer. Schau zu den Pistenrändern, nicht gerade hinunter.",
            ),
          },
        ],
        mistakes: [
          {
            id: "rush",
            name: t("抢下一个弯", "Rushing into the next", "In die nächste hetzen"),
            look: t(
              "第一个弯没转完就急着换。陡坡上板一朝下就加速，两三个弯就收不住了。",
              "You change before the first turn is finished. On steep ground a board that points down speeds up at once, and after two or three turns you cannot stop it.",
              "Du wechselst, bevor die erste Kurve fertig ist. Im Steilen beschleunigt das Brett sofort, wenn es talwärts zeigt, und nach zwei, drei Kurven ist es nicht mehr zu halten.",
            ),
            fix: t(
              "先转完这个弯。板横过来，停稳了，再转下一个。",
              "Finish the turn with the board across the slope. Come to a stop before you start the next one.",
              "Fahr die Kurve zu Ende, bis das Brett quer zum Hang steht. Halt an, bevor du die nächste einleitest.",
            ),
          },
        ],
      },
      {
        scene: "black_out",
        name: t("滑不下去时", "If you can’t ride on", "Wenn du nicht weiterkommst"),
        steps: [
          {
            id: "slip",
            name: t("板不摘，推坡下来", "Board on, slip down", "Brett dran, hinunterrutschen"),
            text: t(
              "坐低，后刃立住，一点点推坡往下蹭。",
              "Sit low, hold your heel edge, and slip down a little at a time.",
              "Tief sitzen, die Fersenkante halten und Stück für Stück hinunterrutschen.",
            ),
          },
          {
            id: "leaf",
            name: t("落叶飘到边上", "Drift to the side", "Mit dem fallenden Blatt zum Rand"),
            text: t(
              "{左|右}脚踩重一点，斜着飘向雪道边，分几次也行。别停在中间。",
              "Put a little more weight on your {left|right} foot and drift across to the edge of the run, in several goes if you like. Do not stop in the middle.",
              "Etwas mehr Gewicht auf den {linken|rechten} Fuß und schräg zum Pistenrand treiben, gern in mehreren Etappen. Nicht in der Mitte stehen bleiben.",
            ),
          },
          {
            id: "slide",
            name: t("摔了一直往下滑", "If you fall and keep sliding", "Wenn du nach dem Sturz rutschst"),
            text: t(
              "马上把脚转到山下那边，再把刃压进雪里，慢慢加力，停稳了才站起来。冰上未必停得住，能减慢也好。坐着用后刃，趴着用前刃，都行。",
              "Turn your feet downhill at once. Then press an edge into the snow, harder bit by bit, and stand up only when you have stopped. On ice you may not stop, but slowing down still helps. Sitting on the heel edge or lying on your front with the toe edge: both work.",
              "Dreh dich sofort mit den Füßen talwärts. Dann eine Kante in den Schnee drücken, nach und nach fester, und erst aufstehen, wenn du stillliegst. Auf Eis kommst du vielleicht nicht zum Stehen, aber auch Bremsen hilft. Sitzend mit der Fersenkante oder bäuchlings mit der Zehenkante: Beides geht.",
            ),
          },
        ],
        mistakes: [
          {
            id: "off",
            name: t("在陡坡中间摘板", "Board off in the middle", "Mitten im Hang abschnallen"),
            look: t(
              "觉得滑不了，就把板摘了往下走。脚下没有刃，雪一硬，一步就滑出去。",
              "You think you cannot ride it, so you unstrap and walk. Without an edge under you, one step on hard snow and you are sliding.",
              "Du traust dich nicht weiter, schnallst ab und gehst. Ohne Kante unter dir genügt auf hartem Schnee ein Schritt, und du rutschst.",
            ),
            fix: t(
              "板留在脚上，坐低，后刃一点点推坡。雪硬、结冰的陡坡上不摘板；软雪上实在下不来，才摘了贴着边走，板拿牢。",
              "Keep the board on, sit low and slip down on your heel edge. Never take it off on a steep slope that is hard or icy. Only in soft snow, if you really cannot get down, unstrap and walk along the side, holding on to your board.",
              "Brett anlassen, tief sitzen, auf der Fersenkante hinunterrutschen. Im harten oder vereisten Steilhang nie abschnallen. Nur in weichem Schnee, wenn es wirklich nicht anders geht: abschnallen, am Rand gehen, das Brett gut festhalten.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "陡坡上，板一朝下就加速，转横了才慢下来。第一个弯转圆了，停稳了，下一个弯就能慢慢起步。",
        "On steep ground a board that points down speeds up, and only coming across slows it. Finish a round first turn with a stop, and you can start the next one slowly.",
        "Im Steilen beschleunigt das Brett, sobald es talwärts zeigt; erst quer wird es langsamer. Ist die erste Kurve rund und endet im Stand, kannst du die nächste langsam beginnen.",
      ),
      t(
        "站在坡口一发怵，人会往山上靠，{左|右}脚一轻，弯就起不来。只在这时候用一招：起弯那一下，前手往下碰到前小腿；板一转过来，手就收回。",
        "Nervous at the top, you lean into the hill, your {left|right} foot goes light and the turn will not start. Only then, use this: as you begin the turn, reach down with your front hand until it touches your front shin, and take the hand back once the board has come round.",
        "Wenn du oben Angst bekommst, lehnst du dich oft bergwärts. Der {linke|rechte} Fuß wird leicht, und die Kurve beginnt nicht. Nur dann: Greif beim Einleiten mit der vorderen Hand hinunter ans vordere Schienbein und nimm sie zurück, sobald das Brett herumkommt.",
      ),
      t(
        "有人觉得推坡下来丢人。推坡和落叶飘，本来就是下陡坡的办法。",
        "Some think slipping down is embarrassing. Sideslip and falling leaf are simply ways to get down steep ground.",
        "Manche finden es peinlich, hinunterzurutschen. Seitrutschen und fallendes Blatt sind ganz normale Mittel, um steiles Gelände hinunterzukommen.",
      ),
    ],
    blocks: [
      {
        title: t("什么时候不滑", "When to leave it", "Wann du es lässt"),
        items: [
          t("雪硬得发亮", "The snow is so hard that it shines", "Der Schnee ist so hart, dass er glänzt"),
          t("看不清路，或者人很多", "You cannot see well, or it is crowded", "Die Sicht ist schlecht, oder es ist voll"),
          t("腿累了，或者是当天最后一趟", "Your legs are tired, or it is the last run of the day", "Die Beine sind müde, oder es ist die letzte Abfahrt des Tages"),
          t("蓝道、红道上，还不能想停就停", "On blue and red runs you cannot yet stop whenever you want", "Auf Blau und Rot kannst du noch nicht jederzeit anhalten"),
          t("站在上面，看不出下面哪里停得住", "From the top you cannot see where you could stop", "Von oben ist nicht zu sehen, wo du anhalten könntest"),
        ],
      },
      {
        title: t("各地的黑道不一样", "Black is not the same everywhere", "Schwarz ist nicht überall gleich"),
        text: t(
          "颜色说的是平常的难度，不是今天的雪：一结冰，同一条道会难得多。",
          "The colour stands for the usual difficulty, not for today’s snow: on ice the same run is far harder.",
          "Die Farbe steht für die übliche Schwierigkeit, nicht für den Schnee von heute: Auf Eis ist dieselbe Piste viel schwerer.",
        ),
        rows: [
          {
            head: t("奥地利（蒂罗尔）", "Austria (Tyrol)", "Österreich (Tirol)"),
            body: t("比 40% 更陡的道，约合 22 度", "Steeper than 40%, about 22 degrees", "Steiler als 40 %, etwa 22 Grad"),
          },
          {
            head: t("瑞士", "Switzerland", "Schweiz"),
            body: t("比 25 度更陡的道，约合 47%", "Steeper than 25 degrees, about 47%", "Steiler als 25 Grad, etwa 47 %"),
          },
          {
            head: t("美国", "United States", "USA"),
            body: t(
              "黑钻只和同一个雪场里的道比。换一个雪场，难度可能差很多。",
              "A black diamond is compared only with the other runs of the same resort. Elsewhere it may be much easier or harder.",
              "Der schwarze Diamant gilt nur im Vergleich zu den anderen Pisten desselben Skigebiets. Anderswo kann er viel leichter oder schwerer sein.",
            ),
          },
        ],
      },
    ],
    drill: [
      t(
        "先在红道上短短一段陡的练：转一个弯，停住，再转一个。来回五趟。",
        "Start on a short steep stretch of a red run: one turn, stop, one turn, stop. Five times.",
        "Zuerst auf einem kurzen steilen Stück einer roten Piste: eine Kurve, anhalten, eine Kurve, anhalten. Fünfmal.",
      ),
      t(
        "在同一段上，推坡下来一趟，落叶飘下来一趟。这条退路先练熟。",
        "On the same stretch, slip down once and drift down once as a falling leaf. Know this way out before you need it.",
        "Auf demselben Stück einmal hinunterrutschen und einmal als fallendes Blatt. Diesen Ausweg solltest du kennen, bevor du ihn brauchst.",
      ),
    ],
    pass: [
      t("第一个弯转完，就停得住", "After the first turn you can stop", "Nach der ersten Kurve kannst du anhalten"),
      t(
        "不想滑了，能靠推坡和落叶飘自己下来",
        "If you have had enough, you can get down on your own by slipping and drifting",
        "Wenn du genug hast, kommst du mit Rutschen und fallendem Blatt allein hinunter",
      ),
    ],
    safety: [
      t(
        "雪硬、结冰的陡坡上，别摘板。软雪上实在下不来，才摘了贴边走，板拿牢。",
        "On a steep slope that is hard or icy, never take the board off. Only in soft snow, if you really cannot get down, walk along the side and hold on to it.",
        "Im harten oder vereisten Steilhang nie das Brett abschnallen. Nur in weichem Schnee, wenn nichts anderes geht, am Rand zu Fuß, das Brett gut festhalten.",
      ),
      t(
        "自己下不来，就停在边上，打电话找巡逻队，或者请路过的人去叫。",
        "If you cannot get down, wait at the side and call the ski patrol, or ask someone passing to fetch them.",
        "Kommst du nicht hinunter, warte am Rand und ruf die Pistenrettung oder bitte jemanden, sie zu holen.",
      ),
      t(
        "停和走都贴着雪道边，起步前看上面。",
        "Stop and walk only at the edge of the run, and look uphill before you set off.",
        "Halten und gehen nur am Pistenrand, und vor dem Losfahren nach oben schauen.",
      ),
    ],
    src: ["CASI", "gan-steeper", "tirol", "SKUS-runs", "NSAA-signs", "mammoth", "snowsafe-ice", "IFSA-arrest", "FIS"],
  },
  {
    id: "bumps",
    level: "slopes",
    title: t("雪包", "Moguls", "Buckelpiste"),
    lead: t(
      "道被滑成一个个圆包，板老把人弹起来。让腿去吃掉高低，头走一条平线。",
      "On a run worn into bumps, let your legs take the ups and downs while your head travels level.",
      "Auf einer Piste voller Buckel schlucken die Beine das Auf und Ab, der Kopf bleibt auf einer Höhe.",
    ),
    parts: [
      {
        scene: "bumps",
        steps: [
          {
            id: "cross",
            name: t("先只横穿，往前看", "Just cross, and look ahead", "Erst nur queren, weit schauen"),
            text: t(
              "先不转弯，斜着穿过去。眼睛看前面两三个包，{右|左}手放在板尾上方，肚子留在两脚之间，人就不容易往后坐。",
              "Do not turn yet, just ride across. Look two or three bumps ahead. Keep your {right|left} hand over the tail and your belly between your feet: that helps keep you from sitting back.",
              "Noch keine Kurve, nur schräg hinüber. Schau zwei, drei Buckel voraus. Halte die {rechte|linke} Hand über dem Tail und den Bauch zwischen den Füßen. So gerätst du weniger leicht in Rücklage.",
            ),
          },
          {
            id: "fold",
            name: t("包来了，膝盖收上来", "Up the bump, knees up", "Hinauf: Knie hoch"),
            text: t(
              "板头一碰到包就开始收腿：{左|右}腿先弯，{右|左}腿跟着弯，到包顶弯得最多。头顶像顶着一块平的天花板，不升也不降。",
              "As the nose meets the bump, start to fold: {left|right} leg first, then the {right|left}, deepest on the top. Ride as if a flat ceiling sat just above your helmet.",
              "Trifft die Nose den Buckel, beginnst du zu beugen: erst das {linke|rechte} Bein, dann das {rechte|linke}, ganz oben am tiefsten. Fahr, als läge eine flache Decke knapp über deinem Helm.",
            ),
          },
          {
            id: "reach",
            name: t("过了包顶，腿往下伸", "Past the top, extend your legs", "Nach der Kuppe die Beine strecken"),
            text: t(
              "板头一往下，腿就往沟里伸，板一直踩着雪。别伸到锁死，下一个包马上就来。",
              "As the nose tips down, extend your legs into the trough and keep the board pressed on the snow. Never lock them: the next bump is coming.",
              "Kippt die Nose nach unten, streckst du die Beine in die Mulde, und das Brett bleibt am Schnee. Nie ganz durchstrecken: Der nächste Buckel kommt gleich.",
            ),
          },
          {
            id: "turn",
            name: t("在包顶换刃", "Change edges on the top", "Oben umkanten"),
            text: t(
              "横穿稳了再转。包顶上板的两头悬着，最好转。腿还收着，换刃；再顺着包的背面把弯转圆，别钻进沟底。",
              "Turn once crossing feels steady. On the top, nose and tail hang free and the board turns most easily. Change edges while your legs are still folded, then finish a round turn down the back of the bump. Stay out of the bottom of the trough.",
              "Erst wenn das Queren sitzt, kommt die Kurve. Oben hängen Nose und Tail frei, da dreht das Brett am leichtesten. Umkanten, solange die Beine gebeugt sind, dann auf der Rückseite des Buckels rund zu Ende fahren. Fahr nicht bis ganz unten in die Mulde.",
            ),
          },
        ],
        mistakes: [
          {
            id: "stiff",
            name: t("腿绷直", "Straight legs", "Steife Beine"),
            look: t(
              "腿直着撞上去，包有多高，人就被顶多高。板离了雪，落下来时下一个包已经到了。",
              "You meet the bump on straight legs, and it throws your whole body up. The board leaves the snow, and by the time it lands the next bump is there.",
              "Du triffst den Buckel mit gestreckten Beinen, und er wirft den ganzen Körper hoch. Das Brett hebt ab, und wenn es landet, ist schon der nächste da.",
            ),
            fix: t(
              "慢下来，先只横穿。板头一碰到包，膝盖就往胸口收。",
              "Slow down and go back to crossing. As soon as the nose touches the bump, let your knees come up toward your chest.",
              "Langsamer, und wieder nur queren. Sobald die Nose den Buckel berührt, kommen die Knie Richtung Brust.",
            ),
          },
          {
            id: "gully",
            name: t("往后坐，顺着沟冲", "Sitting back in the trough", "Hinten sitzen, in der Mulde"),
            look: t(
              "心里一怕，人就往后坐。板头翘起来，转不动，顺着沟越冲越快。",
              "You get scared and sit back. The nose goes light, the board will not turn, and it runs down the trough faster and faster.",
              "Aus Angst setzt du dich nach hinten. Die Nose wird leicht, das Brett dreht nicht mehr und rast die Mulde hinunter.",
            ),
            fix: t(
              "肚子回到两脚之间，{右|左}手回到板尾上方。在包顶换刃，别等到沟底。",
              "Bring your belly back between your feet, {right|left} hand over the tail. Change edges on the top, not down in the trough.",
              "Bauch zurück zwischen die Füße, {rechte|linke} Hand über das Tail. Oben umkanten, nicht erst unten in der Mulde.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "腿一收一伸，板就一直压着雪。压着雪，刃才咬得住；刃咬得住，速度才管得住。",
        "Bending and extending your legs keeps the board in contact with the snow. That lets the edge grip, so you can control your speed.",
        "Beine, die beugen und strecken, halten das Brett am Schnee. Nur dann greift die Kante, und nur mit ihr hast du das Tempo im Griff.",
      ),
      t(
        "换刃时腿收着，弯里再伸开，和陡坡上一样。这里是包替人把膝盖顶上来。",
        "Low as you change edges, long in the turn: the same as on steep ground. Here it is the bump that pushes your knees up.",
        "Beim Umkanten tief, in der Kurve lang: wie im Steilen. Hier schiebt dir der Buckel die Knie hoch.",
      ),
      t(
        "常听说雪包要滑得快，一个个跳过去。其实中等、不变的速度最好滑，板也不离雪。",
        "People say bumps are for going fast and jumping from one to the next. A medium, steady speed works best, with the board on the snow.",
        "Oft heißt es, Buckel fährt man schnell und springt von einem zum nächsten. Am besten geht es mit mittlerem, gleichmäßigem Tempo und dem Brett am Schnee.",
      ),
      t(
        "做过头有两种：一直缩着不伸，过了包顶板就悬空；腿伸到锁死，下一个包又接不住。",
        "You can overdo it both ways. Stay folded, and the board hangs in the air past the top. Lock your legs, and you cannot take the next bump.",
        "Übertreiben geht in beide Richtungen: Bleibst du gebeugt, hängt das Brett nach dem Buckel in der Luft. Streckst du ganz durch, fängst du den nächsten nicht ab.",
      ),
    ],
    drill: [
      t(
        "挑包小、雪软的地方，旁边就是压过的道。横穿过去，到平的地方换刃，再穿回来。前刃、后刃各五趟。",
        "Pick small bumps in soft snow right beside a groomed run. Cross them, change edges on the flat snow, and cross back. Five times on each edge.",
        "Such dir kleine Buckel in weichem Schnee, direkt neben einer präparierten Piste. Hinüberqueren, auf der präparierten Piste umkanten, zurück. Fünfmal auf jeder Kante.",
      ),
      t(
        "头稳住了，就在包顶转一个弯，接着横穿。横穿一次比一次短，弯就连起来了。",
        "When your head stays level, turn once on a top and go on crossing. Make each crossing shorter, until the turns join up.",
        "Bleibt der Kopf ruhig, fahr oben auf einem Buckel eine Kurve und quer weiter. Jedes Queren wird kürzer, bis sich die Kurven verbinden.",
      ),
      t(
        "顺了以后不用再使劲收。腿放松，包一顶，膝盖自己就上来。",
        "Once it feels natural, ease off on pulling your knees up. Relax your legs and let the bumps lift your knees.",
        "Wenn es klappt, zieh die Knie weniger stark an. Lass die Beine locker, dann schiebt der Buckel die Knie hoch.",
      ),
    ],
    pass: [
      t(
        "横穿一片雪包，头一直在一个高度，板没离过雪",
        "You cross a field of bumps with your head level and the board never off the snow",
        "Du querst ein Buckelfeld, der Kopf bleibt auf einer Höhe, das Brett immer am Schnee",
      ),
      t(
        "连着三个包顶换刃，速度没涨上去",
        "You change edges on the top of three bumps in a row without picking up speed",
        "Du kantest auf drei Buckeln hintereinander um und wirst dabei nicht schneller",
      ),
    ],
    safety: [
      t(
        "雪硬、包上结了冰，就不去。",
        "Stay out when the snow is hard or the bumps are icy.",
        "Bei hartem Schnee oder vereisten Buckeln lass die Buckelpiste aus.",
      ),
      t(
        "别停在包后面，上面的人看不见。要停，就停到雪道边上。",
        "Never stop behind a bump: people above cannot see you. Stop at the side of the run.",
        "Halte nie hinter einem Buckel an: Von oben sieht dich niemand. Halte am Pistenrand.",
      ),
      t(
        "穿进雪包前先看上面。腿累了，就横着出去，回平的道。",
        "Look uphill before you cross into the bumps. When your legs are tired, ride out sideways to the smooth run.",
        "Schau nach oben, bevor du in die Buckel querst. Werden die Beine müde, quer hinaus auf die präparierte Piste.",
      ),
    ],
    src: ["CASI", "CASI-L2", "AASI-NW", "SBSSV", "gan-steeper", "CAN-green", "FIS"],
  },
];

/** What these lessons cite and no lesson before them does */
export const SLOPES_REFS: Record<string, SnowRef> = {
  "CASI-L2": {
    text: "CASI. Level 2 Course Guide. Checked January 2027.",
    url: "https://members.casi-acms.com/documents/LEVEL%202%20COURSE%20GUIDE-EN.pdf",
  },
  "AASI-activities": {
    text: "PSIA-AASI. National Snowboard Activities List, v1.0. 2026.",
    url: "https://thesnowpros.org/wp-content/uploads/2026/10/PSIA-AASI_National_Snowboard_Activities_List_v1.0_10_26.pdf",
  },
  "gan-steeper": {
    text: "Gan A (PSIA-AASI National Team). Intermediate snowboarding techniques and tips, on steeper terrain. REI.",
    url: "https://www.rei.com/learn/expert-advice/intermediate-snowboarding-techniques-and-tips.html",
  },
  "SKUS-runs": {
    text: "SKUS. Richtlinien für Anlage, Betrieb und Unterhalt von Schneesportanlagen. 2025, no. 18.",
    url: "https://www.skus.ch/admin/data/files/file/file/58/2025_schneesportanlagen_richtlinien_rabu_skus_de_fr.pdf",
  },
  "NSAA-signs": {
    text: "National Ski Areas Association (NSAA). Trail signage. Checked January 2027.",
    url: "https://nsaa.org/NSAA/NSAA/Safety/Trail_Signage/Trail_Signage.aspx",
  },
  "snowsafe-ice": {
    text: "SnowSafe. Alpine safety, on ice. Checked January 2027.",
    url: "https://www.snowsafe.org.au/alpine-safety",
  },
  "IFSA-arrest": {
    text: "International Freeskiers & Snowboarders Association (IFSA). Self arrest. 2027.",
    url: "https://ifsafreeride.org/wp-content/uploads/2026/05/2027-Self-Arrest.pdf",
  },
  "AASI-NW": {
    text: "PSIA-AASI Northwest. Snowboard Certification Guide 2022–23, p. 33 (bumps).",
    url: "https://www.psia-nw.org/wp-content/uploads/2022/12/2022_23-Snowboard-Certification-Guide.pdf",
  },
  SBSSV: {
    text: "Salzburger Berufsskilehrer und Snowboardlehrer Verband (SBSSV). Snowboard handout, p. 35 (Buckelpiste). Checked January 2027.",
    url: "https://www.sbssv.at/fileadmin/userdaten/bilder/elearning/wissen/sbssv-snowboard-druck.pdf",
  },
};
