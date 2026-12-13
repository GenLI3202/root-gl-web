import type { TrainingSport, TrainingText } from "./training-sessions";

/**
 * Technique lessons for the key moves of each venue. A lesson sits on its move's page under the
 * follow-along player: a set-up card, then one card per phase of the move's looping preview (the
 * engine announces the phase on show, so the card for it lights up, and a tap holds the preview on
 * that phase), then one card per common mistake (a tap makes the player draw it as a ghost, in the
 * view that shows it best). The text stays within what the move's own cue and sources support.
 *
 * `phase` is the engine's Chinese phase label (manifest `phases`), null for the steps of a
 * hold-only move; `mistake` is the engine's mistake text, in the order the player steps through
 * them. tests/unit/training/lessons.test.ts checks both against the manifest.
 */
export interface LessonStep {
  phase: string | null;
  text: TrainingText;
}

export interface LessonFix {
  mistake: string;
  why: TrainingText;
  fix: TrainingText;
}

export interface TrainingLesson {
  /** engine exercise id */
  move: string;
  /** the venues whose lesson list shows it */
  venues: TrainingSport[];
  setup: TrainingText;
  steps: LessonStep[];
  fixes: LessonFix[];
}

export const TRAINING_LESSONS: TrainingLesson[] = [
  {
    move: "back_squat",
    venues: ["iron"],
    setup: {
      zh: "杠铃架在胸口高度，安全杆设在你蹲到最低时杠铃下方一点。钻到杠下，杠压在后背上方，握紧起杠，后退两三步；两脚比肩略宽，脚尖稍朝外。",
      en: "Set the bar at about chest height and the safety bars just below where the bar sits at your lowest point. Step under, rest the bar on your upper back, grip it tight, lift it off and take two or three steps back; feet a little wider than your shoulders, toes turned slightly out.",
      de: "Häng die Stange im Kniebeugenständer auf etwa Brusthöhe ein, die Sicherheitsablagen knapp unter den tiefsten Punkt der Stange. Tritt unter die Stange, sie liegt auf dem oberen Rücken. Greif fest zu, heb sie aus dem Ständer und geh zwei oder drei Schritte zurück; die Füße etwas breiter als schulterbreit, die Fußspitzen leicht nach außen.",
    },
    steps: [
      {
        phase: "绷紧",
        text: {
          zh: "吸一大口气，收紧腹部，握紧杠铃，让上身成为一个整体。",
          en: "Take a big breath, brace your stomach and squeeze the bar so your trunk moves as one piece.",
          de: "Atme tief ein, spann den Bauch an und drück die Stange fest, damit sich dein Rumpf als ein Block bewegt.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "屁股往后、膝盖朝脚尖方向一起弯，慢慢往下；杠铃始终在脚掌中间的正上方。",
          en: "Send your hips back and bend your knees toward your toes at the same time, lowering slowly; keep the bar over the middle of your foot.",
          de: "Schieb die Hüfte nach hinten und beug die Knie gleichzeitig in Richtung der Fußspitzen, und senk dich langsam ab; die Stange bleibt über der Fußmitte.",
        },
      },
      {
        phase: "底部",
        text: {
          zh: "蹲到大腿接近水平，或背还能保持平直的深度就停；脚跟踩实，膝盖对着脚尖。",
          en: "Stop with your thighs about level, or at the depth where your back still stays flat; heels down, knees in line with your toes.",
          de: "Geh so tief, bis die Oberschenkel etwa waagerecht sind, oder nur so tief, wie der Rücken noch gerade bleibt; Fersen am Boden, Knie in Linie mit den Fußspitzen.",
        },
      },
      {
        phase: "发力",
        text: {
          zh: "脚跟踩实发力站起，杠铃沿直线往上走，膝盖不往里收。",
          en: "Drive up through your heels with the bar travelling in a straight line and your knees staying out over your toes.",
          de: "Drück dich über die Fersen nach oben, die Stange bewegt sich auf einer geraden Linie und die Knie bleiben außen über den Fußspitzen.",
        },
      },
      {
        phase: "锁定",
        text: {
          zh: "站直站稳，换一口气，再开始下一次。",
          en: "Stand tall and steady, take a fresh breath, then start the next rep.",
          de: "Steh aufrecht und stabil, atme frisch ein und beginn dann die nächste Wiederholung.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 膝盖内扣",
        why: {
          zh: "膝盖往里倒，腿就不再沿一条线发力。",
          en: "When your knees fall in, your legs stop pushing in one line.",
          de: "Fallen die Knie nach innen, drücken die Beine nicht mehr in einer Linie.",
        },
        fix: {
          zh: "膝盖始终对着脚尖的方向；重量压得膝盖往里倒，就减重。",
          en: "Keep your knees pointing where your toes point; if the weight pushes them in, take some off.",
          de: "Die Knie zeigen immer dahin, wohin die Fußspitzen zeigen; drückt das Gewicht sie nach innen, nimm Gewicht raus.",
        },
      },
      {
        mistake: "✕ 脚跟离地、膝盖前冲",
        why: {
          zh: "脚跟一抬，重心跑到前脚掌，杠铃就离开了脚掌中间。",
          en: "With your heels up, your weight shifts onto the balls of your feet and the bar drifts off mid-foot.",
          de: "Heben sich die Fersen, wandert dein Gewicht auf die Fußballen und die Stange driftet von der Fußmitte weg.",
        },
        fix: {
          zh: "屁股往后坐、脚跟踩实；踝关节紧就只蹲到脚跟还能踩住的深度。",
          en: "Sit your hips back and keep your heels down; if your ankles are stiff, only go as deep as your heels stay planted.",
          de: "Setz die Hüfte nach hinten und lass die Fersen am Boden; sind die Sprunggelenke steif, geh nur so tief, wie die Fersen am Boden bleiben.",
        },
      },
      {
        mistake: "✕ 底部骨盆后卷、腰弓起",
        why: {
          zh: "最低点骨盆往下卷，腰背就弓起来，不再是平的。",
          en: "At the bottom your pelvis tucks under and your lower back rounds.",
          de: "Unten kippt das Becken nach unten ein und der untere Rücken wird rund.",
        },
        fix: {
          zh: "只蹲到背还能保持平直的深度，底部也保持腹部收紧。",
          en: "Only go as deep as your back stays flat, and keep your stomach braced at the bottom.",
          de: "Geh nur so tief, wie der Rücken gerade bleibt, und halte den Bauch auch unten angespannt.",
        },
      },
    ],
  },
  {
    move: "deadlift",
    venues: ["iron"],
    setup: {
      zh: "两脚与髋同宽，杠铃在脚掌中间的正上方，小腿离杠一两厘米。",
      en: "Feet hip-width apart, the bar over the middle of your feet, your shins a centimetre or two from the bar.",
      de: "Füße hüftbreit, die Stange über der Fußmitte, die Schienbeine ein, zwei Zentimeter von der Stange entfernt.",
    },
    steps: [
      {
        phase: "站位",
        text: {
          zh: "屈髋屈膝弯下去，双手在腿外侧握杠，肩膀在杠铃正上方或稍靠前，背平。",
          en: "Hinge and bend your knees to reach the bar, hands just outside your legs, shoulders over the bar or a little in front, back flat.",
          de: "Beug Hüfte und Knie, um die Stange zu erreichen, die Hände knapp außerhalb der Beine, die Schultern über oder etwas vor der Stange, der Rücken gerade.",
        },
      },
      {
        phase: "绷紧",
        text: {
          zh: "吸一口气收紧腹部，胸口抬起、手臂拉直，先把杠上的松动拉掉，杠还不离地。",
          en: "Breathe in and brace, lift your chest and straighten your arms, and take the slack out of the bar before it leaves the floor.",
          de: "Atme ein und spann an, heb die Brust und streck die Arme, und nimm die Spannung aus der Stange, bevor sie den Boden verlässt.",
        },
      },
      {
        phase: "发力",
        text: {
          zh: "脚往地上蹬，杠铃贴着小腿和大腿往上走，髋和肩一起升。",
          en: "Push the floor away; the bar slides up your shins and thighs as your hips and shoulders rise together.",
          de: "Drück den Boden weg; die Stange gleitet an Schienbeinen und Oberschenkeln nach oben, während Hüfte und Schultern gemeinsam steigen.",
        },
      },
      {
        phase: "锁定",
        text: {
          zh: "站直，臀部夹紧，不往后仰。",
          en: "Stand tall and squeeze your glutes without leaning back.",
          de: "Steh aufrecht und press das Gesäß zusammen, ohne dich nach hinten zu lehnen.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "屁股往后推，沿原路把杠铃放回地面；下一次之前重新绷紧。",
          en: "Push your hips back and lower the bar along the same path to the floor; brace again before the next rep.",
          de: "Schieb die Hüfte nach hinten und senk die Stange auf demselben Weg zum Boden ab; spann vor der nächsten Wiederholung neu an.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 杠铃离腿太远",
        why: {
          zh: "杠铃离身体越远，腰背撑住它就越吃力；水平更高的举重者杠铃离身体更近。",
          en: "The further the bar drifts from you, the harder your back works to hold it; more skilled lifters keep it closer.",
          de: "Je weiter die Stange sich vom Körper entfernt, desto mehr muss dein Rücken sie halten; geübtere Heber halten sie näher am Körper.",
        },
        fix: {
          zh: "起拉前小腿离杠一两厘米，整个过程让杠铃贴着腿走。",
          en: "Start with your shins a centimetre or two from the bar and keep it brushing your legs all the way.",
          de: "Beginne mit den Schienbeinen ein, zwei Zentimeter von der Stange entfernt und lass sie die ganze Zeit an den Beinen entlangstreifen.",
        },
      },
      {
        mistake: "✕ 背弓起来了",
        why: {
          zh: "背弓起来，说明这个重量你还保持不住平背。",
          en: "A rounded back means you can't yet hold it flat under this weight.",
          de: "Ein runder Rücken heißt, dass du ihn mit diesem Gewicht noch nicht gerade halten kannst.",
        },
        fix: {
          zh: "减重，起拉前先收紧腹部、抬起胸口；还是弓就先练哑铃罗马尼亚硬拉。",
          en: "Take weight off and brace with your chest up before you pull; if it still rounds, go back to dumbbell Romanian deadlifts.",
          de: "Nimm Gewicht raus und spann mit angehobener Brust an, bevor du ziehst; wird er trotzdem rund, geh zurück zum Rumänischen Kreuzheben mit Kurzhanteln.",
        },
      },
      {
        mistake: "✕ 屁股先抬起来",
        why: {
          zh: "屁股先抬，腿就不再出力，杠铃变成靠腰拉起来。",
          en: "If your hips shoot up first, your legs stop helping and your back ends up lifting the bar.",
          de: "Schießt zuerst das Gesäß nach oben, helfen die Beine nicht mehr mit und dein Rücken hebt die Stange.",
        },
        fix: {
          zh: "脚往地上蹬，让髋和肩一起往上升。",
          en: "Push the floor away so your hips and shoulders rise together.",
          de: "Drück den Boden weg, damit Hüfte und Schultern gemeinsam steigen.",
        },
      },
    ],
  },
  {
    move: "barbell_rdl",
    venues: ["iron"],
    setup: {
      zh: "从架子上取杠站直，两脚与髋同宽，双手在腿外侧握杠，膝盖微屈。",
      en: "Take the bar from a rack and stand tall, feet hip-width apart, hands just outside your legs, knees slightly bent.",
      de: "Nimm die Stange aus dem Ständer und steh aufrecht, die Füße hüftbreit, die Hände knapp außerhalb der Beine, die Knie leicht gebeugt.",
    },
    steps: [
      {
        phase: "绷紧",
        text: {
          zh: "收紧腹部，膝盖微屈并保持这个角度，整组不变。",
          en: "Brace and set a slight bend in your knees; hold that angle for the whole set.",
          de: "Spann den Bauch an und stell einen leichten Kniewinkel ein; halte ihn den ganzen Satz über.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "屁股往后推、上身前倾，杠铃贴着大腿往下滑，背始终平直；边下放边吸气。",
          en: "Push your hips back and tip your trunk forward, sliding the bar down your thighs with your back flat; breathe in on the way down.",
          de: "Schieb die Hüfte nach hinten und neig den Oberkörper nach vorn, die Stange gleitet an den Oberschenkeln nach unten, der Rücken bleibt gerade; atme beim Absenken ein.",
        },
      },
      {
        phase: "底部",
        text: {
          zh: "大腿后侧有明显拉伸、杠铃在膝盖下方一点就停。",
          en: "Stop when you feel a clear stretch in the backs of your thighs, with the bar just below your knees.",
          de: "Stopp, wenn du eine deutliche Dehnung hinten an den Oberschenkeln spürst und die Stange knapp unter den Knien ist.",
        },
      },
      {
        phase: "发力",
        text: {
          zh: "用臀部和大腿后侧发力，把髋往前送；边起边呼气。",
          en: "Drive your hips forward with your glutes and hamstrings, breathing out as you come up.",
          de: "Drück die Hüfte mit Gesäß und hinteren Oberschenkelmuskeln nach vorn und atme beim Aufrichten aus.",
        },
      },
      {
        phase: "锁定",
        text: {
          zh: "站直，不往后仰。",
          en: "Stand tall without leaning back.",
          de: "Steh aufrecht, ohne dich nach hinten zu lehnen.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 膝盖弯成深蹲",
        why: {
          zh: "膝盖弯多了就变成了蹲，大腿后侧拉不开。",
          en: "Bend your knees too much and it turns into a squat; the backs of your thighs never stretch.",
          de: "Beugst du die Knie zu stark, wird es eine Kniebeuge und die Rückseite der Oberschenkel dehnt sich nicht.",
        },
        fix: {
          zh: "膝盖只微屈、整组不变，动作全靠屁股往后推。",
          en: "Keep the same slight knee bend all set and move by pushing your hips back.",
          de: "Halte den leichten Kniewinkel den ganzen Satz über und bewege dich nur, indem du die Hüfte nach hinten schiebst.",
        },
      },
      {
        mistake: "✕ 背弓起来了",
        why: {
          zh: "背一弓，下放的幅度就靠腰来凑，而不是靠髋。",
          en: "Once your back rounds, the range comes from your lower back instead of your hips.",
          de: "Wird der Rücken rund, kommt der Bewegungsumfang aus dem unteren Rücken statt aus der Hüfte.",
        },
        fix: {
          zh: "只下到背还平的位置；做不到背平就减重，先练哑铃罗马尼亚硬拉。",
          en: "Only go as low as your back stays flat; if you can't, take weight off and learn it with dumbbells first.",
          de: "Geh nur so tief, wie der Rücken gerade bleibt; schaffst du das nicht, nimm Gewicht raus und lerne es zuerst mit Kurzhanteln.",
        },
      },
      {
        mistake: "✕ 杠铃离腿往前飘",
        why: {
          zh: "杠铃一离腿，重量就挂在身体前面，腰背更难撑。",
          en: "Once the bar leaves your legs, its weight hangs out in front of you and your back has to work harder.",
          de: "Sobald die Stange die Beine verlässt, hängt ihr Gewicht vor dir und dein Rücken muss mehr arbeiten.",
        },
        fix: {
          zh: "让杠铃一直贴着大腿上下滑。",
          en: "Keep the bar sliding along your thighs on the way down and up.",
          de: "Lass die Stange beim Absenken und beim Aufrichten immer an den Oberschenkeln entlanggleiten.",
        },
      },
    ],
  },
  {
    move: "barbell_bench_press",
    venues: ["iron"],
    setup: {
      zh: "仰卧在平凳上，眼睛在杠铃正下方，两脚踩实地面，握距比肩略宽。重量大时要有人保护，或在有安全杆的架子里做。",
      en: "Lie on the flat bench with your eyes under the bar and your feet flat on the floor; grip a little wider than your shoulders. With heavy weights, have someone spot you or use a rack with safety bars.",
      de: "Leg dich auf die flache Bank, die Augen unter der Stange, die Füße flach am Boden; greif etwas weiter als schulterbreit. Bei schwerem Gewicht lass dich von jemandem sichern oder nutz einen Ständer mit Sicherheitsablagen.",
    },
    steps: [
      {
        phase: "绷紧",
        text: {
          zh: "肩胛骨往后往下收紧，上背轻微拱起，屁股贴凳；取杠停在肩膀正上方，吸气。",
          en: "Pull your shoulder blades back and down, arch your upper back slightly and keep your hips on the bench; unrack the bar over your shoulders and breathe in.",
          de: "Zieh die Schulterblätter nach hinten und unten, wölb den oberen Rücken leicht und lass das Gesäß auf der Bank; heb die Stange aus dem Ständer, halte sie über den Schultern und atme ein.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "慢慢把杠铃放向胸口下沿（乳头附近），前臂竖直，上臂和身体约成 45–60°。",
          en: "Lower the bar slowly to the lower part of your chest, near the nipples, forearms vertical and upper arms at about 45–60° to your body.",
          de: "Senk die Stange langsam zum unteren Teil der Brust, etwa auf Brustwarzenhöhe, die Unterarme senkrecht und die Oberarme etwa 45–60° zum Körper.",
        },
      },
      {
        phase: "底部",
        text: {
          zh: "杠铃轻碰胸口，不弹。",
          en: "Touch your chest lightly, without bouncing.",
          de: "Berühr die Brust nur leicht, ohne die Stange abprallen zu lassen.",
        },
      },
      {
        phase: "发力",
        text: {
          zh: "把杠铃推回肩膀上方，屁股和肩胛骨始终贴凳。",
          en: "Press the bar back up over your shoulders, hips and shoulder blades staying on the bench.",
          de: "Drück die Stange zurück über die Schultern; Gesäß und Schulterblätter bleiben auf der Bank.",
        },
      },
      {
        phase: "锁定",
        text: {
          zh: "手臂伸直，杠铃停稳在肩膀正上方，再开始下一次。",
          en: "Straighten your arms with the bar steady over your shoulders, then start the next rep.",
          de: "Streck die Arme und halte die Stange ruhig über den Schultern, dann beginn die nächste Wiederholung.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 肘外张成 90°",
        why: {
          zh: "上臂张得太开，肩前侧容易不舒服；收拢一些是常见的教法。",
          en: "Flared elbows often bother the front of the shoulder; tucking them in a little is the usual teaching.",
          de: "Weit abgespreizte Ellbogen stören oft die Schulter vorn; sie etwas enger zu führen ist die übliche Anleitung.",
        },
        fix: {
          zh: "上臂和身体保持约 45–60°，前臂竖直。",
          en: "Keep your upper arms at about 45–60° to your body and your forearms vertical.",
          de: "Halte die Oberarme etwa 45–60° zum Körper und die Unterarme senkrecht.",
        },
      },
      {
        mistake: "✕ 杠铃砸胸借力反弹",
        why: {
          zh: "靠胸口把杠铃弹起来，底部就失去了控制。",
          en: "Bouncing the bar off your chest means you've lost control at the bottom.",
          de: "Prallt die Stange von der Brust ab, hast du unten die Kontrolle verloren.",
        },
        fix: {
          zh: "慢慢放下、轻碰胸口，靠推起而不是靠弹。",
          en: "Lower slowly, touch lightly and press—don't bounce.",
          de: "Senk langsam ab, berühr die Brust leicht und drück hoch – nicht abprallen lassen.",
        },
      },
      {
        mistake: "✕ 屁股离开凳子",
        why: {
          zh: "屁股一抬，腰拱得更厉害，推起变成了借力。",
          en: "Lifting your hips arches your lower back further and turns the press into a heave.",
          de: "Hebt sich das Gesäß, geht der untere Rücken stärker ins Hohlkreuz und aus dem Drücken wird ein Wuchten.",
        },
        fix: {
          zh: "两脚踩实、屁股贴凳；要抬屁股才推得起来，就减重。",
          en: "Keep your feet planted and hips down; if you need to lift them to finish, take weight off.",
          de: "Stell die Füße fest auf und lass das Gesäß auf der Bank; musst du es anheben, um hochzukommen, nimm Gewicht raus.",
        },
      },
    ],
  },
  {
    move: "barbell_overhead_press",
    venues: ["iron"],
    setup: {
      zh: "站直，两脚与髋同宽，杠铃放在锁骨和肩前，握距比肩略宽，手腕在肘的正上方或稍靠前。",
      en: "Stand tall, feet hip-width apart, the bar resting on your collarbones and the front of your shoulders, grip a little wider than your shoulders, wrists over or slightly in front of your elbows.",
      de: "Steh aufrecht, die Füße hüftbreit, die Stange liegt auf Schlüsselbeinen und vorderen Schultern, der Griff etwas breiter als schulterbreit, die Handgelenke über oder leicht vor den Ellbogen.",
    },
    steps: [
      {
        phase: "绷紧",
        text: {
          zh: "吸气收紧腹部、夹臀，头稍往后，给杠铃让出路。",
          en: "Breathe in, brace your stomach, squeeze your glutes and move your head back slightly to clear the bar's path.",
          de: "Atme ein, spann den Bauch an, press das Gesäß zusammen und nimm den Kopf leicht zurück, damit die Stange freie Bahn hat.",
        },
      },
      {
        phase: "发力",
        text: {
          zh: "把杠铃直直往上推，过了额头就把头从手臂中间送回来。",
          en: "Press the bar straight up; once it passes your forehead, bring your head through between your arms.",
          de: "Drück die Stange gerade nach oben; sobald sie an der Stirn vorbei ist, schieb den Kopf zwischen den Armen durch nach vorn.",
        },
      },
      {
        phase: "锁定",
        text: {
          zh: "在头顶正上方锁定，杠铃、肩、髋、脚掌中间在一条竖线上。",
          en: "Lock out directly overhead, the bar, shoulders, hips and mid-foot stacked in one vertical line.",
          de: "Fixier direkt über dem Kopf: Stange, Schultern, Hüfte und Fußmitte stehen in einer senkrechten Linie.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "慢慢把杠铃放回肩前，头再往后让一下。",
          en: "Lower the bar slowly to the front of your shoulders, moving your head back again to let it pass.",
          de: "Senk die Stange langsam zurück vor die Schultern und nimm den Kopf wieder leicht zurück, um sie vorbeizulassen.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 腰往后仰",
        why: {
          zh: "腰往后仰是在用上身斜着推，说明太重了。",
          en: "Leaning back turns it into an incline press, a sign the weight is too heavy.",
          de: "Lehnst du dich nach hinten, wird es ein Schrägbankdrücken im Stehen – ein Zeichen, dass das Gewicht zu schwer ist.",
        },
        fix: {
          zh: "收紧腹部、夹臀，减到能站直推起的重量。",
          en: "Brace, squeeze your glutes and drop to a weight you can press while standing straight.",
          de: "Spann den Bauch an, press das Gesäß zusammen und nimm so viel Gewicht, dass du es aufrecht drücken kannst.",
        },
      },
      {
        mistake: "✕ 杠铃绕着脸往前走",
        why: {
          zh: "杠铃绕到前面，离身体越远越难推。",
          en: "When the bar loops out in front of your face, the further it drifts the harder it is to press.",
          de: "Wenn die Stange vorn um das Gesicht kreist, wird das Drücken umso schwerer, je weiter sie sich vom Körper entfernt.",
        },
        fix: {
          zh: "头往后让开，杠铃走直线；过了额头再把头送回来。",
          en: "Move your head out of the way so the bar travels straight, then bring your head through.",
          de: "Nimm den Kopf aus dem Weg, damit die Stange gerade nach oben geht, und schieb ihn dann wieder nach vorn.",
        },
      },
      {
        mistake: "✕ 起始时肘在杠铃后面",
        why: {
          zh: "肘在杠铃后面，推的力就不是直直往上。",
          en: "With your elbows behind the bar, your push doesn't go straight up.",
          de: "Stehen die Ellbogen hinter der Stange, geht dein Druck nicht gerade nach oben.",
        },
        fix: {
          zh: "起始时手腕在肘的正上方或稍靠前，前臂接近竖直。",
          en: "Start with your wrists over or slightly in front of your elbows and your forearms close to vertical.",
          de: "Beginne mit den Handgelenken über oder leicht vor den Ellbogen und den Unterarmen fast senkrecht.",
        },
      },
    ],
  },
  {
    move: "pullup",
    venues: ["bouldering"],
    setup: {
      zh: "正握，双手与肩同宽，挂直；先把肩膀往下沉，腿并拢，收紧核心。",
      en: "Overhand grip, hands shoulder-width apart, hanging with straight arms; draw your shoulders down first, legs together, core tight.",
      de: "Obergriff, die Hände schulterbreit; hänge mit gestreckten Armen. Zieh zuerst die Schultern nach unten, halte die Beine zusammen und spann den Rumpf an.",
    },
    steps: [
      {
        phase: "拉起",
        text: {
          zh: "把肘往下、往身体两侧拉，一直拉到下巴过杠，在上面停一下。",
          en: "Pull your elbows down and out to your sides until your chin clears the bar, and pause briefly at the top.",
          de: "Zieh die Ellbogen nach unten und zu den Seiten, bis das Kinn über der Stange ist, und halte oben kurz an.",
        },
      },
      {
        phase: "慢放",
        text: {
          zh: "用 2–3 秒放回到手臂伸直，肩膀不松；腿并拢，身体不甩。",
          en: "Take 2–3 seconds to lower until your arms are straight, without letting your shoulders go; keep your legs together and your body still.",
          de: "Lass dich in 2–3 s ab, bis die Arme gestreckt sind, ohne die Schultern loszulassen; die Beine bleiben zusammen, der Körper schwingt nicht.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 蹬腿甩身",
        why: {
          zh: "腿一蹬、身体一甩，是惯性把你带上去的，不是背和手臂拉上去的。",
          en: "When your legs kick and your body swings, momentum carries you up instead of your back and arms pulling you there.",
          de: "Schwingst du mit Beinen und Körper, trägt dich der Schwung nach oben und nicht Rücken und Arme.",
        },
        fix: {
          zh: "腿并拢、核心收紧，每次都从挂稳开始拉；不甩就上不去的时候，这一组就到这里。",
          en: "Keep your legs together and core tight and start every pull from a still hang; when you can't get up without swinging, the set is over.",
          de: "Halte die Beine zusammen und den Rumpf angespannt und starte jeden Zug aus einem ruhigen Hang; kommst du nur mit Schwung hoch, ist der Satz hier zu Ende.",
        },
      },
      {
        mistake: "✕ 放到底耸肩挂死",
        why: {
          zh: "肩膀一松就成了被动吊着，下一次也就不是从主动悬挂开始拉了。",
          en: "Once your shoulders let go you are hanging passively, so the next rep no longer starts from an active hang.",
          de: "Lässt du die Schultern los, hängst du passiv, und die nächste Wiederholung beginnt nicht mehr aus dem aktiven Hang.",
        },
        fix: {
          zh: "放到手臂伸直就够了，肩膀一直往下沉，不要顶到耳朵边。",
          en: "Lower only until your arms are straight and keep your shoulders drawn down, away from your ears.",
          de: "Lass dich nur ab, bis die Arme gestreckt sind, und zieh die Schultern die ganze Zeit nach unten, weg von den Ohren.",
        },
      },
      {
        mistake: "✕ 只做半程",
        why: {
          zh: "肘还弯着就拉下一个，下面那一段就一直没练到。",
          en: "If you start the next pull with your elbows still bent, the bottom part of the movement never gets trained.",
          de: "Beginnst du den nächsten Zug mit noch gebeugten Ellbogen, wird der untere Teil der Bewegung nie trainiert.",
        },
        fix: {
          zh: "每次都放到手臂伸直再拉；做不了全程就少做几个，也不做半程。",
          en: "Lower until your arms are straight before every pull; if you can't manage full reps, do fewer of them instead of half ones.",
          de: "Lass dich vor jedem Zug bis zu gestreckten Armen ab; schaffst du nicht den ganzen Weg, mach lieber weniger Wiederholungen, aber keine halben.",
        },
      },
    ],
  },
  {
    move: "barbell_row",
    venues: ["iron"],
    setup: {
      zh: "两脚与髋同宽，膝盖微屈，屁股往后推，上身前倾到和地面成 30–45°，杠铃在肩膀下方垂着。",
      en: "Feet hip-width apart, knees slightly bent, hips pushed back, trunk tipped forward to 30–45° from the floor, the bar hanging below your shoulders.",
      de: "Füße hüftbreit, Knie leicht gebeugt, die Hüfte nach hinten geschoben, der Oberkörper 30–45° zum Boden nach vorn geneigt, die Stange hängt unter den Schultern.",
    },
    steps: [
      {
        phase: "绷紧",
        text: {
          zh: "背平，收紧腹部，定住上身角度，整组不变。",
          en: "Flatten your back, brace and fix your trunk angle for the whole set.",
          de: "Mach den Rücken gerade, spann den Bauch an und fixier den Winkel des Oberkörpers für den ganzen Satz.",
        },
      },
      {
        phase: "发力",
        text: {
          zh: "把肘往后上方拉，杠铃拉到下肋或上腹，边拉边呼气。",
          en: "Drive your elbows back and up, pulling the bar to your lower ribs or upper stomach; breathe out as you pull.",
          de: "Zieh die Ellbogen nach hinten und oben, bis die Stange an den unteren Rippen oder am oberen Bauch ist; atme beim Ziehen aus.",
        },
      },
      {
        phase: "顶端停",
        text: {
          zh: "肩胛骨往中间夹，停一下。",
          en: "Squeeze your shoulder blades together and pause.",
          de: "Drück die Schulterblätter zusammen und halte kurz.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "慢慢放到手臂伸直，上身不动。",
          en: "Lower slowly until your arms are straight, keeping your trunk still.",
          de: "Senk langsam ab, bis die Arme gestreckt sind, und halte den Oberkörper ruhig.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 上身抬起来甩",
        why: {
          zh: "上身一抬，杠铃是被甩起来的，不是拉起来的。",
          en: "If your trunk rises, the bar is being swung up rather than rowed.",
          de: "Richtet sich der Oberkörper auf, wird die Stange hochgeschwungen statt gerudert.",
        },
        fix: {
          zh: "上身角度整组不变；要起身才拉得动，就减重。",
          en: "Keep the same trunk angle all set; if you have to stand up to move the bar, take weight off.",
          de: "Der Winkel des Oberkörpers bleibt den ganzen Satz gleich; musst du dich aufrichten, um die Stange zu bewegen, nimm Gewicht raus.",
        },
      },
      {
        mistake: "✕ 背弓起来了",
        why: {
          zh: "前倾时背一弓，说明腰背撑不住这个姿势。",
          en: "Rounding while bent over means your back can't hold the position.",
          de: "Wird der Rücken in der Vorbeuge rund, hält dein Rücken diese Position nicht.",
        },
        fix: {
          zh: "背平、收紧腹部；撑不住的先换成单臂哑铃划船。",
          en: "Keep your back flat and braced; if you can't, switch to one-arm dumbbell rows.",
          de: "Halte den Rücken gerade und angespannt; schaffst du das nicht, wechsle zum einarmigen Kurzhantelrudern.",
        },
      },
      {
        mistake: "✕ 拉向脖子，不是下肋",
        why: {
          zh: "拉向脖子，肘就往外张，变成了另一个动作。",
          en: "Pulling toward your neck flares your elbows and turns it into a different movement.",
          de: "Ziehst du zum Hals, spreizen die Ellbogen ab und es wird eine andere Übung.",
        },
        fix: {
          zh: "把肘往后上方拉，让杠铃落在下肋或上腹。",
          en: "Drive your elbows back and up so the bar meets your lower ribs or upper stomach.",
          de: "Zieh die Ellbogen nach hinten und oben, damit die Stange an den unteren Rippen oder am oberen Bauch ankommt.",
        },
      },
    ],
  },
  {
    move: "hip_thrust",
    venues: ["iron"],
    setup: {
      zh: "背靠稳的凳子坐在地上，凳边顶在肩胛骨下方；套了护垫的杠铃放在髋部折痕上，双手扶住，两脚踩地、比髋略宽。",
      en: "Sit on the floor with your back against a stable bench, its edge just below your shoulder blades; rest the padded bar in the crease of your hips and hold it with both hands, feet flat and slightly wider than your hips.",
      de: "Setz dich auf den Boden, den Rücken an eine stabile Bank gelehnt, die Kante knapp unter den Schulterblättern; leg die gepolsterte Langhantel in die Hüftbeuge, halte sie mit beiden Händen, die Füße flach am Boden, etwas breiter als die Hüfte.",
    },
    steps: [
      {
        phase: "顶髋",
        text: {
          zh: "收紧腹部、下巴微收，脚跟往下踩，把髋往上顶到肩、髋、膝成一条线，这时小腿竖直。",
          en: "Brace your stomach, tuck your chin slightly and push through your heels to drive your hips up until shoulders, hips and knees form one line, with your shins vertical.",
          de: "Spann den Bauch an, zieh das Kinn leicht ein, drück über die Fersen und schieb die Hüfte hoch, bis Schultern, Hüfte und Knie eine Linie bilden; dann sind die Schienbeine senkrecht.",
        },
      },
      {
        phase: "停",
        text: {
          zh: "臀部夹紧停一下，不要靠腰再往上拱。",
          en: "Squeeze your glutes and pause, without arching your low back to go higher.",
          de: "Press das Gesäß zusammen und halte kurz, ohne mit dem unteren Rücken noch höher ins Hohlkreuz zu gehen.",
        },
      },
      {
        phase: "下放",
        text: {
          zh: "慢慢把髋放下，腹部一直收紧，杠铃扶稳。",
          en: "Lower your hips slowly, keeping your stomach braced and the bar steady.",
          de: "Senk die Hüfte langsam ab, halte den Bauch die ganze Zeit angespannt und die Stange ruhig.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 腰往上拱，不是髋发力",
        why: {
          zh: "最高点靠腰往上拱，多出来的那点高度是腰弯出来的，臀部并没有多出力。",
          en: "Arching at the top gains height by bending your low back, not by your glutes doing any more work.",
          de: "Gehst du oben ins Hohlkreuz, entsteht die zusätzliche Höhe durch den gebogenen unteren Rücken und nicht dadurch, dass das Gesäß mehr arbeitet.",
        },
        fix: {
          zh: "顶到肩、髋、膝一条线就停，收紧腹部、下巴微收，把臀部夹紧。",
          en: "Stop when shoulders, hips and knees are in line, keep your stomach braced and chin tucked, and squeeze your glutes.",
          de: "Hör auf, sobald Schultern, Hüfte und Knie in einer Linie sind; spann den Bauch an, zieh das Kinn leicht ein und press das Gesäß zusammen.",
        },
      },
      {
        mistake: "✕ 膝盖内扣",
        why: {
          zh: "膝盖往里倒，腿就不是顺着脚尖的方向发力，顶到上面也不稳。",
          en: "When your knees fall inward, your legs stop pushing in line with your feet and the top position gets unsteady.",
          de: "Fallen die Knie nach innen, drücken die Beine nicht mehr in Richtung der Fußspitzen, und die obere Position wird wackelig.",
        },
        fix: {
          zh: "两脚比髋略宽踩实，顶髋时膝盖一直对着脚尖的方向。",
          en: "Plant your feet slightly wider than your hips and keep your knees pointing the same way as your toes as you drive up.",
          de: "Stell die Füße fest und etwas breiter als die Hüfte auf und lass die Knie beim Hochschieben der Hüfte immer in Richtung der Fußspitzen zeigen.",
        },
      },
      {
        mistake: "✕ 脚踩得太远",
        why: {
          zh: "脚离凳子太远，顶到最高时小腿是斜的，髋也顶不到肩、髋、膝一条线。",
          en: "With your feet too far from the bench, your shins slant at the top and your hips can't reach the shoulder-hip-knee line.",
          de: "Stehen die Füße zu weit von der Bank entfernt, sind die Schienbeine oben schräg, und die Hüfte kommt nicht bis zur Linie aus Schultern, Hüfte und Knien.",
        },
        fix: {
          zh: "把脚收近一点，直到顶到最高时小腿竖直。",
          en: "Bring your feet closer until your shins are vertical at the top.",
          de: "Stell die Füße etwas näher, bis die Schienbeine oben senkrecht sind.",
        },
      },
    ],
  },
  {
    move: "rear_foot_split_squat",
    venues: ["cycling"],
    setup: {
      zh: "背对凳子站在凳前，把后脚脚背搭在凳面上，前脚整只脚踩实；上身直立，收紧腹部。",
      en: "Stand in front of a bench with your back to it and rest the top of your rear foot on it, front foot planted flat; stand tall and brace your stomach.",
      de: "Stell dich mit dem Rücken zur Bank davor, leg den Rist des hinteren Fußes auf die Bank und setz den vorderen Fuß ganz auf; richte den Oberkörper auf und spann den Bauch an.",
    },
    steps: [
      {
        phase: "下蹲",
        text: {
          zh: "上身保持直立，屈前膝慢慢往下蹲，蹲到前膝约 80°；前膝对着脚尖，不要远远冲过脚尖。",
          en: "Keep your trunk upright and bend your front knee to sink down slowly, to about 80° at the front knee; keep that knee in line with your toes and not far past them.",
          de: "Halte den Oberkörper aufrecht, beug das vordere Knie und senk dich langsam ab, bis das vordere Knie etwa 80° hat; das Knie zeigt in Richtung der Fußspitzen und schiebt nicht weit darüber hinaus.",
        },
      },
      {
        phase: "站起",
        text: {
          zh: "前脚踩实，用前腿发力站起来；后脚只是搭在凳上，别蹬。上身一直保持直立。",
          en: "Press through your front foot and stand up with the front leg; the rear foot only rests on the bench, so don't push off it. Stay upright all the way.",
          de: "Setz den vorderen Fuß fest auf und drück dich mit dem vorderen Bein nach oben; der hintere Fuß liegt nur auf der Bank, drück dich nicht damit ab. Halte den Oberkörper die ganze Zeit aufrecht.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 上身前趴",
        why: {
          zh: "上身一趴下去，重心就压到前面，不再是上身直立地蹲。",
          en: "Once your trunk drops forward, your weight tips to the front and you are no longer squatting with an upright body.",
          de: "Kippt der Oberkörper nach vorn, rutscht dein Gewicht nach vorn, und du gehst nicht mehr mit aufrechtem Oberkörper in die Kniebeuge.",
        },
        fix: {
          zh: "收紧腹部，胸口朝前，下蹲和站起时上身都保持直立。",
          en: "Brace your stomach, keep your chest facing forward and stay upright on the way down and up.",
          de: "Spann den Bauch an, die Brust zeigt nach vorn, und halte den Oberkörper beim Absenken und Hochkommen aufrecht.",
        },
      },
      {
        mistake: "✕ 前膝内扣",
        why: {
          zh: "前膝往里倒，腿就不是顺着脚尖的方向发力，单腿撑着也更不稳。",
          en: "When the front knee falls inward, your leg stops pushing in line with your foot and you are less steady on one leg.",
          de: "Fällt das vordere Knie nach innen, drückt das Bein nicht mehr in Richtung des Fußes, und du stehst auf einem Bein unsicherer.",
        },
        fix: {
          zh: "下蹲和站起时，前膝一直对着脚尖的方向。",
          en: "Keep the front knee pointing the same way as your toes on the way down and up.",
          de: "Das vordere Knie zeigt beim Absenken und Hochkommen die ganze Zeit in Richtung der Fußspitzen.",
        },
      },
      {
        mistake: "✕ 前脚跟离地",
        why: {
          zh: "脚跟一抬，重心就跑到脚尖上，前膝会远远冲过脚尖。",
          en: "When the heel comes up, your weight rolls onto your toes and the front knee runs far past them.",
          de: "Hebt sich die Ferse, wandert dein Gewicht auf die Zehen, und das vordere Knie schiebt weit über die Fußspitzen hinaus.",
        },
        fix: {
          zh: "前脚离凳子再远一点，整只脚踩实，下蹲时前膝不远超脚尖。",
          en: "Step your front foot a little further from the bench, keep the whole foot planted and don't let the knee travel far past your toes.",
          de: "Setz den vorderen Fuß etwas weiter von der Bank weg, lass den ganzen Fuß am Boden und schieb das Knie beim Absenken nicht weit über die Fußspitzen hinaus.",
        },
      },
    ],
  },
  {
    move: "scap_pullup",
    venues: ["bouldering"],
    setup: {
      zh: "双手抓杠，从挂直开始：手臂伸直，身体稳住不晃。",
      en: "Grip the bar and start from a straight hang: arms straight, body still.",
      de: "Greif die Stange und beginn im geraden Hang: Arme gestreckt, der Körper ruhig.",
    },
    steps: [
      {
        phase: "肩往下沉",
        text: {
          zh: "手臂一直伸直，肩膀往下、往后沉，只用肩胛把身体往上带几厘米，胸口微挺。",
          en: "Keep your arms straight and draw your shoulders down and back, so your shoulder blades alone lift your body a few centimetres, chest slightly lifted.",
          de: "Halte die Arme die ganze Zeit gestreckt, zieh die Schultern nach unten und hinten und heb den Körper nur mit den Schulterblättern ein paar Zentimeter an, die Brust leicht angehoben.",
        },
      },
      {
        phase: "停",
        text: {
          zh: "在上面停 1 秒，肘不弯。",
          en: "Hold for 1 second at the top, elbows still straight.",
          de: "Halte oben 1 s, die Ellbogen bleiben gestreckt.",
        },
      },
      {
        phase: "慢慢放松",
        text: {
          zh: "慢慢放回挂直，肘还是不弯。",
          en: "Slowly let yourself back down to a straight hang, still without bending your elbows.",
          de: "Lass dich langsam zurück in den geraden Hang ab, die Ellbogen bleiben weiter gestreckt.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 弯肘借力",
        why: {
          zh: "肘一弯就变成了小引体，是手臂在拉，肩胛没练到。",
          en: "Once your elbows bend it becomes a small pull-up: your arms do the pulling and your shoulder blades miss the work.",
          de: "Beugen sich die Ellbogen, wird daraus ein kleiner Klimmzug: Die Arme ziehen, und die Schulterblätter werden nicht trainiert.",
        },
        fix: {
          zh: "手臂全程伸直，只让肩膀往下、往后沉；肘弯了就重来。",
          en: "Keep your arms straight throughout and only draw your shoulders down and back; if your elbows bend, start the rep again.",
          de: "Halte die Arme die ganze Zeit gestreckt und zieh nur die Schultern nach unten und hinten; beugen sich die Ellbogen, fang die Wiederholung neu an.",
        },
      },
      {
        mistake: "✕ 身体前后荡",
        why: {
          zh: "身体一荡，你是借着摆动上去的，肩胛没有真的在发力。",
          en: "If your body swings, you ride the swing up and your shoulder blades aren't really doing the work.",
          de: "Schwingt der Körper, kommst du mit dem Schwung nach oben, und die Schulterblätter arbeiten nicht wirklich.",
        },
        fix: {
          zh: "先挂稳，等身体不晃了再沉肩，动作小而慢。",
          en: "Settle into a still hang first, then draw your shoulders down, keeping the movement small and slow.",
          de: "Häng dich zuerst ruhig hin, zieh die Schultern erst nach unten, wenn der Körper nicht mehr schwingt, und bewege dich klein und langsam.",
        },
      },
      {
        mistake: "✕ 挺腰后仰",
        why: {
          zh: "靠挺腰、上身后仰把胸口抬高，看起来上去了，其实肩胛没动多少。",
          en: "Arching your back and leaning back lifts your chest so it looks as if you rose, but your shoulder blades have barely moved.",
          de: "Machst du ein Hohlkreuz und lehnst dich zurück, hebt sich die Brust und es sieht aus, als kämst du hoch, aber die Schulterblätter bewegen sich kaum.",
        },
        fix: {
          zh: "胸口只微微挺起，腰腹收住，让肩膀往下沉来带动身体。",
          en: "Lift your chest only slightly, keep your midsection braced, and let your shoulders drawing down be what moves your body.",
          de: "Heb die Brust nur leicht, halte den Bauch angespannt und lass das Nach-unten-Ziehen der Schultern den Körper bewegen.",
        },
      },
    ],
  },
  {
    move: "half_crimp_hang",
    venues: ["bouldering"],
    setup: {
      zh: "站在箱子上，双手抓住 20 mm 的边。",
      en: "Stand on the box and take the 20 mm edge with both hands.",
      de: "Stell dich auf die Box und greif die 20-mm-Kante mit beiden Händen.",
    },
    steps: [
      {
        phase: null,
        text: {
          zh: "半握：手指前两节弯，拇指不压在食指上。",
          en: "Half crimp: bend the first two joints of your fingers and keep your thumb off your index finger.",
          de: "Halber Crimp: Beug die ersten zwei Fingergelenke, der Daumen liegt nicht auf dem Zeigefinger.",
        },
      },
      {
        phase: null,
        text: {
          zh: "肩膀往下沉，再屈膝，让脚离开箱子。",
          en: "Draw your shoulders down, then bend your knees so your feet leave the box.",
          de: "Zieh die Schultern nach unten, beug dann die Knie, sodass die Füße die Box verlassen.",
        },
      },
      {
        phase: null,
        text: {
          zh: "稳稳挂住，身体不晃，手型保持半握。",
          en: "Hang steadily, body still, keeping the half-crimp shape.",
          de: "Häng ruhig, der Körper schwingt nicht, die Hand bleibt im halben Crimp.",
        },
      },
      {
        phase: null,
        text: {
          zh: "时间到，脚先踩回箱子再松手。手指根部或手掌有一点疼就停，今天到此为止。",
          en: "When time is up, step back onto the box before letting go. If the base of your fingers or your palm hurts at all, stop there for today.",
          de: "Ist die Zeit um, stell die Füße zurück auf die Box und lass dann los. Tut die Fingerwurzel oder die Handfläche auch nur ein bisschen weh, hör auf – für heute ist Schluss.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 肩膀松掉挂死",
        why: {
          zh: "肩膀松掉就是被动吊在边上，身体很难稳住。",
          en: "With your shoulders let go you are hanging passively from the edge, and it is hard to keep your body steady.",
          de: "Lässt du die Schultern los, hängst du passiv an der Kante, und der Körper bleibt kaum stabil.",
        },
        fix: {
          zh: "抓好以后先把肩膀往下沉，再屈膝离箱，挂的时候一直保持。",
          en: "Once you have the edge, draw your shoulders down before your feet leave the box, and keep them there for the whole hang.",
          de: "Zieh nach dem Greifen zuerst die Schultern nach unten, beug dann die Knie, um die Box zu verlassen, und halte die Schultern während des ganzen Hangs unten.",
        },
      },
      {
        mistake: "✕ 重心偏向一只手",
        why: {
          zh: "身体偏到一边，体重就大多压在一只手的手指上，那只手受的力比这一组该有的大。",
          en: "If your body hangs to one side, most of your weight lands on one hand's fingers, which then take more load than the set is meant to give them.",
          de: "Hängt dein Körper zu einer Seite, liegt das meiste Gewicht auf den Fingern einer Hand, und diese Hand trägt mehr Last, als der Satz vorsieht.",
        },
        fix: {
          zh: "两手抓得一样深，身体挂在两手正中间，让两边手指一起分担。",
          en: "Grip equally deep with both hands and hang centred between them, so both sets of fingers share the load.",
          de: "Greif mit beiden Händen gleich tief und häng mittig zwischen den Händen, damit die Finger beider Seiten die Last teilen.",
        },
      },
      {
        mistake: "✕ 身体前后荡",
        why: {
          zh: "身体一荡，手指上的力就一下大一下小，这就不是稳稳地挂了。",
          en: "When your body swings, the load on your fingers surges and drops, so it is no longer a steady hang.",
          de: "Schwingt der Körper, wird die Last auf den Fingern mal größer, mal kleiner – das ist kein ruhiger Hang mehr.",
        },
        fix: {
          zh: "屈膝离箱时慢一点，脚轻轻离开，不要蹬；荡起来就踩回箱子，重新开始。",
          en: "Leave the box gently, lifting your feet instead of pushing off; if you start to swing, step back onto the box and begin again.",
          de: "Beug die Knie beim Verlassen der Box langsam, heb die Füße sanft an und stoß dich nicht ab; fängst du an zu schwingen, stell die Füße zurück auf die Box und beginn von vorn.",
        },
      },
    ],
  },
  {
    move: "cmj",
    venues: ["basketball"],
    setup: {
      zh: "双脚与髋同宽站直，手臂自然垂在身体两侧。有髌腱炎或膝盖不稳先别跳；跳的时候膝盖或跟腱疼就停。",
      en: "Stand tall with your feet hip-width apart and your arms hanging at your sides. If you have patellar tendinitis or an unstable knee, skip jumping for now; stop if your knee or Achilles tendon hurts while jumping.",
      de: "Steh aufrecht, die Füße hüftbreit, die Arme hängen locker neben dem Körper. Hast du eine Patellasehnenentzündung oder ein instabiles Knie, spring vorerst nicht; tun beim Springen Knie oder Achillessehne weh, hör auf.",
    },
    steps: [
      {
        phase: "下蹲摆臂",
        text: {
          zh: "手臂往后摆，同时快速下蹲到大约四分之一到半蹲，不在底下停。",
          en: "Swing your arms back as you drop quickly into a quarter to half squat, without pausing at the bottom.",
          de: "Schwing die Arme nach hinten und geh gleichzeitig schnell in eine Viertel- bis halbe Kniebeuge, ohne unten zu pausieren.",
        },
      },
      {
        phase: "向上爆发",
        text: {
          zh: "一蹲到位就立刻蹬地往上跳，手臂一起往上甩，髋、膝、踝全部伸直。",
          en: "As soon as you reach the bottom, drive through the floor and jump, swinging your arms up as your hips, knees and ankles straighten.",
          de: "Sobald du unten bist, drück dich sofort vom Boden ab und spring; die Arme schwingen mit nach oben, Hüfte, Knie und Sprunggelenke strecken sich ganz.",
        },
      },
      {
        phase: "落地站稳",
        text: {
          zh: "前脚掌先着地，踝、膝、髋一起弯曲缓冲，膝盖对准脚尖；完全站稳了再跳下一次。",
          en: "Land on the balls of your feet and let your ankles, knees and hips bend together to absorb it, knees over your toes; settle completely before the next jump.",
          de: "Lande zuerst auf dem Fußballen und fang den Aufprall ab, indem sich Sprunggelenke, Knie und Hüfte gemeinsam beugen, die Knie über den Fußspitzen; steh ganz sicher, bevor du erneut springst.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 落地膝内扣",
        why: {
          zh: "落地时膝盖往里倒，冲击就压在膝关节上，而不是由腿上的肌肉接住。",
          en: "When your knees cave in on landing, the impact goes into the knee joint instead of being caught by the leg muscles.",
          de: "Fallen die Knie bei der Landung nach innen, geht der Aufprall ins Kniegelenk, statt von den Beinmuskeln aufgefangen zu werden.",
        },
        fix: {
          zh: "落地时膝盖对准脚尖；扣得住就先跳低一点，或者换成原地落地练习。",
          en: "Land with your knees pointing over your toes; if they still cave, jump lower for now or practise landings on the spot.",
          de: "Lande mit den Knien in Linie mit den Fußspitzen; fallen sie trotzdem nach innen, spring vorerst niedriger oder übe Landungen auf der Stelle.",
        },
      },
      {
        mistake: "✕ 直腿硬落地",
        why: {
          zh: "腿伸直着落地，冲击没有经过踝、膝、髋的弯曲来缓冲，直接传上去。",
          en: "Landing with straight legs sends the impact straight up, without the bend in ankles, knees and hips to soften it.",
          de: "Landest du mit gestreckten Beinen, geht der Aufprall ungedämpft nach oben, weil sich Sprunggelenke, Knie und Hüfte nicht beugen.",
        },
        fix: {
          zh: "前脚掌先着地，踝、膝、髋一起弯下去，落地要轻，听不到砸地的声音。",
          en: "Touch down on the balls of your feet and let ankles, knees and hips bend together; land quietly, without a thud.",
          de: "Lande zuerst auf dem Fußballen und beug Sprunggelenke, Knie und Hüfte gemeinsam; lande leise, ohne dass man einen Aufschlag hört.",
        },
      },
      {
        mistake: "✕ 手臂没摆",
        why: {
          zh: "手臂不摆，就少了一部分往上的力，跳起来也更难协调。",
          en: "Without the arm swing you lose part of the upward drive, and the jump is harder to coordinate.",
          de: "Ohne Armschwung fehlt dir ein Teil der Kraft nach oben, und der Sprung ist schwerer zu koordinieren.",
        },
        fix: {
          zh: "下蹲时手臂往后摆，起跳时跟着往上甩，手臂和腿一起发力。",
          en: "Swing your arms back as you dip and up as you take off, so arms and legs drive together.",
          de: "Schwing die Arme beim Eintauchen nach hinten und beim Absprung nach oben, damit Arme und Beine gemeinsam arbeiten.",
        },
      },
    ],
  },
  {
    move: "decel_lunge",
    venues: ["basketball"],
    setup: {
      zh: "运动姿态站好：双脚与肩同宽，膝和髋微屈，重心在前脚掌。先慢速练刹车，稳了再加快；膝盖疼或者刹不住就停。",
      en: "Stand in an athletic stance: feet shoulder-width apart, knees and hips slightly bent, weight on the balls of your feet. Practise braking slowly first and speed up once you are steady; stop if your knee hurts or you can't stop cleanly.",
      de: "Nimm eine athletische Haltung ein: Füße schulterbreit, Knie und Hüfte leicht gebeugt, Gewicht auf den Fußballen. Übe das Abbremsen erst langsam und werde schneller, wenn du sicher stehst; tut das Knie weh oder kannst du nicht sauber anhalten, hör auf.",
    },
    steps: [
      {
        phase: "向前冲一步",
        text: {
          zh: "向前快速冲出一大步，前脚全脚掌踩实。",
          en: "Burst forward into one long, quick step and plant your whole front foot.",
          de: "Mach schnell einen großen Schritt nach vorn und setz den ganzen vorderen Fuß fest auf.",
        },
      },
      {
        phase: "急停下沉",
        text: {
          zh: "髋往下沉、往后坐，用前腿刹住；上身稍微前倾，但不往前扑。",
          en: "Sink your hips down and back and brake with your front leg; lean your chest slightly forward without pitching over.",
          de: "Sink mit der Hüfte nach unten und hinten und bremse mit dem vorderen Bein ab; der Oberkörper neigt sich leicht nach vorn, kippt aber nicht vornüber.",
        },
      },
      {
        phase: "稳住",
        text: {
          zh: "在最低处稳住 1–2 秒，前膝对准脚尖，前脚跟踩实。",
          en: "Hold the low position for 1–2 seconds, front knee over your toes and front heel down.",
          de: "Halte unten 1–2 s, das vordere Knie über den Fußspitzen und die vordere Ferse am Boden.",
        },
      },
      {
        phase: "蹬回起点",
        text: {
          zh: "用前脚蹬地回到起点，换另一条腿，左右交替。",
          en: "Push off your front foot back to the start, then switch legs and keep alternating.",
          de: "Drück dich mit dem vorderen Fuß zurück zum Start, wechsle das Bein und wechsle weiter ab.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 前膝内扣",
        why: {
          zh: "刹车时前膝往里倒，减速的力就扭在膝关节上；变向越急，膝盖受的力越大。",
          en: "If your front knee caves in as you brake, the stopping force twists the knee; the sharper the stop, the more load the knee takes.",
          de: "Fällt das vordere Knie beim Bremsen nach innen, verdreht die Bremskraft das Kniegelenk; je schärfer der Stopp, desto mehr Last trägt das Knie.",
        },
        fix: {
          zh: "前膝对准脚尖；扣得住就放慢冲出的速度，先把慢速刹车练稳。",
          en: "Keep your front knee over your toes; if it still caves, slow the step down and get the slow brake steady first.",
          de: "Halte das vordere Knie über den Fußspitzen; fällt es trotzdem nach innen, mach den Schritt langsamer und übe zuerst das langsame Bremsen sicher.",
        },
      },
      {
        mistake: "✕ 上身往前扑",
        why: {
          zh: "上身扑出去，重心就冲过了前脚，刹车变成了往前栽。",
          en: "When your chest pitches forward, your weight shoots past your front foot and the brake turns into a fall forward.",
          de: "Kippt der Oberkörper nach vorn, schießt dein Schwerpunkt über den vorderen Fuß hinaus, und aus dem Bremsen wird ein Vornüberfallen.",
        },
        fix: {
          zh: "髋往下沉、往后坐，让前腿和臀部去刹车，上身只是稍微前倾。",
          en: "Sink your hips down and back so your front leg and glutes do the braking, with your chest only slightly forward.",
          de: "Sink mit der Hüfte nach unten und hinten, damit vorderes Bein und Gesäß bremsen; der Oberkörper neigt sich nur leicht nach vorn.",
        },
      },
      {
        mistake: "✕ 前脚跟离地",
        why: {
          zh: "前脚跟一抬，只剩脚尖在刹车，膝盖往前顶，人也站不稳。",
          en: "With your front heel up, only your toes are braking, your knee shoots forward and you lose balance.",
          de: "Ist die vordere Ferse oben, bremsen nur die Zehen, das Knie schiebt nach vorn, und du stehst unsicher.",
        },
        fix: {
          zh: "前脚全脚掌踩实，刹住以后脚跟一直压在地上。",
          en: "Plant your whole front foot and keep the heel pressed down once you have stopped.",
          de: "Setz den ganzen vorderen Fuß fest auf und halte die Ferse nach dem Anhalten am Boden.",
        },
      },
    ],
  },
  {
    move: "nordic_curl",
    venues: ["basketball"],
    setup: {
      zh: "跪在软垫上，脚踝固定在重物或器械下面，或者请人按住；从膝盖到头保持一条直线，臀部夹紧。大腿后侧拉伤还没好就先别做；练的时候大腿后侧突然刺痛就停。",
      en: "Kneel on a soft pad with your ankles fixed under something heavy or a machine, or held by a partner; keep a straight line from knees to head and squeeze your glutes. Skip this while a hamstring strain is still healing, and stop if you feel a sudden sharp pain in the back of your thigh.",
      de: "Knie dich auf eine weiche Matte, die Knöchel unter etwas Schwerem oder einem Gerät fixiert oder von einer Person gehalten; halte von den Knien bis zum Kopf eine gerade Linie und press das Gesäß zusammen. Mach die Übung nicht, solange eine Zerrung der hinteren Oberschenkelmuskeln noch nicht verheilt ist; spürst du dabei plötzlich einen stechenden Schmerz hinten im Oberschenkel, hör auf.",
    },
    steps: [
      {
        phase: "慢慢前倒",
        text: {
          zh: "用大腿后侧刹住，身体保持一条直线，尽量慢地往前倒。刚开始只倒一小段也行。",
          en: "Brake with your hamstrings and lower forward as slowly as you can, body in one straight line. Going only part of the way at first is fine.",
          de: "Bremse mit den hinteren Oberschenkelmuskeln ab, halte den Körper in einer geraden Linie und kipp so langsam wie möglich nach vorn. Am Anfang reicht auch nur ein kleines Stück.",
        },
      },
      {
        phase: "手撑住",
        text: {
          zh: "刹不住的时候，双手撑地把身体接住，不要砸下去。",
          en: "When you can't hold it any longer, catch yourself on your hands instead of dropping.",
          de: "Kannst du nicht mehr bremsen, fang dich mit den Händen auf, statt abzustürzen.",
        },
      },
      {
        phase: "推回跪直",
        text: {
          zh: "用手推一把回到跪直，再开始下一次。每组少做几次：练完一两天大腿后侧会很酸。",
          en: "Push off with your hands back to kneeling upright before the next rep. Keep sets short: your hamstrings will be very sore for a day or two.",
          de: "Drück dich mit den Händen zurück in den aufrechten Kniestand, bevor die nächste Wiederholung beginnt. Mach pro Satz wenige Wiederholungen: Die hinteren Oberschenkelmuskeln haben nach dem Training ein bis zwei Tage lang starken Muskelkater.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 屁股往后撅、髋弯了",
        why: {
          zh: "髋一弯，身体就不是靠大腿后侧刹住往前倒，而是在弯腰，练的就不是这个动作了。",
          en: "Once your hips bend you are folding at the waist rather than lowering against your hamstrings, so it is no longer the same exercise.",
          de: "Beugt sich die Hüfte, bremst du dich nicht mit den hinteren Oberschenkelmuskeln beim Vornüberkippen ab, sondern knickst in der Taille ein, und das ist nicht mehr diese Übung.",
        },
        fix: {
          zh: "臀部夹紧，从膝盖到头保持一条直线；直线保不住的地方，就是今天倒到的位置。",
          en: "Squeeze your glutes and keep a straight line from knees to head; where you can't hold the line is how far you go today.",
          de: "Press das Gesäß zusammen und halte von den Knien bis zum Kopf eine gerade Linie; dort, wo du die Linie nicht mehr halten kannst, liegt heute deine Grenze.",
        },
      },
      {
        mistake: "✕ 倒得太快、砸到地上",
        why: {
          zh: "这个动作练的就是往前倒的那一段刹车；一下子倒下去，这一段就没练到，还容易摔伤手腕。",
          en: "The exercise is the braking on the way down; falling straight through skips it, and the landing can hurt your wrists.",
          de: "Bei dieser Übung trainierst du das Abbremsen auf dem Weg nach vorn; fällst du einfach durch, wird dieser Teil nicht trainiert, und du kannst dir leicht die Handgelenke verletzen.",
        },
        fix: {
          zh: "尽量慢地倒，只倒到还刹得住的位置；刹不住了就用手接住，不要砸。",
          en: "Lower as slowly as you can and only as far as you can still brake; when you can't, catch yourself with your hands.",
          de: "Kipp so langsam wie möglich und nur so weit, wie du noch bremsen kannst; kannst du nicht mehr bremsen, fang dich mit den Händen auf, statt aufzuschlagen.",
        },
      },
      {
        mistake: "✕ 塌腰挺肚子",
        why: {
          zh: "腰一塌、肚子往前挺，力就压到了腰上，身体也不再是一条直线。",
          en: "When your lower back sags and your belly pushes out, the load moves into your lower back and your body loses its straight line.",
          de: "Sackt der untere Rücken durch und schiebt sich der Bauch nach vorn, wandert die Last in den unteren Rücken, und der Körper ist keine gerade Linie mehr.",
        },
        fix: {
          zh: "收紧腹部、夹紧臀部，肋骨往下收，从膝盖到头像一块板一样往前倒。",
          en: "Brace your stomach, squeeze your glutes and keep your ribs down, so you lower like one plank from knees to head.",
          de: "Spann den Bauch an, press das Gesäß zusammen und zieh die Rippen nach unten, damit du dich von den Knien bis zum Kopf wie ein Brett nach vorn kippst.",
        },
      },
    ],
  },
  {
    move: "single_leg_rdl",
    venues: ["basketball"],
    setup: {
      zh: "单腿站稳，支撑腿膝盖微屈；双手自然垂在肩膀下方，可以在对侧手拿一只哑铃。",
      en: "Stand on one leg with that knee slightly bent; let your arms hang under your shoulders, with a dumbbell in the opposite hand if you like.",
      de: "Steh sicher auf einem Bein, das Standbein-Knie leicht gebeugt; lass die Arme unter den Schultern hängen, in der gegenüberliegenden Hand kannst du eine Kurzhantel halten.",
    },
    steps: [
      {
        phase: "屈髋下放",
        text: {
          zh: "上身向前折叠，另一条腿同时向后抬起，和上身成一条直线；背保持平，髋部朝着地面。大腿后侧有拉伸感就停。",
          en: "Fold your trunk forward as the other leg lifts behind you, leg and trunk in one line; keep your back flat and your hips facing the floor. Stop when you feel a stretch in the back of your thigh.",
          de: "Klapp den Oberkörper nach vorn, während sich das andere Bein hinter dir hebt, Bein und Oberkörper in einer Linie; halte den Rücken gerade, die Hüfte zeigt zum Boden. Hör auf, sobald du hinten am Oberschenkel eine Dehnung spürst.",
        },
      },
      {
        phase: "伸髋起身",
        text: {
          zh: "支撑腿的臀部和大腿后侧发力，把上身带回站直；后腿跟着上身一起放下来。",
          en: "Drive with the glute and hamstring of your standing leg to bring your trunk back upright; the back leg comes down together with your trunk.",
          de: "Drück dich mit Gesäß und hinterem Oberschenkel des Standbeins nach oben und richte den Oberkörper wieder auf; das hintere Bein senkt sich gemeinsam mit dem Oberkörper ab.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 髋部翻开",
        why: {
          zh: "髋一翻开，身体就拧向一边，不再是正对地面往下折。",
          en: "Once your hip opens, your body twists to one side and you are no longer folding square to the floor.",
          de: "Öffnet sich die Hüfte, dreht sich dein Körper zur Seite, und du klappst nicht mehr gerade zum Boden nach vorn.",
        },
        fix: {
          zh: "两侧髋部都朝着地面，后腿笔直向后抬，不往旁边甩。",
          en: "Keep both hips facing the floor and lift the back leg straight behind you, not out to the side.",
          de: "Beide Hüften zeigen zum Boden, das hintere Bein hebt sich gerade nach hinten und schwingt nicht zur Seite.",
        },
      },
      {
        mistake: "✕ 背弓起来了",
        why: {
          zh: "背一弓，往下的幅度就是靠弯腰凑出来的，不是靠髋在折叠。",
          en: "Once your back rounds, the range comes from bending your spine instead of folding at the hip.",
          de: "Wird der Rücken rund, kommt der Bewegungsumfang vom Beugen der Wirbelsäule und nicht vom Klappen in der Hüfte.",
        },
        fix: {
          zh: "只下到背还能保持平的位置，大腿后侧有拉伸感就停。",
          en: "Go only as low as your back stays flat, and stop when you feel the stretch in the back of your thigh.",
          de: "Geh nur so tief, wie der Rücken gerade bleibt, und hör auf, sobald du hinten am Oberschenkel eine Dehnung spürst.",
        },
      },
      {
        mistake: "✕ 蹲下去了",
        why: {
          zh: "支撑腿膝盖弯多了，身体是往下蹲，而不是在髋部向前折叠。",
          en: "With the standing knee bent too far, you are squatting down instead of folding forward at the hip.",
          de: "Ist das Standbein-Knie zu stark gebeugt, gehst du in die Kniebeuge, statt dich in der Hüfte nach vorn zu klappen.",
        },
        fix: {
          zh: "支撑腿膝盖只微屈，上身向前折叠，后腿向后抬起。",
          en: "Keep only a slight bend in the standing knee, fold your trunk forward and lift the back leg behind you.",
          de: "Beug das Standbein-Knie nur leicht, klapp den Oberkörper nach vorn und heb das hintere Bein nach hinten.",
        },
      },
    ],
  },
  {
    move: "step_up",
    venues: ["cycling"],
    setup: {
      zh: "面对台阶站好，一只脚整只踩在台阶上；台阶的高度让这条腿的膝盖约成 90°。上身直立。膝盖疼就跳过这个动作。",
      en: "Stand facing the step with one whole foot on it; the step should be high enough that this knee is bent to about 90°. Stand tall. Skip this move if your knees hurt.",
      de: "Stell dich mit dem Gesicht zur Stufe und setz einen Fuß ganz darauf; die Stufe ist so hoch, dass das Knie dieses Beins etwa 90° hat. Steh aufrecht. Hast du Knieschmerzen, lass diese Übung aus.",
    },
    steps: [
      {
        phase: "踩上去",
        text: {
          zh: "用上面那只脚的脚跟发力，把身体撑上台阶站直；后脚不蹬地，只是跟着上来。上身保持直立，膝盖对着脚尖。",
          en: "Press through the heel of the top foot to lift yourself up until you stand tall on the step; the back foot does not push off, it only follows. Keep your trunk upright and your knee in line with your toes.",
          de: "Drück dich über die Ferse des oberen Fußes nach oben, bis du aufrecht auf der Stufe stehst; der hintere Fuß drückt nicht ab, er folgt nur. Halte den Oberkörper aufrecht, das Knie zeigt in Richtung der Fußspitzen.",
        },
      },
      {
        phase: "慢慢下",
        text: {
          zh: "还是上面那条腿用力，慢慢把身体放下去；后脚轻轻落地，别砸下来。",
          en: "Keep working with the top leg and lower yourself slowly; let the back foot touch down softly instead of dropping onto it.",
          de: "Arbeite weiter mit dem oberen Bein und senk dich langsam ab; setz den hinteren Fuß sacht auf, lass ihn nicht fallen.",
        },
      },
    ],
    fixes: [
      {
        mistake: "✕ 膝盖内扣",
        why: {
          zh: "膝盖往里倒，腿就不是顺着脚尖的方向发力，单腿撑着也更不稳。",
          en: "When the knee falls inward, your leg stops pushing in line with your foot and you are less steady on one leg.",
          de: "Fällt das Knie nach innen, drückt das Bein nicht mehr in Richtung des Fußes, und du stehst auf einem Bein unsicherer.",
        },
        fix: {
          zh: "上去和下来时，台阶上那条腿的膝盖一直对着脚尖。",
          en: "On the way up and down, keep the knee of the leg on the step pointing the same way as your toes.",
          de: "Beim Hoch- und Runtergehen zeigt das Knie des Beins auf der Stufe die ganze Zeit in Richtung der Fußspitzen.",
        },
      },
      {
        mistake: "✕ 上身前趴",
        why: {
          zh: "上身往前一趴，就不再是直立着靠上面那条腿站起来。",
          en: "Once your trunk tips forward, you are no longer standing up tall on the top leg.",
          de: "Kippt der Oberkörper nach vorn, stehst du nicht mehr aufrecht mit dem oberen Bein auf.",
        },
        fix: {
          zh: "上身保持直立，胸口朝前，用上面那只脚的脚跟发力站起。",
          en: "Stay upright with your chest facing forward and stand up by pressing through the heel of the top foot.",
          de: "Bleib aufrecht, die Brust zeigt nach vorn, und steh über die Ferse des oberen Fußes auf.",
        },
      },
      {
        mistake: "✕ 前脚跟离地",
        why: {
          zh: "脚跟一抬，就成了用脚尖在蹬，而不是脚跟发力，膝盖也跟着往前冲。",
          en: "When the heel comes up, you are pushing from your toes instead of your heel, and the knee runs forward.",
          de: "Hebt sich die Ferse, drückst du mit den Zehen statt mit der Ferse ab, und das Knie schiebt nach vorn.",
        },
        fix: {
          zh: "整只脚踩在台阶上，脚跟踩实，用脚跟发力站起。",
          en: "Put your whole foot on the step, keep the heel down and press through it to stand up.",
          de: "Setz den ganzen Fuß auf die Stufe, lass die Ferse unten und steh über die Ferse auf.",
        },
      },
    ],
  },
];

/** The lesson for a move, if it has one */
export function lessonFor(move: string): TrainingLesson | undefined {
  return TRAINING_LESSONS.find((l) => l.move === move);
}

/** The lessons a venue lists, in the room's order */
export function lessonsFor(venue: TrainingSport): TrainingLesson[] {
  return TRAINING_LESSONS.filter((l) => l.venues.includes(venue));
}
