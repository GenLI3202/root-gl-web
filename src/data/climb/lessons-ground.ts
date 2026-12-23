import { t } from "./text";
import type { ClimbLesson } from "./types";

export const GROUND_LESSONS: ClimbLesson[] = [
  {
    id: "ground-gear",
    level: "ground",
    title: t("第一次去要带什么", "What to bring the first time", "Was du beim ersten Mal brauchst"),
    ask: t(
      "鞋是不是买得越小越好？",
      "Should climbing shoes be as small as I can bear?",
      "Sollen Kletterschuhe möglichst klein sein?",
    ),
    lead: t(
      "鞋要贴脚，又能穿着爬完一节课，先租后买；衣服能让腿抬起来，戒指和手表摘掉。",
      "Shoes should fit snugly and still be wearable for a whole session, so rent before you buy; wear clothes you can lift your legs in, and take off rings and watch.",
      "Der Schuh soll eng sitzen und trotzdem eine ganze Einheit lang auszuhalten sein, also erst leihen; dazu Kleidung, in der du die Beine heben kannst, und Ringe und Uhr ab.",
    ),
    parts: [
      {
        scene: "gear",
        steps: [
          {
            id: "heel",
            name: t("穿鞋", "Shoes on", "Schuhe an"),
            text: t(
              "坐下穿。脚跟贴进鞋后跟，脚趾顶到鞋头。",
              "Sit down to put them on. Heel right into the back of the shoe, toes up to the front.",
              "Zieh sie im Sitzen an. Die Ferse ganz nach hinten, die Zehen stoßen vorn an.",
            ),
          },
          {
            id: "stand",
            name: t("站起来", "Stand up", "Aufstehen"),
            text: t(
              "两脚平均承重。感觉紧，但站得住。",
              "Stand evenly on both feet. Tight, but you can stand in them.",
              "Belaste beide Füße gleich. Eng, aber du kannst darin stehen.",
            ),
          },
          {
            id: "toe",
            name: t("试踩一下", "Try a step", "Probetritt"),
            text: t(
              "用前脚掌内侧踩一个低点。脚跟在鞋里不打滑才算合适。",
              "Step on a low foothold with the inside of your forefoot. The fit is right if your heel does not slip.",
              "Tritt mit dem Innenrist auf einen tiefen Tritt. Passt der Schuh, rutscht die Ferse nicht.",
            ),
          },
          {
            id: "chalk",
            name: t("上镁粉", "Chalk up", "Chalken"),
            text: t(
              "手伸进粉袋，拿出来把多余的粉拍掉。",
              "Dip your hand in the chalk bag and clap off what you do not need.",
              "Hand in den Chalkbag, dann den Überschuss abklopfen.",
            ),
          },
          {
            id: "strip",
            name: t("摘首饰", "Rings off", "Schmuck ab"),
            text: t(
              "戒指、手表、项链都摘掉，口袋掏空。",
              "Take off rings, watch and necklace, and empty your pockets.",
              "Ringe, Uhr und Kette ab, Taschen leeren.",
            ),
          },
        ],
        mistakes: [
          {
            id: "small",
            name: t("鞋小到脚发麻", "Shoes that numb your feet", "Viel zu kleine Schuhe"),
            look: t(
              "以为越紧踩得越准，结果脚趾挤着，反而不敢踩实。",
              "Tighter seems more precise. Instead your toes are crushed and you do not dare to stand on them.",
              "Enger wirkt präziser. Doch die Zehen werden gequetscht und du traust dich nicht, richtig zu stehen.",
            ),
            fix: t(
              "换大半码到一码的，歇的时候脱掉。{practice}",
              "Go half a size to a size up, and take them off when you rest. {practice}",
              "Nimm eine halbe bis ganze Größe mehr und zieh sie in den Pausen aus. {practice}",
            ),
          },
          {
            id: "socks",
            name: t("穿袜子、普通鞋或光脚", "Socks, trainers or bare feet", "Socken, Sneaker oder barfuß"),
            look: t(
              "脚会打滑，多数岩馆也不让。",
              "Your feet slip, and most gyms do not allow it.",
              "Die Füße rutschen, und die meisten Hallen erlauben es nicht.",
            ),
            fix: t("租一双攀岩鞋。", "Rent climbing shoes.", "Leih dir Kletterschuhe."),
          },
          {
            name: t("粉撒得到处都是", "Chalk everywhere", "Überall Chalk"),
            look: t(
              "点被糊脏，空气也呛人。",
              "The holds get dirty and the air gets dusty.",
              "Die Griffe werden schmierig und die Luft staubig.",
            ),
            fix: t(
              "薄薄一层就够。爬之前用刷子刷一下点。",
              "A thin layer is enough. Brush the holds before you climb.",
              "Eine dünne Schicht reicht. Bürste die Griffe vor dem Klettern.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "紧鞋会把大脚趾挤歪：一批高水平男性攀岩者，赤脚时偏 14°，穿进很紧的鞋后是 21°。{study}",
        "Tight shoes push the big toe sideways: in a group of skilled male climbers it was bent 14° barefoot and 21° in very tight shoes. {study}",
        "Enge Schuhe drücken den großen Zeh zur Seite: Bei starken Kletterern stand er barfuß 14° schief, in sehr engen Schuhen 21°. {study}",
      ),
      t(
        "测的是 30 个人，他们的鞋平均小 2.3 个欧码。{study}",
        "That was 30 men, whose shoes were on average 2.3 European sizes too small. {study}",
        "Gemessen wurden 30 Männer, deren Schuhe im Schnitt 2,3 europäische Größen zu klein waren. {study}",
      ),
    ],
    drill: [
      t(
        "租相邻的 2 个尺码，都在地上踩一踩再挑。{practice}",
        "Rent 2 neighbouring sizes, try a few steps in each at floor level, then choose. {practice}",
        "Leih 2 benachbarte Größen, probier beide auf Bodenhöhe aus und wähl dann. {practice}",
      ),
    ],
    pass: [
      t("你说得出自己的尺码。", "You know your size.", "Du kennst deine Größe."),
      t(
        "穿着站 5 分钟，脚不麻。{practice}",
        "You can stand in them for 5 minutes without your feet going numb. {practice}",
        "Du kannst 5 Minuten darin stehen, ohne dass die Füße taub werden. {practice}",
      ),
    ],
    safety: [
      t(
        "脚发麻、趾甲发黑，说明鞋不对。",
        "Numb feet or black toenails mean the shoe is wrong.",
        "Taube Füße oder schwarze Zehennägel heißen: Der Schuh passt nicht.",
      ),
      t(
        "首饰可能挂在点上，上墙前摘掉。",
        "Jewellery can catch on a hold. Take it off before you climb.",
        "Schmuck kann an einem Griff hängen bleiben. Nimm ihn vorher ab.",
      ),
    ],
    src: ["schoffl-feet-2013", "dav-schein", "abc-script"],
  },
  {
    id: "ground-map",
    level: "ground",
    title: t("看懂这面墙", "Reading the gym", "Die Halle verstehen"),
    ask: t(
      "墙上这么多颜色，哪个是我能爬的？",
      "So many colours on the wall. Which one can I climb?",
      "So viele Farben an der Wand. Welche kann ich klettern?",
    ),
    lead: t(
      "一条线通常是同一种颜色的点，从起步爬到顶点；颜色代表多难，每家馆自己定，看馆里的牌子。",
      "A problem is usually one colour, from its marked start to its top; each gym decides how hard a colour is, so read its sign.",
      "Ein Boulder hat meist eine Farbe, vom Start bis zum Topgriff; wie schwer eine Farbe ist, legt jede Halle selbst fest, also lies ihre Tafel.",
    ),
    parts: [
      {
        scene: "map",
        steps: [
          {
            id: "all",
            name: t("整面墙", "The whole wall", "Die ganze Wand"),
            text: t(
              "第一眼全是颜色。不用都看。",
              "At first it is all colours. You do not need most of them.",
              "Erst nur bunte Griffe. Die meisten brauchst du nicht.",
            ),
          },
          {
            id: "one",
            name: t("只看一种颜色", "One colour only", "Nur eine Farbe"),
            text: t(
              "挑一种颜色，别的当它不存在。能用的点一下子就少了。",
              "Pick one colour and ignore the rest. Suddenly there are only a few holds.",
              "Nimm eine Farbe und ignorier den Rest. Plötzlich sind es nur noch wenige Griffe.",
            ),
          },
          {
            id: "start",
            name: t("起步", "Start", "Start"),
            text: t(
              "两手放到标着起步的点上，脚离地。",
              "Both hands on the marked start holds, feet off the ground.",
              "Beide Hände an die markierten Startgriffe, Füße vom Boden.",
            ),
          },
          {
            id: "top",
            name: t("到顶", "Top", "Top"),
            text: t(
              "两手摸到顶点并停稳，这条线就完成了。",
              "Both hands on the top hold, held still: done.",
              "Beide Hände ruhig am Topgriff: geschafft.",
            ),
          },
          {
            id: "zone",
            name: t("落区", "Fall zone", "Fallraum"),
            text: t(
              "墙下这一片是别人掉下来的地方。路过和看别人爬，都站在外面。",
              "The space under the wall is where climbers land. Walk past and watch from outside it.",
              "Der Platz unter der Wand ist zum Landen da. Geh außen vorbei und schau von außen zu.",
            ),
          },
        ],
        mistakes: [
          {
            id: "mix",
            name: t("手脚用了别的颜色", "Using other colours", "Andere Farben nutzen"),
            look: t(
              "这样就看不出线在哪。也有的馆脚不限颜色。",
              "Then there is no line to follow. Some gyms do allow any colour for the feet.",
              "Dann ist keine Linie mehr zu erkennen. Manche Hallen erlauben für die Füße jede Farbe.",
            ),
            fix: t(
              "上墙前问清本馆的规则。",
              "Ask for the house rule before you start.",
              "Frag vorher nach der Regel der Halle.",
            ),
          },
          {
            id: "sit",
            name: t(
              "坐在垫上聊天、放水瓶",
              "Sitting or bottles on mat",
              "Sitzen oder Zeug auf der Matte",
            ),
            look: t(
              "别人掉下来会砸到。",
              "Someone may fall on you, or onto your bottle.",
              "Jemand kann auf dich oder auf die Flasche fallen.",
            ),
            fix: t(
              "东西和人都下垫。",
              "Take yourself and your things off the mat.",
              "Runter von der Matte, mit allen Sachen.",
            ),
          },
          {
            name: t("旁边线上有人就起步", "Starting next to someone", "Neben jemandem starten"),
            look: t(
              "两条路线可能交叉，两个人撞在一起。",
              "The two problems may cross, and you could collide.",
              "Die beiden Linien können sich kreuzen, und ihr stoßt zusammen.",
            ),
            fix: t("等对方下来。", "Wait until they are down.", "Warte, bis die andere Person unten ist."),
          },
        ],
      },
    ],
    points: [
      t(
        "只看一种颜色，能用的点就从整面墙变成几个。",
        "Follow one colour and a whole wall of holds shrinks to a few.",
        "Folgst du einer Farbe, bleiben von der ganzen Wand nur ein paar Griffe.",
      ),
      t(
        "颜色和难度没有统一换算，换一家馆要重新看牌子。",
        "There is no shared scale for colours: in another gym, read its sign again.",
        "Für die Farben gibt es keine gemeinsame Skala: In einer anderen Halle liest du die Tafel neu.",
      ),
    ],
    drill: [
      t(
        "进馆先走一圈，指出最容易的 3 条线的起步和顶。{practice}",
        "Walk round first and point out the start and top of the 3 easiest problems. {practice}",
        "Geh erst einmal herum und zeig bei den 3 leichtesten Bouldern Start und Top. {practice}",
      ),
    ],
    pass: [
      t(
        "随便指一条线，你能说出起步、顶点，和能不能翻上去。",
        "For any problem you can name the start, the top, and whether you may top out (climb over the top).",
        "Bei jedem Boulder kannst du Start und Top nennen und ob man oben aussteigen darf.",
      ),
    ],
    safety: [
      t(
        "永远不站在正在爬的人下面和身后。",
        "Never stand under or behind someone who is climbing.",
        "Stell dich nie unter oder hinter jemanden, der klettert.",
      ),
      t(
        "只在标明的地方翻上顶。",
        "Climb over the top only where it is marked as allowed.",
        "Steig nur dort oben aus, wo es ausgewiesen ist.",
      ),
    ],
    src: ["dav-schein", "dav-rules", "abc-script", "draper-2015"],
  },
  {
    id: "ground-down",
    level: "ground",
    title: t("下墙和落地", "Getting down and falling", "Abklettern und richtig fallen"),
    ask: t(
      "爬上去了怎么下来？手滑了怎么办？",
      "I am up. How do I get down, and what if my hand slips?",
      "Ich bin oben. Wie komme ich runter, und was, wenn die Hand abrutscht?",
    ),
    lead: t(
      "能爬下来就别跳；非跳或掉下来时，两脚一起着地、屈膝、往后滚，手收在胸前，绝不向后撑。",
      "Climb down rather than jump; if you jump or fall, land on both feet together, bend your knees and roll back with your hands at your chest, never reaching behind you.",
      "Kletter lieber ab, als zu springen; springst oder fällst du, lande auf beiden Füßen, beug die Knie und roll nach hinten, Hände vor der Brust, nie nach hinten abstützen.",
    ),
    parts: [
      {
        scene: "down",
        name: t("下攀", "Climbing down", "Abklettern"),
        steps: [
          {
            id: "look",
            name: t("先看下面", "Look down first", "Erst nach unten schauen"),
            text: t(
              "确认垫子上没人，也没东西。",
              "Check that nobody and nothing is on the mat below.",
              "Schau, ob die Matte unter dir frei ist: keine Leute, keine Sachen.",
            ),
          },
          {
            id: "feet",
            name: t("先动脚", "Feet first", "Erst die Füße"),
            text: t(
              "一次只动一只脚。下攀时什么颜色的点都能踩，下攀用的大把手也能用。",
              "Move one foot at a time. On the way down any colour is fine, and so are the big down-climb jugs.",
              "Immer nur ein Fuß. Beim Abklettern sind alle Farben und die großen Abstiegsgriffe erlaubt.",
            ),
          },
          {
            id: "arms",
            name: t("直着手臂往下换", "Long arms", "Lange Arme"),
            text: t(
              "手臂尽量直，一个点一个点往下换，眼睛看脚。",
              "Keep your arms long as you move your hands down, and watch your feet.",
              "Arme lang lassen, Griff für Griff tiefer, Blick auf die Füße.",
            ),
          },
          {
            id: "low",
            name: t("下到够低", "Low enough", "Tief genug"),
            text: t(
              "继续往下爬，让胯离垫子大约 1 米。{practice}",
              "Climb down until your hips are about 1 m above the mat. {practice}",
              "Kletter ab, bis deine Hüfte etwa 1 m über der Matte ist. {practice}",
            ),
          },
          {
            id: "step",
            name: t("轻轻离墙", "Step off", "Abspringen"),
            text: t(
              "再看一眼身后，轻轻离墙，两脚一起落。",
              "One more look behind you, push off gently, land on both feet at once.",
              "Noch ein Blick nach hinten, leicht abstoßen, auf beiden Füßen zugleich landen.",
            ),
          },
        ],
        mistakes: [
          {
            name: t("从最高处直接跳", "Jumping from the top", "Von ganz oben springen"),
            look: t(
              "落地很快。要是在空中扭了身子，脚踝也跟着拧。",
              "You land fast, and if you twist in the air your ankle twists too.",
              "Du kommst schnell unten an, und drehst du dich im Sprung, dreht der Knöchel mit.",
            ),
            fix: t(
              "先下攀到低处。跳的时候身体正对落地方向。",
              "Climb down low first. Jump facing the way you will land.",
              "Erst weit abklettern. Beim Springen nicht verdrehen, Körper in Landerichtung.",
            ),
          },
        ],
      },
      {
        scene: "fall",
        name: t("落地", "Landing", "Landen"),
        steps: [
          {
            id: "tuck",
            name: t("收下巴", "Chin in", "Kinn zur Brust"),
            text: t(
              "一掉下来就收下巴，眼睛看落点。",
              "As you come off, tuck your chin and look where you will land.",
              "Sobald du fällst: Kinn zur Brust und Blick zur Landestelle.",
            ),
          },
          {
            id: "feet",
            name: t("两脚一起", "Both feet", "Beide Füße"),
            text: t(
              "两脚同时着垫，分开不超过胯宽。",
              "Both feet touch the mat together, no wider than your hips.",
              "Beide Füße setzen zugleich auf, nicht weiter als hüftbreit.",
            ),
          },
          {
            id: "knees",
            name: t("屈膝往下坐", "Bend the knees", "Knie beugen"),
            text: t(
              "像往后坐凳子那样屈膝。",
              "Bend your knees as if sitting back onto a stool.",
              "Beug die Knie, als würdest du dich nach hinten auf einen Hocker setzen.",
            ),
          },
          {
            id: "roll",
            name: t("往后滚", "Roll back", "Abrollen"),
            text: t(
              "屁股先着垫，接着是背，顺势滚过去。",
              "Backside first, then your back, and roll with it.",
              "Erst der Po, dann der Rücken, und mitrollen.",
            ),
          },
          {
            id: "arms",
            name: t("手收在胸前", "Hands in", "Hände zur Brust"),
            text: t(
              "两手握拳收在下巴前。滚完起身，离开落区。",
              "Fists under your chin. After the roll, get up and leave the fall zone.",
              "Fäuste unters Kinn. Nach dem Abrollen aufstehen und den Fallraum verlassen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "back",
            name: t("手往后撑", "Reaching back", "Nach hinten abstützen"),
            look: t(
              "本能想扶地，伤的是手腕和肘。",
              "By reflex you reach for the floor, and your wrist or elbow takes the hit.",
              "Aus Reflex greifst du zum Boden, und Handgelenk oder Ellbogen bekommen alles ab.",
            ),
            fix: t(
              "先在垫上练不用手的后滚。",
              "First practise rolling back on the mat without your hands.",
              "Üb zuerst auf der Matte das Abrollen ohne Hände.",
            ),
          },
          {
            id: "stiff",
            name: t("直腿落，或一只脚先落", "Stiff legs or one foot first", "Steife Beine, nur ein Fuß"),
            look: t(
              "力全压到一个脚踝、一个膝盖上。",
              "All the force goes into one ankle and one knee.",
              "Die ganze Kraft geht in einen Knöchel und ein Knie.",
            ),
            fix: t(
              "在低处练，练到两脚落地只有一声。",
              "Practise low down until your two feet make one single sound.",
              "Üb weit unten, bis beide Füße mit einem einzigen Geräusch aufkommen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "落得越高，着地越快：脚离垫 0.5 米时松手约 3.1 米每秒，1 米约 4.4，2 米约 6.3。{model}",
        "The higher you let go, the faster you land: about 3.1 m/s with your feet 0.5 m up, 4.4 from 1 m, 6.3 from 2 m. {model}",
        "Je höher du loslässt, desto härter kommst du auf: etwa 3,1 m/s bei 0,5 m Fußhöhe, 4,4 aus 1 m, 6,3 aus 2 m. {model}",
      ),
      t(
        "着地时身体下沉得越长，冲击越小。",
        "The further your body sinks as you land, the softer the hit.",
        "Je länger der Weg, auf dem dein Körper beim Landen nachgibt, desto sanfter der Stoß.",
      ),
      t(
        "从 1 米落下：直腿只沉 15 厘米，约 7.7 倍体重；屈膝沉 50 厘米，约 3 倍；再加后滚沉到 1 米，约 2 倍。{model}",
        "From 1 m: with stiff legs you sink 15 cm and take about 7.7 times your weight; with bent knees, 50 cm and about 3 times; with bent knees and a roll, 1 m and about 2 times. {model}",
        "Aus 1 m: mit steifen Beinen 15 cm Weg und etwa das 7,7-Fache deines Gewichts, mit gebeugten Knien 50 cm und das 3-Fache, mit Abrollen 1 m und das 2-Fache. {model}",
      ),
    ],
    drill: [
      t(
        "在垫上从站姿往后倒滚 10 次。{practice}",
        "From standing, roll backwards on the mat 10 times. {practice}",
        "Roll aus dem Stand 10-mal auf der Matte nach hinten ab. {practice}",
      ),
      t(
        "从脚离垫约 30 厘米处跳 5 次，再从膝盖高处跳 5 次。{practice}",
        "Jump 5 times with your feet about 30 cm above the mat, then 5 times from knee height. {practice}",
        "Spring 5-mal aus etwa 30 cm Höhe ab, dann 5-mal aus Kniehöhe. {practice}",
      ),
      t(
        "直壁最容易的线，爬上去再原路下来，做 5 条。{practice}",
        "Climb up and back down 5 of the easiest problems on a vertical wall. {practice}",
        "Klettere 5 der leichtesten Boulder an der senkrechten Wand hinauf und wieder ab. {practice}",
      ),
      t(
        "从低到高，一步一步加。{practice}",
        "Start low and add height a little at a time. {practice}",
        "Fang tief an und geh nur nach und nach höher. {practice}",
      ),
    ],
    pass: [
      t(
        "连续 10 次落地，手都没碰垫子。{practice}",
        "You land 10 times in a row without your hands touching the mat. {practice}",
        "Du landest 10-mal hintereinander, ohne dass die Hände die Matte berühren. {practice}",
      ),
      t(
        "有 3 条线，你能一直下攀到膝盖那么高。{practice}",
        "On 3 problems you can climb down all the way to knee height. {practice}",
        "Bei 3 Bouldern kannst du bis auf Kniehöhe abklettern. {practice}",
      ),
    ],
    safety: [
      t(
        "先学会落地，再往高处爬。这节课不能代替岩馆的入场安全讲解。",
        "Learn to land before you climb high. This lesson does not replace the safety briefing at your gym.",
        "Lern erst landen, dann hoch klettern. Diese Lektion ersetzt nicht die Sicherheitseinweisung deiner Halle.",
      ),
      t(
        "垫子让落地舒服一些、伤得轻一些，但不能消除受伤风险。",
        "A mat makes landing softer and injuries milder, but it cannot remove the risk.",
        "Die Matte macht Landungen weicher und Verletzungen weniger schwer, das Risiko bleibt aber.",
      ),
      t(
        "抱石（不系绳子、摔在垫子上的攀岩）的急性伤里，脚踝最多：一项急诊研究里占 36.7%，一项坠落伤问卷里约 40%。{study} 跳下来和踝伤尤其相关。{study}",
        "In bouldering (no rope, mats below), the ankle is the most common sudden injury: 36.7% in an emergency department study, about 40% in a survey of fall injuries. {study} Jumping down is especially linked to ankle injuries. {study}",
        "Beim Bouldern trifft es am häufigsten den Knöchel: 36,7 % in einer Notaufnahme-Studie, rund 40 % in einer Umfrage zu Sturzverletzungen. {study} Vor allem das Abspringen hängt mit Knöchelverletzungen zusammen. {study}",
      ),
      t(
        "两脚分开多少说法不一，有的说尽量并拢，有的说胯宽到肩宽。共同点是两脚一起、屈膝、后滚。",
        "Advice on foot spacing differs: some say keep them together, others hip to shoulder width. All agree on both feet at once, bent knees and a roll.",
        "Beim Fußabstand gehen die Empfehlungen auseinander: möglichst zusammen oder hüft- bis schulterbreit. Einig sind sich alle: beide Füße zugleich, Knie beugen, abrollen.",
      ),
      t(
        "室内一般不需要别人保护。没学过保护，就不要伸手接人。",
        "Indoors a spotter is usually not needed. If you have not learned to spot, do not try to catch anyone.",
        "In der Halle brauchst du meist keinen Spotter. Wenn du das Spotten nicht gelernt hast, versuch nicht, jemanden aufzufangen.",
      ),
    ],
    src: [
      "dav-rules",
      "dav-schein",
      "oeav-boulder",
      "mt-bouldering",
      "abc-code",
      "abc-script",
      "auer-2021",
      "beurienne-2025",
      "muller-2022",
    ],
  },
  {
    id: "ground-warmup",
    level: "ground",
    title: t("热身", "Warming up", "Aufwärmen"),
    ask: t(
      "第一条线之前要热多久？",
      "How long should I warm up before the first real problem?",
      "Wie lange soll ich mich vor dem ersten Boulder aufwärmen?",
    ),
    lead: t(
      "先热到微微出汗，活动肩和髋，再从最容易的线爬起。热身时可以把一百个动作左右当作参考。{practice}",
      "Warm up until you sweat a little, loosen your shoulders and hips, then start on the easiest problems. Aim for roughly a hundred moves as a guide. {practice}",
      "Wärm dich auf, bis du leicht schwitzt. Mobilisiere Schultern und Hüfte und fang mit den leichtesten Bouldern an. Etwa hundert Züge sind ein Richtwert. {practice}",
    ),
    parts: [
      {
        scene: "warmup",
        steps: [
          {
            id: "heat",
            name: t("出点汗", "Get warm", "Warm werden"),
            text: t(
              "开合跳或小跑，到微微出汗。",
              "Jumping jacks or a light jog until you sweat a little.",
              "Hampelmänner oder lockeres Traben, bis du leicht schwitzt.",
            ),
          },
          {
            id: "joints",
            name: t("活动关节", "Loosen up", "Gelenke lockern"),
            text: t(
              "肩膀绕环，深蹲开胯，活动手腕和手指。",
              "Circle your shoulders, open your hips in a deep squat, move wrists and fingers.",
              "Schultern kreisen, in der tiefen Hocke die Hüfte öffnen, Handgelenke und Finger bewegen.",
            ),
          },
          {
            id: "easy",
            name: t("最容易的线", "Easiest first", "Erst ganz leicht"),
            text: t(
              "在直壁（笔直向上的墙）上挑最容易的线，慢慢爬。",
              "Climb the easiest problems on a vertical wall, slowly.",
              "Klettere langsam die leichtesten Boulder an der senkrechten Wand.",
            ),
          },
          {
            id: "count",
            name: t("数着动作", "Count your moves", "Züge zählen"),
            text: t(
              "爬三四条长的线，或八到十二条短的，凑到一百个动作左右。{practice}",
              "Climb three or four long problems or eight to twelve short ones. Aim for about a hundred moves in total. {practice}",
              "Kletter drei bis vier lange oder acht bis zwölf kurze Boulder. Ziel sind insgesamt etwa hundert Züge. {practice}",
            ),
          },
          {
            id: "ramp",
            name: t("慢慢加难", "Step it up", "Langsam schwerer"),
            text: t(
              "一条比一条难一点，中间下来歇一会。",
              "Each one a little harder, with a rest on the ground in between.",
              "Jeder etwas schwerer als der davor, dazwischen am Boden ausruhen.",
            ),
          },
        ],
        mistakes: [
          {
            id: "cold",
            name: t("一到馆就爬难的", "Straight onto the hard ones", "Gleich aufs Schwere"),
            look: t(
              "人很兴奋，可手指和肩还没准备好。",
              "You are keen, but your fingers and shoulders are not ready.",
              "Du bist heiß aufs Klettern, aber Finger und Schultern sind noch nicht so weit.",
            ),
            fix: t(
              "定个规矩：没数到一百，不上难线。{practice}",
              "Make it a rule: nothing hard before a hundred moves. {practice}",
              "Mach es zur Regel: nichts Schweres vor hundert Zügen. {practice}",
            ),
          },
          {
            id: "stretch",
            name: t("只拉伸，不爬", "Stretching only", "Nur dehnen"),
            look: t(
              "手指没经过一点点加力的过程。",
              "The fingers never get their gradual build-up of load.",
              "Die Finger bekommen keine langsam steigende Last.",
            ),
            fix: t("热身里一定要有爬。", "A warm-up has to include climbing.", "Zum Aufwärmen gehört Klettern."),
          },
          {
            name: t("冷手直接吊指力板", "Fingerboard with cold hands", "Kalt ans Griffbrett"),
            look: t(
              "手指还没热，就一下子受大力。",
              "Cold fingers take a big load all at once.",
              "Kalte Finger bekommen auf einen Schlag viel Last.",
            ),
            fix: t("先爬，再说别的。", "Climb first.", "Erst klettern."),
          },
        ],
      },
    ],
    points: [
      t(
        "爬了大约 80 到 120 个动作后，抓小边时，屈指肌腱和指骨之间的距离从 1.15 毫米增到 1.75 毫米。{study}",
        "After about 80 to 120 moves, the gap between the flexor tendon and the finger bone increased from 1.15 mm to 1.75 mm when gripping a small edge. {study}",
        "Nach etwa 80 bis 120 Zügen stieg der Abstand zwischen Beugesehne und Fingerknochen beim Greifen einer Leiste von 1,15 auf 1,75 mm. {study}",
      ),
      t(
        "别的热身方式没看到这个变化。测的是 4 个人的 16 根手指。{study}",
        "Other ways of warming up did not show this change. It was measured on 16 fingers of 4 people. {study}",
        "Andere Arten des Aufwärmens zeigten diese Veränderung nicht. Gemessen wurde an 16 Fingern von 4 Personen. {study}",
      ),
      t(
        "这说明手指适应了，但还没有直接证明它能防伤。",
        "It shows the fingers adapt. It has not been shown directly that this prevents injury.",
        "Das zeigt, dass sich die Finger anpassen. Dass es vor Verletzungen schützt, ist nicht direkt belegt.",
      ),
    ],
    drill: [
      t(
        "每次去都照这个顺序做，一步不省。",
        "Do it in this order every visit, skipping nothing.",
        "Mach es bei jedem Besuch in dieser Reihenfolge, ohne etwas auszulassen.",
      ),
    ],
    pass: [
      t(
        "上第一条难线前，手指弯伸不僵，身上是热的。",
        "Before your first hard problem your fingers bend freely and your body feels warm.",
        "Vor dem ersten schweren Boulder bewegen sich die Finger frei und dir ist warm.",
      ),
    ],
    safety: [
      t(
        "热身也热不开的疼，不是没热够。别硬爬。",
        "If pain does not go away as you warm up, more warming up will not fix it. Do not climb through it.",
        "Geht ein Schmerz beim Aufwärmen nicht weg, hilft auch längeres Aufwärmen nicht. Klettere nicht trotzdem weiter.",
      ),
      t(
        "指根或手掌疼、啪地响一声、手指第二天肿或僵：马上停。有响声或肿胀，去看医生。",
        "Pain at the base of a finger or in the palm, a pop, or a swollen or stiff finger next day: stop. With a pop or swelling, see a doctor.",
        "Schmerz am Fingeransatz oder in der Hand, ein Knall oder am nächsten Tag ein dicker oder steifer Finger: aufhören. Bei Knall oder Schwellung zum Arzt.",
      ),
    ],
    strength: ["ROCK_PREP", "ROCK_HANDS"],
    src: ["schweizer-2001", "schweizer-2012", "miro-2021", "oeav-boulder"],
  },
];
