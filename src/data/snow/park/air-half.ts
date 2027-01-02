import type { LessonStory } from "@/data/lessons/told";
import type { SnowRef } from "../refs";
import { t } from "../text";
import type { SnowKindId, SnowLesson } from "../types";

/** What this lesson cites and no lesson before it does */
export const AIR_HALF_REFS: Record<string, SnowRef> = {
  "addiction-jump-fs": {
    text: "Snowboard Addiction. How to Frontside 180 on Park Jumps.",
    url: "https://snowboardaddiction.com/blogs/training-education/how-to-frontside-180-on-park-jumps",
  },
  "addiction-jump-bs": {
    text: "Snowboard Addiction. How to Backside 180 on Park Jumps.",
    url: "https://snowboardaddiction.com/blogs/training-education/how-to-backside-180-on-park-jumps",
  },
  "bible-jump-180": {
    text: "Snowboard Bible. Frontside 180 (park jump).",
    url: "https://sbsweet.com/snowboard-bible/entries/frontside-180-park-jump/",
  },
  "kac-180": {
    text: "Key Aspects Coaching. 180 rotation and in-air stability.",
    url: "https://www.keyaspectscoaching.com/freestyle-tips/tips-monday-180-rotation-in-air-stability/",
  },
  "edshreds-fs180": {
    text: "Ed Shreds. How to Frontside 180 on a Snowboard.",
    url: "https://www.edshreds.com/how-to-frontside-180-on-a-snowboard/",
  },
};

export const AIR_HALF: SnowLesson = {
  id: "air-half",
  level: "park",
  title: t("跳台 180", "The 180 off a small jump", "180 über einen kleinen Kicker"),
  lead: t(
    "同一个小跳台，加半圈：到沿那一下头和肩先带，板离了沿才转，反脚落在落地坡上。这里只教外转（frontside），胸口先朝山下，看得见落地。",
    "The same small jump, plus half a turn: head and shoulders lead right at the lip, the board turns once it has left, and you land switch. We teach frontside only: your chest faces downhill first, so you see where you land.",
    "Derselbe kleine Kicker, dazu eine halbe Drehung: Genau an der Kante führen Kopf und Schultern, das Brett dreht erst danach, gelandet wird switch. Hier nur Frontside: Die Brust zeigt zuerst ins Tal, du siehst also die Landung.",
  ),
  parts: [
    {
      scene: "air_half",
      steps: [
        {
          id: "line",
          name: t("直着来，后刃轻轻吃住", "Straight in, a touch of heel edge", "Gerade anfahren, Fersenkante leicht belasten"),
          text: t(
            "起滑点和直飞时一样。板头对正台子，后刃轻轻吃住雪，身后只留一条细线。胸口对着板的侧面，一直保持到起跳沿。",
            "Start from the same spot as for the straight jump. Point the nose at the ramp with a light hold on the heel edge, so that you leave one thin line behind you. Your chest faces the side of the board, and stays that way up to the lip.",
            "Von derselben Stelle losfahren wie beim geraden Sprung. Nose auf die Schräge richten und die Fersenkante nur leicht greifen lassen, sodass hinter dir eine dünne Linie bleibt. Die Brust zeigt zur Seite des Bretts, und das bleibt so bis zur Absprungkante.",
          ),
        },
        {
          id: "lip",
          name: t("到沿蹬完，头和前肩先带", "Push ends at the lip, head and front shoulder lead", "Abstoß endet an der Kante, Kopf und vordere Schulter führen"),
          text: t(
            "两条腿一起蹬，到起跳沿正好蹬完，板头还指着前面。就在蹬完的那一下，头和前肩转向山下，前手跟着往外带。",
            "Push with both legs and finish at the lip, with the nose still pointing ahead. In that very moment, turn your head and front shoulder downhill and let your front arm move out to the side.",
            "Mit beiden Beinen abstoßen und genau an der Kante fertig sein, die Nose zeigt noch nach vorn. Genau in diesem Moment drehen Kopf und vordere Schulter ins Tal, der vordere Arm geht nach außen mit.",
          ),
        },
        {
          id: "tuck",
          name: t("收膝，板跟着转", "Knees up, the board follows", "Knie hoch, das Brett folgt"),
          text: t(
            "膝盖往胸口收，人缩小一点，板就从脚下跟过来。用不着甩，肩膀开了头，髋和腿会接着转。",
            "Draw your knees toward your chest. Make yourself a little smaller, and the board comes round beneath you. No need to throw anything: the shoulders begin, hips and legs carry on.",
            "Die Knie zur Brust ziehen. Machst du dich etwas kleiner, kommt das Brett unter dir nach. Kein Schwungholen nötig: Die Schultern fangen an, Hüfte und Beine drehen weiter.",
          ),
        },
        {
          id: "eyes",
          name: t("盯着落地坡", "Eyes on the landing", "Blick in die Landung"),
          text: t(
            "板横过来时，胸口正朝山下，落地坡就在眼前。眼睛停在要落的地方，直到两脚落稳。低头看板，后半圈多半就转不完。",
            "When the board is across, your chest faces straight downhill and the landing lies in front of you. Keep your eyes on the spot until both feet are down. Look at the board instead, and the second half of the turn will most likely fall short.",
            "Steht das Brett quer, zeigt die Brust genau ins Tal, und die Landung liegt vor dir. Der Blick bleibt auf der Stelle, bis beide Füße stehen. Schaust du aufs Brett, fehlt dir meist die zweite Hälfte der Drehung.",
          ),
        },
        {
          id: "land",
          name: t("反脚，两脚一起落", "Land switch, both feet at once", "Switch landen, beide Füße zugleich"),
          text: t(
            "板头板尾对调了。伸腿去够坡，两只脚同时碰到，膝盖马上弯下去，转动就停住。重心在两脚中间，略靠山下那只脚，反脚直着滑出去。",
            "Nose and tail have changed places. Reach for the slope, touch with both feet at once and bend your knees straight away: that stops the turn. Stay between your feet, a little toward the downhill one, and ride out straight in switch.",
            "Nose und Tail haben die Plätze getauscht. Die Beine zum Hang strecken, beide Füße zugleich aufsetzen und sofort in die Knie: Das stoppt die Drehung. Der Schwerpunkt bleibt zwischen den Füßen, etwas näher am talseitigen, und du fährst switch gerade hinaus.",
          ),
        },
      ],
      mistakes: [
        {
          id: "early",
          name: t("抢跑：没到沿就转", "The false start: turning before the lip", "Der Frühstart: drehen vor der Kante"),
          look: t(
            "在起跳坡上就把肩膀甩出去，板横着搓雪。速度掉了，人飞歪了，空中只转到一半。落地时靠山下的前刃卡住，人往前趴。",
            "The shoulders go while you are still on the ramp, and the board skids across. You lose speed, fly off crooked and get only halfway round. On landing the toe edge, now downhill, catches, and you go down on your front.",
            "Die Schultern drehen schon auf der Schräge, und das Brett rutscht quer. Du verlierst Tempo, fliegst schief ab und kommst nur halb herum. Beim Landen verkantet die talseitige Zehenkante, und du fällst nach vorn.",
          ),
          fix: t(
            "先直飞两趟，滑完回头看起跳坡上的痕迹：一条细线才算。再加上转：胸口一直对着板的侧面，到沿蹬完的那一下才离开。",
            "Do two straight jumps first and then look at your track on the ramp: only one thin line counts. Then add the turn, and keep your chest facing the side of the board until the push ends at the lip.",
            "Erst zweimal gerade springen und danach deine Spur auf der Schräge anschauen: Nur eine dünne Linie zählt. Dann kommt die Drehung dazu, und die Brust bleibt zur Brettseite gerichtet, bis der Abstoß an der Kante zu Ende ist.",
          ),
        },
        {
          id: "back",
          name: t("坐滑梯：反脚往后坐", "The slide: sitting back in switch", "Die Rutsche: switch nach hinten gesetzt"),
          look: t(
            "半圈转完了，重心却留在靠山上的那只脚上。板往山下溜，脚跟着走，人没跟上，就往后坐倒。",
            "The turn is complete, but your weight stays on the uphill foot. The board runs off down the slope and takes your feet with it. You are left behind, and sit down.",
            "Die halbe Drehung ist fertig, aber das Gewicht bleibt auf dem bergseitigen Fuß. Das Brett läuft ins Tal davon und nimmt die Füße mit. Du kommst nicht hinterher und setzt dich.",
          ),
          fix: t(
            "落地时把胸口放到两脚正中间，再往山下那只脚挪一点。先在缓坡上练反脚直滑，能一边滑一边蹲起，再回台子上来。",
            "As you land, bring your chest midway between your feet, then a little toward the downhill one. First glide straight in switch on a gentle slope until you can bend and rise as you go, then come back to the jump.",
            "Beim Landen die Brust mittig zwischen die Füße bringen, dann etwas zum talseitigen Fuß. Übe erst auf flachem Hang, switch geradeaus zu gleiten und dabei tief und wieder hoch zu gehen. Dann zurück zum Kicker.",
          ),
        },
      ],
    },
  ],
  points: [
    t(
      "往哪飞，离沿那一下就定了，空中改不了。起跳坡上板一横，速度和方向一起丢；离了沿，板下面没有摩擦，肩膀一带它就过来。",
      "Where you fly is settled as you leave the lip; nothing in the air changes it. Turn the board on the ramp and you lose speed and direction together. Off the lip nothing holds the board, and it follows your shoulders.",
      "Wohin du fliegst, entscheidet sich an der Absprungkante, in der Luft änderst du daran nichts. Stellst du das Brett auf der Schräge quer, verlierst du Tempo und Richtung zugleich. Nach der Kante hält nichts mehr das Brett, und es folgt den Schultern.",
    ),
    t(
      "看着像转得不够用力，根子多半是转早了，或者眼睛离开了落地坡。半圈只要一点点劲，甩得猛反而容易转过头。",
      "It looks as if you had not turned hard enough. Mostly you turned too early, or your eyes left the landing. Half a turn takes very little; throw yourself round and you easily turn too far.",
      "Es sieht aus, als hättest du nicht kräftig genug gedreht. Meist hast du aber zu früh gedreht oder nicht mehr in die Landung geschaut. Eine halbe Drehung braucht wenig; mit viel Schwung drehst du leicht zu weit.",
    ),
    t(
      "落地坡是斜的。在坡上还像平地那样站直，就等于往山上靠，板会先走。上身跟着坡斜过去，人才在板的正上方。",
      "The landing is a slope. Stand upright on it as you would on the flat, and you are really leaning uphill, so the board leaves without you. Tilt your upper body with the slope and you are right over the board.",
      "Die Landung ist ein Hang. Stehst du dort so aufrecht wie im Flachen, lehnst du in Wahrheit zum Berg, und das Brett fährt dir davon. Neigst du den Oberkörper mit dem Hang, stehst du genau über dem Brett.",
    ),
    t(
      "差一点没转完时，让靠山上的后刃先轻轻碰雪，把剩下的一点搓过来。靠山下的前刃别先碰。",
      "If you come down just short of the half turn, let the heel edge, which is uphill, touch lightly first and skid the rest of the way. Never the toe edge first: it is downhill.",
      "Fehlt bei der Landung noch ein kleines Stück, setz zuerst leicht die bergseitige Fersenkante auf und rutsch den Rest herum. Nie zuerst die talseitige Zehenkante.",
    ),
    t(
      "内转（backside）背先朝山下，用前刃起跳，起跳更顺手；难在落地的时候看不见落地坡。等外转每次都稳了再学。",
      "Backside your back faces downhill first and you take off from the toe edge. The take-off feels easier; the hard part is that you cannot see the landing. Leave it until frontside works every time.",
      "Backside zeigt zuerst der Rücken ins Tal, und du springst von der Zehenkante ab. Der Absprung fällt leichter, schwer ist, dass du die Landung nicht siehst. Lern ihn erst, wenn Frontside jedes Mal klappt.",
    ),
  ],
  drill: [
    t(
      "缓绿道上跳转 180，十次。两脚一声落地，反脚直着滑走，才上台。",
      "Ten 180s off the snow on a gentle green run. Go to the jump once you land them with one sound and ride on straight in switch.",
      "Auf einer flachen Piste zehn 180er im Sprung. Erst zum Kicker gehen, wenn du mit einem Geräusch landest und switch gerade weiterfährst.",
    ),
    t(
      "同一个小跳台，先直飞两趟，起滑点不变。这两趟只管后刃那条细线。",
      "On the same small jump, two straight runs from the same starting spot. In these two, care only about the thin line of the heel edge.",
      "Am selben kleinen Kicker zweimal gerade springen, vom selben Startpunkt. Dabei zählt nur die dünne Linie der Fersenkante.",
    ),
    t(
      "第三趟加上转：离沿前胸口对着板的侧面，离沿后眼睛盯住落地坡。",
      "On the third run add the turn: up to the lip your chest faces the side of the board, after it your eyes stay on the landing.",
      "Beim dritten Mal kommt die Drehung dazu: Bis zur Kante zeigt die Brust zur Brettseite, danach bleibt der Blick in der Landung.",
    ),
  ],
  pass: [
    t(
      "连着三趟：起跳坡上只有一条细线，两脚一声落在落地坡上，反脚直着滑出去",
      "Three in a row: one thin line on the ramp, one sound on the landing, and out straight in switch",
      "Dreimal hintereinander: eine dünne Linie auf der Schräge, ein Geräusch in der Landung und switch gerade hinaus",
    ),
  ],
  safety: [
    t(
      "还是那个最小的、中间填实的台。直飞还会晃，或者反脚还滑不稳，先别加转。",
      "Stay on the smallest jump with a solid table. If your straight jumps still wobble or you are not steady in switch, do not add the turn yet.",
      "Bleib beim kleinsten Kicker mit durchgehendem Table. Wackelt der gerade Sprung noch oder fährst du switch noch unsicher, lass die Drehung weg.",
    ),
    t(
      "转还是不转，起滑之前就定好。到了起跳坡上心里没底，就直飞过去，别转一半。",
      "Decide whether to turn before you drop in. If you are unsure on the ramp, go straight over; do not half turn.",
      "Entscheide vor dem Losfahren, ob du drehst. Bist du auf der Schräge unsicher, spring gerade, statt halb zu drehen.",
    ),
    t(
      "前一个走了，落地坡空了，才下。落地以后是反脚，也要马上滑到边上，不在落地坡上停。",
      "Go only when the rider before you has left and the landing is clear. You land in switch, but still ride off to the side at once; never stop on the landing.",
      "Erst fahren, wenn die vorige Person weg und die Landung frei ist. Auch switch gilt: sofort zur Seite hinausfahren, nie in der Landung anhalten.",
    ),
    t(
      "没转完多半往前趴：手握拳，膝盖和前臂着地。往后坐倒就收下巴，手握拳放在胸前，别往后撑。头盔、护腕戴好，有护背就穿上。",
      "Fall short of the turn and you most likely go forward: fists closed, onto knees and forearms. If you sit down backward, tuck your chin and keep your fists at your chest; do not reach back. Wear a helmet and wrist guards, and a back protector if you have one.",
      "Reicht die Drehung nicht, fällst du meist nach vorn: Fäuste machen, auf Knie und Unterarme. Setzt du dich nach hinten, Kinn zur Brust und Fäuste vor die Brust, nicht nach hinten abstützen. Helm und Handgelenkschützer tragen, wenn vorhanden auch einen Rückenschutz.",
    ),
  ],
  src: ["CASI", "CASI-park", "addiction-jump-fs", "addiction-jump-bs", "bible-jump-180", "kac-180", "edshreds-fs180"],
};

export const AIR_HALF_STORY: LessonStory<SnowKindId> = {
  why: {
    kind: "steer",
    works: { scene: "air_half", beat: "tuck" },
    text: t(
      "在起跳坡上就转，板一搓，人就飞歪，半圈也转不完。到了沿再带肩膀，板自己跟过来。",
      "Turn on the ramp and you skid and fly off crooked. Let the shoulders go at the lip: the board follows.",
      "Drehst du schon auf der Schräge, fliegst du schief ab. Schultern erst an der Kante: Das Brett folgt.",
    ),
    told: [
      t("还没到起跳沿，就急着转", "Not at the lip yet, and already turning", "Noch vor der Kante, schon am Drehen"),
      t("飞歪了，只转一半，前刃卡住", "Crooked, only halfway round: the toe edge catches", "Schief, nur halb herum: verkantet"),
      t("直着上去，胸口对着板的侧面", "Straight up, chest facing the board's side", "Gerade hinauf, Brust zur Brettseite"),
      t("到沿才转，胸口先朝山下", "At the lip, turn: chest downhill first", "An der Kante drehen: Brust ins Tal"),
      t("盯着落地坡，反脚两脚一起落", "Eyes on the landing, both feet, switch", "Blick in die Landung, beidfüßig switch"),
    ],
    sure: t("起跳坡上一条细线，落地只有一声。", "One thin line on the ramp, one sound on landing.", "Eine dünne Linie auf der Schräge, ein Geräusch beim Landen."),
    helps: t("公园里的第一个转体，也能从小雪包上反脚滑走", "your first spin in the park, and riding off a bump in switch", "die erste Drehung im Park und switch von einem Buckel wegfahren"),
    when: t(
      "小跳台直飞每次都稳，平地上跳转 180 落地只有一声，反脚也能直着滑稳以后。还是同一个台，同一个起滑点，只多半圈。",
      "Once you are steady over the small jump every time, land your 180s off the snow with one sound and ride straight in switch. It is the same jump and the same starting spot, with half a turn more.",
      "Sobald du jedes Mal ruhig über den kleinen Kicker kommst, deine 180er im Sprung mit einem Geräusch landen und du switch sicher geradeaus fährst. Es ist derselbe Kicker und derselbe Startpunkt, nur mit einer halben Drehung mehr.",
    ),
    after: {
      lesson: "hop-half",
      text: t("跳转 180 要自己先弹起来再转。在跳台上，起跳坡把人送上去，空中更从容，难的是忍住，到沿之前不转。", "In the 180 off the snow you first have to spring up yourself. On a jump the ramp lifts you and you have more time in the air; the hard part is to wait, and not turn before the lip.", "Beim 180 im Sprung musst du dich erst selbst hochfedern. Am Kicker hebt dich die Schräge, und du hast in der Luft mehr Zeit. Schwer ist das Warten: nicht vor der Kante drehen."),
    },
    care: t("没把握就直飞，别转一半", "Not sure? Go straight, do not half turn", "Unsicher? Gerade springen, nicht halb drehen"),
  },
  captions: {
    air_half: {
      steps: {
        line: t("后刃一条细线，胸口对着板侧面。", "One thin heel line, chest facing the side of the board.", "Dünne Linie der Fersenkante, Brust zur Brettseite."),
        lip: t("到沿正好蹬完，头和前肩先带。", "The push ends at the lip; head and front shoulder lead.", "Der Abstoß endet an der Kante, Kopf und Schulter führen."),
        tuck: t("收膝，板跟着肩膀转过来。", "Knees up, and the board follows your shoulders round.", "Knie hoch, das Brett folgt den Schultern."),
        eyes: t("眼睛盯着落地坡，别看板。", "Eyes on the landing, not on the board.", "Blick in die Landung, nicht aufs Brett."),
        land: t("反脚，两脚一起落，马上屈膝。", "Switch: both feet down at once, and bend your knees.", "Switch: beide Füße zugleich, sofort in die Knie."),
      },
      slips: {
        early: [
          t("没到沿就转：飞歪，前刃卡住。", "Turning before the lip: crooked, and the toe edge catches.", "Vor der Kante gedreht: schief, Zehenkante verkantet."),
          t("胸口对着板侧面，到沿蹬完才转。", "Chest to the side of the board until the lip, then turn.", "Brust zur Brettseite bis zur Kante, dann erst drehen."),
        ],
        back: [
          t("重心留在山上那只脚，板溜走了。", "Weight on the uphill foot: the board runs away.", "Gewicht auf dem Bergfuß: Das Brett läuft davon."),
          t("重心在两脚中间，略靠山下那只。", "Weight between your feet, a little to the downhill one.", "Gewicht zwischen den Füßen, etwas näher am Talfuß."),
        ],
      },
    },
  },
};
