import { t } from "./text";
import type { ClimbLesson } from "./types";

export const HOLDS_LESSONS: ClimbLesson[] = [
  {
    id: "holds-edges",
    level: "holds",
    title: t("抓多紧", "How hard to grip", "Wie fest greifen"),
    ask: t(
      "小边是不是抠得越死越稳？",
      "Is it safer to crimp as hard as I can?",
      "Hält eine Leiste besser, je fester ich zupacke?",
    ),
    lead: t(
      "能开手或半抠就别全抠，抓到不滑就够了。",
      "Use an open hand or half crimp rather than a full crimp, and grip just hard enough not to slip.",
      "Greif lieber mit hängenden oder halb aufgestellten Fingern als ganz aufgestellt, und nur so fest, dass du nicht abrutschst.",
    ),
    parts: [
      {
        scene: "edges",
        steps: [
          {
            id: "jug",
            name: t("大把手", "Jug", "Henkel"),
            text: t(
              "手指扣进去，手臂伸直。",
              "Hook your fingers in and keep your arm long.",
              "Finger einhaken, Arm lang lassen.",
            ),
          },
          {
            id: "open",
            name: t("开手", "Open hand", "Hängende Finger"),
            text: t(
              "指尖那一节搭在边上，指节自然弯，拇指不压。",
              "Rest your fingertips on the edge, fingers softly bent, thumb off.",
              "Die Fingerkuppen liegen auf der Kante, die Gelenke locker gebeugt, der Daumen drückt nicht.",
            ),
          },
          {
            id: "half",
            name: t("半抠", "Half crimp", "Halb aufgestellt"),
            text: t(
              "中间指节弯到约 90°。{practice}",
              "Bend the middle joint to about 90°. {practice}",
              "Das Mittelgelenk ist etwa 90° gebeugt. {practice}",
            ),
          },
          {
            id: "full",
            name: t("全抠", "Full crimp", "Aufgestellte Finger"),
            text: t(
              "指尖节往后翘，拇指压上去。指根变红的地方受力很大。",
              "Fingertips bent back, thumb on top. The red spot at the base of the finger is under heavy load.",
              "Die Endgelenke überstreckt, der Daumen obendrauf. Die rote Stelle am Fingeransatz steht unter hoher Last.",
            ),
          },
          {
            id: "ease",
            name: t("松到刚好", "Ease off", "Lockerlassen"),
            text: t(
              "抓到以后慢慢松手劲，松到刚好不滑。",
              "Once you have it, relax your grip until it is just enough not to slip.",
              "Hast du den Griff, lass nach, bis es gerade noch nicht rutscht.",
            ),
          },
        ],
        mistakes: [
          {
            id: "crimp",
            name: t("见点就全抠", "Crimping everything", "Alles aufstellen"),
            look: t(
              "全抠感觉最稳，指根受的力也大得多。",
              "It feels safest, but the base of the finger takes far more load.",
              "Es fühlt sich am sichersten an, doch der Fingeransatz bekommt viel mehr Last.",
            ),
            fix: t(
              "容易的线上，规定自己只用开手。",
              "On easy problems, make yourself use an open hand only.",
              "Mach dir zur Regel: auf leichten Bouldern nur hängende Finger.",
            ),
          },
          {
            id: "squeeze",
            name: t("大把手也捏死", "Death-gripping the jugs", "Henkel zerquetschen"),
            look: t(
              "一紧张，好抓的点也用全力。",
              "When you are tense, even the good holds get full force.",
              "Bist du angespannt, bekommt selbst ein guter Griff volle Kraft.",
            ),
            fix: t(
              "每抓一个点呼一口气，手松一点。",
              "Breathe out at each hold and let your hand soften a little.",
              "Atme an jedem Griff aus und lass die Hand etwas locker.",
            ),
          },
          {
            name: t(
              "脚滑时手还抠着小边",
              "Crimping as a foot slips",
              "Fußrutscher an der Leiste",
            ),
            look: t(
              "手指突然受一股猛力。",
              "The fingers take a sudden heavy jolt.",
              "Die Finger bekommen einen plötzlichen harten Ruck.",
            ),
            fix: t("先把脚踩稳。", "Get your feet solid first.", "Erst die Füße sicher stellen."),
          },
        ],
      },
    ],
    points: [
      t(
        "指根有个按住肌腱的小环，叫 A2 滑车。一个 6 人的受力模型估算：单指指尖出力相近时，它开手受约 8 牛，全抠约 255 牛。{study}",
        "A small loop at the base of the finger, the A2 pulley, holds the tendon to the bone. For a similar fingertip force, a model based on 6 people estimated about 8 N on it with an open hand and 255 N with a full crimp. {study}",
        "Am Fingeransatz hält eine kleine Schlinge die Sehne am Knochen, das A2-Ringband. Ein Modell mit 6 Personen schätzte bei ähnlicher Kraft an der Fingerkuppe: etwa 8 N mit hängenden Fingern, 255 N aufgestellt. {study}",
      ),
      t(
        "另一项实验用遗体手指加载到出现损伤。指尖受力相近时，A2 滑车受力开手约 120 牛，全抠约 290 牛。{study}",
        "In cadaver fingers loaded until injury, fingertip forces were similar. The A2 pulley took about 120 N with an open hand and 290 N with a full crimp. {study}",
        "In einem Versuch wurden Fingerpräparate bis zur Verletzung belastet. Bei ähnlicher Kraft an der Fingerkuppe wirkten auf das A2-Ringband etwa 120 N mit hängenden und 290 N mit aufgestellten Fingern. {study}",
      ),
      t(
        "两种算法倍数差很多，方向一样：全抠受力大。",
        "The two disagree on how many times more, but both say the full crimp loads it harder.",
        "Wie viel mehr es ist, darin unterscheiden sich beide stark, die Richtung ist gleich: Aufgestellt belastet stärker.",
      ),
      t(
        "在 23 毫米宽的边上，开手并不比半抠弱。{study}",
        "On a 23 mm edge the open hand was no weaker than the half crimp. {study}",
        "An einer 23 mm tiefen Leiste war man mit hängenden Fingern nicht schwächer als halb aufgestellt. {study}",
      ),
    ],
    drill: [
      t(
        "在直壁的容易线上爬 5 条。每个点试着松手劲，松到快滑为止。{practice}",
        "Climb 5 easy problems on a vertical wall. On each hold, relax until you are about to slip. {practice}",
        "Klettere 5 leichte Boulder an der senkrechten Wand. Lass an jedem Griff nach, bis du fast rutschst. {practice}",
      ),
    ],
    pass: [
      t(
        "爬热身难度的线，全程没有全抠。",
        "You get up your warm-up problems without a single full crimp.",
        "Du schaffst deine Aufwärmboulder, ohne einmal ganz aufzustellen.",
      ),
    ],
    safety: [
      t(
        "指根啪地响一声，或者肿了：马上停，去看医生。",
        "A pop or swelling at the base of a finger: stop and see a doctor.",
        "Knallt es am Fingeransatz oder schwillt er an: aufhören und zum Arzt.",
      ),
      t(
        "还在长个子的青少年不要全抠，等生长板闭合再说。",
        "Teenagers who are still growing should not full crimp until the growth plates have closed.",
        "Jugendliche im Wachstum sollen die Finger nicht aufstellen, bis die Wachstumsfugen geschlossen sind.",
      ),
    ],
    src: ["vigouroux-2006", "oppelt-2013", "zihlmann-2025", "baertschi-2023", "quarmby-2023"],
  },
  {
    id: "holds-slopers",
    level: "holds",
    title: t("没有边的点", "Slopers and pinches", "Sloper und Zangen"),
    ask: t(
      "光溜溜没有边，怎么可能抓得住？",
      "It is smooth and has no edge. How can anyone hold that?",
      "Glatt und ohne Kante. Wie soll man das halten?",
    ),
    lead: t(
      "圆点靠摩擦，整只手贴上，身体沉到点下面；捏点靠拇指在对面夹。",
      "A sloper holds by friction, so lay your whole hand on it and hang below; a pinch is held by your thumb working against your fingers.",
      "Ein Sloper hält durch Reibung, also die ganze Hand auflegen und darunter hängen; bei der Zange drückt der Daumen von der Gegenseite dagegen.",
    ),
    parts: [
      {
        scene: "slopers",
        steps: [
          {
            id: "wrap",
            name: t("整个贴上", "Wrap it", "Auflegen"),
            text: t(
              "手掌和手指整个贴上去，找最糙的地方。",
              "Press palm and fingers onto it and find the roughest patch.",
              "Leg Handfläche und Finger auf und such die rauste Stelle.",
            ),
          },
          {
            id: "low",
            name: t("沉下去", "Get low", "Tief gehen"),
            text: t(
              "弯膝盖，让身体沉到点下面，手臂伸直。",
              "Bend your knees until your body is under the hold, arms straight.",
              "Beug die Knie, bis der Körper unter dem Griff ist, Arme lang.",
            ),
          },
          {
            id: "load",
            name: t("慢慢压重量", "Load it slowly", "Langsam belasten"),
            text: t(
              "重量一点点交过去，手腕顺着弧面。",
              "Give it your weight bit by bit, wrist following the curve.",
              "Gib das Gewicht nach und nach darauf, das Handgelenk folgt der Rundung.",
            ),
          },
          {
            id: "rise",
            name: t("对比：身体升高", "Compare: rising", "Zum Vergleich: höher"),
            text: t(
              "身体一升高，拉的方向朝外，手就滑出来。",
              "Rise up and you pull outward, and the hand slides off.",
              "Kommst du höher, ziehst du nach außen, und die Hand rutscht ab.",
            ),
          },
          {
            id: "pinch",
            name: t("捏点", "Pinch", "Zange"),
            text: t(
              "拇指在一边，四指在另一边，一起夹。",
              "Thumb on one side, fingers on the other, and squeeze.",
              "Daumen auf die eine Seite, Finger auf die andere, und zudrücken.",
            ),
          },
        ],
        mistakes: [
          {
            id: "tips",
            name: t("只用指尖", "Fingertips only", "Nur mit den Kuppen"),
            look: t(
              "像抓小边那样抓，接触面太小。",
              "If you crimp it, too little skin touches the hold.",
              "Wie eine Leiste gegriffen, liegt zu wenig Haut auf.",
            ),
            fix: t(
              "手掌和指节都贴上。",
              "Get your palm and the whole length of your fingers onto it.",
              "Handfläche und alle Fingerglieder auflegen.",
            ),
          },
          {
            id: "stand",
            name: t("起身太快，胯离墙", "Rushing up, hips out", "Zu schnell hoch, Hüfte weg"),
            look: t(
              "拉的方向一变，点就抓不住了。",
              "The direction of your pull changes and the hold stops holding.",
              "Die Zugrichtung ändert sich, und der Griff hält nicht mehr.",
            ),
            fix: t(
              "移动时胯保持低，贴着墙。",
              "Keep your hips low and close while you move.",
              "Halt beim Bewegen die Hüfte tief und nah an der Wand.",
            ),
          },
          {
            name: t("粉糊了厚厚一层", "Caked chalk", "Zugekleisterte Griffe"),
            look: t(
              "手上和点上全是一层旧粉。",
              "Hands and holds are covered in a layer of old chalk.",
              "Auf Händen und Griffen liegt eine Schicht altes Chalk.",
            ),
            fix: t(
              "粉薄薄上一层，顺手刷一刷点。",
              "Use a thin layer and brush the hold while you are at it.",
              "Nur dünn chalken und den Griff gleich abbürsten.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "点面越斜，手能出的最大力越小：熟手在斜 0° 到 40°、深 1 到 4 厘米的点上，平均是 25 到 49 公斤。{study}",
        "The steeper the face of the hold, the less force you can put on it: skilled climbers averaged between 25 and 49 kg on holds sloping 0° to 40° and 1 to 4 cm deep. {study}",
        "Je schräger die Grifffläche, desto weniger Maximalkraft: Geübte brachten an Griffen mit 0° bis 40° Neigung und 1 bis 4 cm Tiefe im Mittel 25 bis 49 kg auf. {study}",
      ),
      t(
        "浅点（1 到 2 厘米）斜过 20° 就明显掉力，深点（3 到 4 厘米）到 40° 才明显掉。{study}",
        "On shallow holds (1 to 2 cm) force drops clearly past 20°, on deep ones (3 to 4 cm) only at 40°. {study}",
        "Bei wenig tiefen Griffen (1 bis 2 cm) sinkt die Kraft über 20° deutlich, bei tiefen Griffen (3 bis 4 cm) erst bei 40°. {study}",
      ),
      t(
        "那次测的是平的斜面，不是大圆球点。",
        "That test used flat sloping edges, not big rounded slopers.",
        "Getestet wurden flache, schräge Leisten, keine großen runden Sloper.",
      ),
      t(
        "捏也比抓大把手难出力：宽捏点的拉力少 6% 到 19%，窄捏点少 31% 到 46%。{study}",
        "A pinch also gives you less pull than a jug: 6% to 19% less on wide pinches and 31% to 46% less on narrow ones. {study}",
        "Auch an Zangen ist weniger drin als am Henkel: an breiten 6 % bis 19 % weniger Zugkraft, an schmalen 31 % bis 46 %. {study}",
      ),
      t(
        "镁粉的研究说法不一：有的实验里摩擦多了约 19% 到 22%，有的反而变少。新实验认为要看手湿不湿、是什么岩面。{study}",
        "Studies on chalk disagree: in one friction rose by about 19% to 22%, in another it fell. Newer work says it depends on how damp your hand is and on the surface. {study}",
        "Die Studien zu Chalk widersprechen sich: In einer stieg die Reibung um etwa 19 % bis 22 %, in einer anderen sank sie. Neuere Versuche sagen: Es kommt auf die Handfeuchte und die Oberfläche an. {study}",
      ),
    ],
    drill: [
      t(
        "站在地上拉同一个圆点，蹲低拉一次，站高再拉一次。",
        "Stand on the ground and pull on one sloper, once from low down and once standing tall.",
        "Zieh vom Boden aus an einem Sloper, einmal aus der Hocke und einmal aufrecht.",
      ),
      t(
        "再爬直壁上带大圆点的容易线。",
        "Then climb easy vertical problems with big slopers.",
        "Klettere dann leichte senkrechte Boulder mit großen Slopern.",
      ),
    ],
    pass: [
      t(
        "你能在一个圆点上稳住，另一只手离开墙。",
        "You stay put on a sloper with your other hand off the wall.",
        "Du hältst dich an einem Sloper, während die andere Hand los ist.",
      ),
    ],
    safety: [
      t(
        "圆点滑脱没有预兆，先在低处练。",
        "You come off a sloper without warning. Practise low down.",
        "Vom Sloper rutschst du ohne Vorwarnung ab. Übe weit unten.",
      ),
    ],
    src: ["amca-2016", "huang-2025", "amca-2012-chalk", "li-2001", "clarke-2024"],
  },
  {
    id: "holds-direction",
    level: "holds",
    title: t("点往哪边拉", "Which way to pull", "Zugrichtung"),
    ask: t(
      "这个点是竖着的、朝下的，怎么抓？",
      "This hold is upright, that one faces down. How do I use them?",
      "Dieser Griff steht senkrecht, jener zeigt nach unten. Wie halte ich die?",
    ),
    lead: t(
      "先摸出哪一面扣得住，再把身体放到能朝反方向拉的位置。",
      "Feel for the side your fingers can hook, then put your body where it can pull the other way.",
      "Such die Seite, an der die Finger halten, und stell deinen Körper so, dass er in die Gegenrichtung zieht.",
    ),
    parts: [
      {
        scene: "direction",
        steps: [
          {
            id: "top",
            name: t("开口朝上：挂在下面", "Facing up: hang below", "Kante oben: darunter hängen"),
            text: t("开口，就是手指能扣进去的那一面。朝上最好抓：手往下拉，人就在点的下面。", "The open side of a hold is where your fingers get behind it. Facing up is the easy one: pull down, with your body right under it.", "Die Griffkante ist die Seite, hinter die die Finger greifen. Zeigt sie nach oben, ist es einfach: nach unten ziehen, der Körper hängt darunter."),
          },
          {
            id: "side",
            name: t("侧拉：人倒向另一边", "Sidepull: lean away", "Seitgriff: weglehnen"),
            text: t(
              "开口朝外侧，拇指在上。身体倒向反方向，脚往点那边蹬。",
              "It opens outward, thumb on top. Lean the other way and push your feet toward the hold.",
              "Griffkante nach außen, Daumen oben. Lehn dich weg und drück die Füße zum Griff hin.",
            ),
          },
          {
            id: "gaston",
            name: t("反撑：拇指朝下往外推", "Gaston: thumb down, push out", "Gaston: Daumen unten, raus"),
            text: t(
              "开口朝身体中线。拇指朝下，抬肘往外推，像推开一扇移门，脚顶住另一边。",
              "It opens toward your middle. Thumb down, elbow up, and push out as if opening a sliding door. Brace the feet the other way.",
              "Griffkante zur Körpermitte. Daumen nach unten, Ellbogen hoch und nach außen drücken, wie bei einer Schiebetür. Die Füße halten dagegen.",
            ),
          },
          {
            id: "under",
            name: t("反提：手心朝上", "Undercling: palm up", "Untergriff: Handfläche hoch"),
            text: t(
              "开口朝下。先把脚走高，手往上提，腿往上蹬，越站越稳。",
              "It opens down. Walk your feet up first, then pull up with the hand and push with the legs. The higher you stand, the better it holds.",
              "Griffkante unten. Erst die Füße hoch, dann mit der Hand hochziehen und mit den Beinen drücken. Je höher du stehst, desto besser hält er.",
            ),
          },
          {
            id: "spin",
            name: t("连着转一圈", "All the way round", "Einmal herum"),
            text: t(
              "同一个点，换个朝向，人就得换个位置。左手先拿住，重心移过去，再松右手。",
              "Same hold, new direction, new place for your body. Left hand on first, weight across, then let go with the right.",
              "Derselbe Griff, andere Richtung, anderer Platz für dich. Erst die linke Hand fest, Gewicht verlagern, dann rechts lösen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "below",
            name: t("站在侧拉点正下方", "Standing under a sidepull", "Direkt unter dem Seitgriff"),
            look: t("手往下拽，可点只能朝旁边吃力，手就横着滑出来。", "You pull down, but the hold only works sideways, so the hand slides off.", "Du ziehst nach unten, der Griff hält aber nur seitlich. Die Hand rutscht ab."),
            fix: t("身体倒向反侧，手臂伸直。", "Lean away from it on a straight arm.", "Lehn dich mit langem Arm weg."),
          },
          {
            id: "low",
            name: t("反提时脚太低", "Undercling with feet too low", "Füße zu tief beim Untergriff"),
            look: t("人挂在点下面，手只能往下拽，提不起劲。", "You hang below the hold and can only pull down on it.", "Du hängst unter dem Griff und kannst nur nach unten ziehen."),
            fix: t("先把脚抬高，再伸手去提。", "Bring the feet up first, then take it.", "Erst die Füße hoch, dann zugreifen."),
          },
          {
            name: t("反撑时手臂伸得老远", "Reaching far out on a gaston", "Gaston mit langem Arm"),
            look: t("肘一伸直就推不动，肩也难受。", "With a long arm you cannot push, and the shoulder complains.", "Mit langem Arm kannst du nicht drücken, und die Schulter leidet."),
            fix: t("身体靠近，在肩宽附近用它。", "Move closer and use it at about shoulder width.", "Geh näher ran und nutz ihn nah an der Schulter."),
          },
        ],
      },
    ],
    points: [
      t("手往开口的反方向用力。侧着用或往上提的点，脚要往反方向蹬住。{practice}", "Work every hold away from its open side. On holds you use sideways or from below, your feet push the opposite way. {practice}", "Zieh oder drück immer entgegen der Richtung, in die die Griffkante zeigt. Bei Griffen, die du seitlich oder von unten nutzt, drücken die Füße dagegen. {practice}"),
      t("看拇指就知道：侧拉拇指朝上，反撑拇指朝下，反提手心朝上。{practice}", "Your thumb tells you: up on a sidepull, down on a gaston, and on an undercling the palm faces up. {practice}", "Der Daumen verrät es: oben beim Seitgriff, unten beim Gaston, beim Untergriff zeigt die Handfläche nach oben. {practice}"),
    ],
    drill: [
      t("找一条带侧拉和反提的容易线，站在地上先指出每个点往哪边拉。", "Find an easy problem with sidepulls and underclings. From the ground, point out which way each hold pulls.", "Such einen leichten Boulder mit Seit- und Untergriffen. Zeig vom Boden aus, wohin du an jedem Griff ziehst."),
      t("再爬 5 条，看自己说对了几个。", "Then climb five, and see how many you got right.", "Dann klettere fünf und schau, wie oft du recht hattest."),
    ],
    pass: [t("随便指一个手点，你能说对往哪边拉、脚往哪边蹬。", "Pick any handhold: you can say which way to pull and where to push with your feet.", "Bei jedem Griff weißt du, wohin du ziehst und wohin die Füße drücken.")],
    safety: [
      t("侧拉全靠脚顶着，脚一滑，人会往旁边甩出去。先在低处练。", "A sidepull depends on your feet: if one slips you swing off sideways. Practise low down.", "Der Seitgriff lebt von den Füßen: Rutscht einer ab, schwingst du seitlich weg. Übe weit unten."),
      t("反撑很吃肩。肩不舒服，就换别的办法。", "Gastons are hard on the shoulder. If yours complains, find another way.", "Gastons belasten die Schulter. Wenn sie sich meldet, such einen anderen Weg."),
    ],
    src: ["naturfreunde-belastung", "outdoor-weite", "de-wiki"],
  },
  {
    id: "holds-route",
    level: "holds",
    title: t("上墙前读线", "Read the problem first", "Die Route vorher lesen"),
    ask: t("站在地上能看出什么？", "What can I tell from the ground?", "Was sehe ich schon vom Boden aus?"),
    lead: t(
      "能看出起步和顶在哪、手按什么顺序、脚放哪、哪里能歇、哪里最难。",
      "Where it starts and ends, the order of the hands, where the feet go, where you can rest and which move is hardest.",
      "Wo Start und Top sind, in welcher Folge die Hände greifen, wohin die Füße kommen, wo du ruhen kannst und welcher Zug der schwerste ist.",
    ),
    parts: [
      {
        scene: "route",
        steps: [
          {
            id: "ends",
            name: t("起步和顶", "Start and top", "Start und Top"),
            text: t(
              "先找到起步点和顶点。",
              "First find the start holds and the top.",
              "Such zuerst die Startgriffe und den Topgriff.",
            ),
          },
          {
            id: "hands",
            name: t("手的顺序", "Hands", "Hände"),
            text: t(
              "手在空中按顺序比划：左、右、左。",
              "Mime the moves in the air in order: left, right, left.",
              "Spiel die Züge in der Luft durch: links, rechts, links.",
            ),
          },
          {
            id: "feet",
            name: t("配上脚", "Feet", "Füße"),
            text: t(
              "再给每一步配上脚点。",
              "Then give every move its footholds.",
              "Ordne dann jedem Zug seine Tritte zu.",
            ),
          },
          {
            id: "marks",
            name: t("歇处和难点", "Rest and crux", "Ruhepunkt und Crux"),
            text: t(
              "圈出能歇的大点和最难的一步。",
              "Mark the big holds where you can rest, and the hardest move.",
              "Merk dir die großen Griffe zum Ausruhen und den schwersten Zug.",
            ),
          },
          {
            id: "climb",
            name: t("照计划爬", "Climb it", "Losklettern"),
            text: t("按想好的办法爬。", "Climb it the way you planned.", "Klettere so, wie du es geplant hast."),
          },
          {
            id: "revise",
            name: t("只改一步", "Change one thing", "Nur eins ändern"),
            text: t(
              "掉下来以后，只改出问题的那一步。",
              "If you fall, change only the move that went wrong.",
              "Fällst du, änderst du nur den Zug, der schiefging.",
            ),
          },
        ],
        mistakes: [
          {
            id: "nofeet",
            name: t("只看手，不看脚", "Only reading the hands", "Nur die Hände lesen"),
            look: t(
              "上了墙以后找脚很费力。",
              "On the wall you then burn strength looking for your feet.",
              "An der Wand kostet die Suche nach Tritten dann viel Kraft.",
            ),
            fix: t("脚单独看一遍。", "Go through the feet once on their own.", "Geh die Füße einmal für sich durch."),
          },
          {
            id: "forget",
            name: t("看了记不住", "Forgetting the plan", "Den Plan vergessen"),
            look: t("一上墙就忘光。", "Once you are on the wall it is all gone.", "Kaum an der Wand, ist alles weg."),
            fix: t(
              "只记难点前后 3 步。{practice}",
              "Remember only the 3 moves around the hardest part. {practice}",
              "Merk dir nur die 3 Züge rund um die schwerste Stelle. {practice}",
            ),
          },
          {
            name: t("一个办法试到底", "Only ever one way", "Immer derselbe Versuch"),
            look: t(
              "每次都在同一个地方掉。",
              "You fall at the same spot every time.",
              "Du fällst jedes Mal an derselben Stelle.",
            ),
            fix: t(
              "掉了两次，就换脚或换手试试。{practice}",
              "After two falls, try different feet or a different hand. {practice}",
              "Nach zwei Stürzen andere Tritte oder die andere Hand probieren. {practice}",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "一项实验让人爬和自己水平相当的有绳线路。一条线上，没先看时停 6.0 次、共 36 秒，先看过是 4.4 次、24 秒。{study}",
        "In one study people climbed roped routes at their own level. On one route, without a preview they stopped 6.0 times, 36 seconds in all; with one, 4.4 times, 24 seconds in all. {study}",
        "In einer Studie kletterten Personen Seilrouten auf ihrem Niveau. Auf einer Route stoppten sie ohne Besichtigung 6,0-mal, zusammen 36 Sekunden, mit Besichtigung 4,4-mal und 24 Sekunden. {study}",
      ),
      t(
        "另一条线：停顿从 7.2 次降到 5.5 次，从 64 秒降到 36 秒。能不能爬完没有变化。{study}",
        "On the other route stops fell from 7.2 to 5.5, and the time spent stopped from 64 to 36 seconds. Whether they finished did not change. {study}",
        "Auf der zweiten sank die Zahl der Stopps von 7,2 auf 5,5, die Zeit von 64 auf 36 Sekunden. Ob sie oben ankamen, änderte sich nicht. {study}",
      ),
      t(
        "先看了 3 分钟，数字来自两条都爬完的 21 人。抱石没有测。{study}",
        "The preview lasted 3 minutes, and the figures come from the 21 people who finished both routes. Bouldering was not tested. {study}",
        "Die Besichtigung dauerte 3 Minuten, die Zahlen stammen von den 21 Personen, die beide Routen geschafft haben. Bouldern wurde nicht untersucht. {study}",
      ),
    ],
    drill: [
      t(
        "每条线上墙前看 1 分钟。下来以后说说，哪一步和想的不一样。{practice}",
        "Read each problem for 1 minute before you start. Afterwards, say which move was not as you expected. {practice}",
        "Lies jeden Boulder vor dem Start 1 Minute. Sag danach, welcher Zug anders war als gedacht. {practice}",
      ),
    ],
    pass: [
      t(
        "容易的线，你能按事先说的顺序爬完。",
        "You finish an easy problem in the order you announced beforehand.",
        "Du kletterst einen leichten Boulder in der Reihenfolge, die du vorher angesagt hast.",
      ),
    ],
    safety: [
      t(
        "看线的时候，站在别人的落区外面。",
        "Stand outside other climbers’ fall zone while you read.",
        "Bleib beim Lesen außerhalb des Fallraums der anderen.",
      ),
    ],
    src: ["sanchez-2012", "seifert-2017", "dav-schein"],
  },
  {
    id: "holds-shake",
    level: "holds",
    title: t("抖手休息", "Shake out", "Ausschütteln"),
    ask: t(
      "爬到一半小臂胀了怎么办？",
      "Halfway up my forearms are pumped. Now what?",
      "Mitten in der Wand sind die Unterarme gepumpt. Was jetzt?",
    ),
    lead: t(
      "找大点和舒服的脚，手臂放直，两手轮流垂下来歇。",
      "Find a big hold and comfortable feet, straighten your arm, and let each hand hang down in turn.",
      "Such dir einen Henkel und bequeme Tritte, streck den Arm und lass abwechselnd eine Hand hängen.",
    ),
    parts: [
      {
        scene: "shake",
        steps: [
          {
            id: "park",
            name: t("停下来", "Stop here", "Anhalten"),
            text: t(
              "停在大点上，两脚站稳。",
              "Stop on a big hold with both feet solid.",
              "Halt an einem großen Griff an, beide Füße fest.",
            ),
          },
          {
            id: "long",
            name: t("手臂伸直", "Straight arm", "Arm lang"),
            text: t(
              "抓点的手臂伸直，身体挂在这只手下面。",
              "Straighten the holding arm and hang your body under that hand.",
              "Streck den Haltearm und häng den Körper unter diese Hand.",
            ),
          },
          {
            id: "drop",
            name: t("垂下另一只手", "Drop a hand", "Hand runter"),
            text: t(
              "另一只手垂到身侧。",
              "Let the other hand hang by your side.",
              "Lass die andere Hand seitlich hängen.",
            ),
          },
          {
            id: "shake",
            name: t("轻轻抖", "Shake", "Schütteln"),
            text: t(
              "轻轻抖一抖，呼吸三次。{practice}",
              "Shake it gently and take three breaths. {practice}",
              "Schüttle sie locker und atme dreimal. {practice}",
            ),
          },
          {
            id: "switch",
            name: t("换手", "Switch", "Wechseln"),
            text: t(
              "换过来，让另一只手歇。",
              "Change over and rest the other hand.",
              "Wechsle und lass die andere Hand ruhen.",
            ),
          },
          {
            id: "plan",
            name: t("看好下一步", "Look ahead", "Weiterschauen"),
            text: t(
              "看好下一步，再走。",
              "Work out the next move, then go.",
              "Schau dir den nächsten Zug an und dann weiter.",
            ),
          },
        ],
        mistakes: [
          {
            id: "bent",
            name: t("弯着胳膊歇", "Resting on a bent arm", "Mit gebeugtem Arm ruhen"),
            look: t(
              "越歇越累。",
              "The longer you rest, the more tired you get.",
              "Je länger du ruhst, desto müder wirst du.",
            ),
            fix: t("先把手臂放长。", "Straighten the arm first.", "Erst den Arm lang machen."),
          },
          {
            id: "poor",
            name: t("在小点差脚上硬歇", "Resting on bad holds", "An schlechten Griffen ruhen"),
            look: t(
              "停在小点和差脚上，停着本身就费劲。",
              "On a small hold with poor feet, just staying there costs strength.",
              "An kleinem Griff und schlechtem Tritt kostet schon das Bleiben Kraft.",
            ),
            fix: t(
              "快走到下一个大点再歇。",
              "Move on quickly to the next big hold and rest there.",
              "Geh zügig zum nächsten Henkel und ruh dort.",
            ),
          },
          {
            name: t("赖着不走", "Staying too long", "Zu lange hängen bleiben"),
            look: t(
              "一直歇着，迟迟不往上走。",
              "You keep resting and never set off.",
              "Du ruhst und ruhst und kommst nicht los.",
            ),
            fix: t(
              "两手各歇一两轮就走。{practice}",
              "Give each hand one or two turns, then move. {practice}",
              "Jede Hand ein, zwei Runden, dann weiter. {practice}",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "一项实验台上的测试里，歇的时候把手垂在身侧抖，比手还搭在点上，之后间歇握力能撑的时间长 22%。{study}",
        "In a lab test, shaking the hand by your side, compared with leaving it on the hold, let people last 22% longer in the intermittent grip test that followed. {study}",
        "In einem Labortest hielt man beim anschließenden Intervall-Grifftest 22 % länger durch, wenn die Hand in der Pause seitlich ausgeschüttelt wurde, statt am Griff zu bleiben. {study}",
      ),
      t(
        "也有分歧：另一项实验里，抖手和静着歇没有差别。",
        "Not everyone finds this: another study saw no difference between shaking out and resting still.",
        "Das sehen nicht alle Studien so: Eine andere fand keinen Unterschied zwischen Ausschütteln und ruhigem Pausieren.",
      ),
    ],
    drill: [
      t(
        "在直壁的大点线上，中途强制停一次，两手各垂一次。做 3 条。{practice}",
        "On a vertical problem with big holds, make yourself stop halfway and drop each hand once. Do 3 problems. {practice}",
        "Halt auf einem senkrechten Boulder mit großen Griffen unterwegs bewusst an und lass jede Hand einmal hängen. Mach das an 3 Bouldern. {practice}",
      ),
    ],
    pass: [
      t(
        "在一组大点上，两手各松开一次，人不掉。",
        "On a set of big holds you can let go with each hand once and stay on.",
        "An großen Griffen kannst du jede Hand einmal lösen, ohne zu fallen.",
      ),
    ],
    safety: [
      t(
        "手快张不开的时候，趁早下攀，别硬撑到高处脱手。",
        "If your hands are about to give out, climb down early instead of peeling off higher up.",
        "Wollen die Hände nicht mehr, kletter früh ab, statt weiter oben abzufallen.",
      ),
    ],
    src: ["balas-2016", "green-2010", "dav-technik"],
  },
];
