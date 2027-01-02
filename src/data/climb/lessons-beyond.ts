import type { ClimbRef } from "./refs";
import { t } from "./text";
import type { ClimbLesson } from "./types";

/** In this order, as the tree has them: ground-spot, top-outdoor, top-project */
export const BEYOND_LESSONS: ClimbLesson[] = [
  {
    id: "ground-spot",
    level: "beyond",
    title: t("抱石保护（spotting）", "Spotting", "Spotten"),
    ask: t("朋友在上面爬，站在下面的人该做什么？", "A friend is climbing. What do I do down here?", "Jemand klettert. Was mache ich hier unten?"),
    lead: t(
      "不是接住人，是把人扶正、带到垫子上，护住头和背。岩馆里多半不用上手，把下面空出来就好。",
      "You do not catch anyone. You turn them upright and steer them onto the pad, to keep head and back safe. In a gym it is mostly enough to keep the landing clear.",
      "Du fängst niemanden auf. Du richtest die Person auf und lenkst sie auf die Matte, damit Kopf und Rücken heil bleiben. In der Halle reicht es meist, den Platz darunter freizuhalten.",
    ),
    parts: [
      {
        scene: "spot",
        steps: [
          {
            id: "agree",
            name: t("先说好", "Agree first", "Erst absprechen"),
            text: t("开爬前两个人说清：要不要保护、多半往哪掉、爬到多高就退开。{advice}", "Before the climb, settle three things: do you want a spot, which way will you fall, and how high is too high. {advice}", "Klärt vor dem Start: Soll ich spotten, wohin fällst du wohl, und ab welcher Höhe trete ich zurück? {advice}"),
          },
          {
            id: "stand",
            name: t("站侧后方", "Behind, to the side", "Schräg dahinter"),
            text: t("别站在正下方。一脚前一脚后，膝盖弯着，先看一眼身后绊不绊脚。{advice}", "Never right underneath. One foot ahead of the other, knees bent, and a look behind you for anything to trip over. {advice}", "Nie direkt darunter. Ein Fuß vor dem anderen, Knie gebeugt, und ein Blick nach hinten auf Stolperstellen. {advice}"),
          },
          {
            id: "hands",
            name: t("手举起来", "Hands up", "Hände hoch"),
            text: t("胳膊弯着，手对着对方的腰背，不碰到人。手指并拢，拇指贴住食指。张开的手指容易撞伤。{advice}", "Arms bent, hands close to the lower back without touching. Fingers together, thumb along the index finger: spread fingers get hurt. {advice}", "Arme gebeugt, Hände nah am unteren Rücken, ohne zu berühren. Finger zusammen, Daumen am Zeigefinger: Gespreizte Finger verletzen sich leicht. {advice}"),
          },
          {
            id: "eyes",
            name: t("盯着胯", "Watch the hips", "Hüfte im Blick"),
            text: t("看胯和后背，不看手脚。对方往旁边爬，就跟着走。{advice}", "Look at the hips and back, not at hands or feet. When the climber moves sideways, move along. {advice}", "Schau auf Hüfte und Rücken, nicht auf Hände oder Füße. Geht es seitwärts, geh mit. {advice}"),
          },
          {
            id: "steer",
            name: t("带到垫子上", "Steer", "Lenken"),
            text: t("人掉下来，手碰到腰背，帮着把人往垫子中间带，让脚先落地，别用手硬接。落地后看着对方站稳。{advice}", "When the climber falls, your hands meet the back and help steer the body to the middle of the pad, feet first. Do not try to hold the weight. Stay with them until they stand. {advice}", "Beim Sturz treffen deine Hände den Rücken und helfen, den Körper zur Mattenmitte zu lenken, Füße zuerst. Versuch nicht, das Gewicht zu halten. Bleib da, bis die Person steht. {advice}"),
          },
          {
            id: "back",
            name: t("高了就退开", "Too high: step back", "Zu hoch: zurücktreten"),
            text: t("过了说好的高度就退开，把垫子空出来。再站在下面，两个人都危险。{advice}", "Above the height you agreed on, step back and leave the pad free. Staying there puts you both at risk. {advice}", "Über der abgesprochenen Höhe trittst du zurück und machst die Matte frei. Sonst seid ihr beide in Gefahr. {advice}"),
          },
        ],
        mistakes: [
          {
            id: "under",
            name: t("站在正下方", "Standing right underneath", "Direkt darunter stehen"),
            look: t("人整个砸下来，两个人都受伤。", "The climber lands on you with full force, and both of you get hurt.", "Die Person landet mit voller Wucht auf dir, und ihr verletzt euch beide."),
            fix: t("退到侧后方，手够得到对方的腰就行。", "Step back and to the side, just near enough to reach the waist.", "Geh schräg nach hinten, gerade so nah, dass du die Taille erreichst."),
          },
          {
            id: "catch",
            name: t("伸直胳膊去接", "Trying to catch", "Auffangen wollen"),
            look: t("张开的手指和伸直的胳膊先撞伤，人也没被扶正。", "Spread fingers and straight arms take the blow, and the climber is not turned upright.", "Gespreizte Finger und gestreckte Arme bekommen den Schlag ab, und niemand wird aufgerichtet."),
            fix: t("胳膊弯着，手指并拢，只改方向，不硬扛。", "Arms bent, fingers together. Change the direction, do not hold the weight.", "Arme gebeugt, Finger zusammen. Nur die Richtung ändern, nicht das Gewicht halten."),
          },
          {
            name: t("眼睛看别处", "Looking away", "Woanders hinschauen"),
            look: t("跟别人聊天、看手机、研究对方的手点，人掉下来时手来不及。", "Chatting, a phone, studying the holds: when the fall comes your hands are late.", "Reden, Handy, die Griffe studieren: Kommt der Sturz, sind die Hände zu spät."),
            fix: t("对方离开地面，到重新站稳，一直看着。", "Watch from the moment they leave the ground until they stand again.", "Schau hin, vom Abheben bis zum sicheren Stand."),
          },
        ],
      },
    ],
    points: [
      t("人掉下来的力气，手接不住，垫子才接得住。手只管方向：脚在下，头在上，落在垫子中间。{advice}", "Hands cannot hold a falling person; the pad can. Hands only choose the direction: feet down, head up, the middle of the pad. {advice}", "Hände können einen fallenden Menschen nicht halten, die Matte schon. Die Hände geben nur die Richtung: Füße unten, Kopf oben, Mitte der Matte. {advice}"),
      t("墙越往外倒，手放得越高：直墙对着腰，仰角对着肩胛骨。{advice}", "The steeper the wall, the higher your hands: at the waist on a vertical wall, at the shoulder blades under an overhang. {advice}", "Je steiler die Wand, desto höher die Hände: an der Senkrechten auf Taillenhöhe, im Überhang an den Schulterblättern. {advice}"),
      t("岩馆里垫子铺满了。德国、奥地利山岳会和美国岩馆协会都说，一般不用保护，该做的是别让人和东西留在下面。{advice}", "Gyms have mats from wall to wall. The German and Austrian alpine clubs and the US gym association say spotting is usually not needed there; keeping people and things out of the landing is. {advice}", "In Hallen liegt überall Matte. DAV, ÖAV und der US-Hallenverband sagen: Spotten ist dort meist nicht nötig, den Sturzraum freizuhalten schon. {advice}"),
      t("两项跟踪研究都没测出保护能减少受伤，后一项只看了岩馆。{study}", "Two follow-up studies found no fewer injuries with spotting; the later one looked at gyms only. {study}", "Zwei Verlaufsstudien fanden mit Spotten nicht weniger Verletzungen, die spätere nur in Hallen. {study}"),
    ],
    drill: [
      t("伸出两只手看一眼：指缝合上了没有，拇指贴住了没有，胳膊是不是弯的。", "Hold out both hands and look: fingers closed, thumbs tucked along, arms bent?", "Streck beide Hände aus und schau: Finger geschlossen, Daumen angelegt, Arme gebeugt?"),
      t("请会的人先示范，再在旁边带着练：对方从很矮的地方轻轻往后跳，手只在腰背上带一把，10 次。两个人体重差不多，每次先说好再跳。", "Have someone experienced show you first, then practise under their eyes: your partner hops back gently from very low down, and your hands only guide the back, 10 times. Be of similar weight, and agree before each hop.", "Lass es dir erst von jemandem mit Erfahrung zeigen und üb dann unter Aufsicht: Dein Gegenüber springt von ganz unten sanft nach hinten, deine Hände lenken nur am Rücken, 10-mal. Ähnliches Gewicht, und vor jedem Sprung absprechen."),
    ],
    pass: [
      t("开爬前能说出：往哪掉、多高退开。", "Before the climb you can both say which way it falls and at what height you step back.", "Vor dem Start könnt ihr beide sagen, wohin es geht und ab wann du zurücktrittst."),
    ],
    safety: [
      t("这些时候别站在下面：场馆不让、没说好、对方比自己重很多、已经爬高了、自己身后不平。{advice}", "Do not stand below when the gym forbids it, nothing was agreed, the climber is much heavier than you, already high up, or the ground behind you is uneven. {advice}", "Stell dich nicht darunter, wenn die Halle es verbietet, nichts abgesprochen ist, die Person viel schwerer oder schon hoch oben ist oder der Boden hinter dir uneben. {advice}"),
      t("保护的人自己也会伤：一项调查里，野外抱石的人有 10% 在保护别人时受过伤。{study}", "Spotters get hurt too: in one survey 10% of outdoor boulderers had been injured while spotting. {study}", "Auch Spottende verletzen sich: In einer Befragung gaben 10 % der Outdoor-Boulderer an, sich dabei schon verletzt zu haben. {study}"),
      t("这一招最好当面跟会的人学。两个新手，别在高的、落点不平的线上互相保护。{advice}", "Learn this in person from someone who can. Two beginners should not spot each other on high problems or bad landings. {advice}", "Lern das vor Ort von jemandem, der es kann. Zwei Neulinge sollten einander nicht an hohen Bouldern oder über schlechten Landungen spotten. {advice}"),
    ],
    src: ["truebenbacher-outdoor", "mt-bouldering", "dav-schein", "oeav-boulder", "sac-boulder", "bmc-new-climbers", "petzl-boulder", "jackson-spotting", "kern-spotten", "cwa-spotting", "winter-praevention", "josephsen-2007", "auer-2021"],
  },
  {
    id: "top-outdoor",
    level: "beyond",
    title: t("野外抱石", "Bouldering outdoors", "Bouldern am Fels"),
    ask: t("第一次去爬真石头，要先弄清什么？", "My first time on real rock: what do I need to know before I go?", "Das erste Mal am Fels: Was muss ich vorher wissen?"),
    lead: t(
      "第一次跟有经验的人去。先看怎么下来，再看石头和垫子。这一课只教看风险，不等于学会了。",
      "Go with someone experienced the first time. Look at the way down first, then at the rock and the pads. This lesson only shows you what to look for; it does not make you ready.",
      "Geh beim ersten Mal mit jemandem, der Erfahrung hat. Schau erst, wie du herunterkommst, dann auf Fels und Matten. Diese Lektion zeigt nur, worauf du achten musst; sie ersetzt keinen Kurs.",
    ),
    parts: [
      {
        scene: "outdoor",
        steps: [
          {
            id: "who",
            name: t("跟谁去", "Who with", "Mit wem"),
            text: t("至少两个人，第一次要有会的人带。告诉一个不去的人：去哪、几点回。{advice}", "At least two of you, and the first time with someone who has bouldered outdoors a lot. Tell somebody who stays behind where you are going and when you will be back. {advice}", "Mindestens zu zweit, beim ersten Mal mit jemandem, der sich auskennt. Sag Bescheid, wohin du gehst und wann du zurück bist. {advice}"),
          },
          {
            id: "down",
            name: t("先看怎么下来", "The way down", "Der Weg hinunter"),
            text: t("绕到石头背后，自己把下来的路走一遍，再开爬。{advice}", "Walk round the back and try the way down yourself before you climb up. {advice}", "Geh hinten herum und probier den Abstieg aus, bevor du hochkletterst. {advice}"),
          },
          {
            id: "rock",
            name: t("看石头", "Check the rock", "Den Fels prüfen"),
            text: t("大点先敲一敲：有空响、有裂缝的不抓。砂岩湿了不爬。{advice}", "Knock on the big holds: leave those that sound hollow or show cracks. Never climb wet sandstone. {advice}", "Klopf die großen Griffe ab: Was hohl klingt oder Risse hat, lässt du in Ruhe. Nassen Sandstein nie klettern. {advice}"),
          },
          {
            id: "pads",
            name: t("摆垫子", "Place the pads", "Matten legen"),
            text: t("站在地上，先指出从难的那一步掉下来会落在哪，垫子就铺在哪。盖住石头和树根，拼紧不留缝。{advice}", "From the ground, point to where you would land from the hard move: the pads go there. Cover stones and roots and leave no gaps. {advice}", "Zeig vom Boden aus, wo du von der schweren Stelle landen würdest: Dort liegen die Matten. Steine und Wurzeln abdecken, keine Lücken. {advice}"),
          },
          {
            id: "low",
            name: t("从矮的爬起", "Start low", "Niedrig anfangen"),
            text: t("先爬矮的、落地平的。能走下来就不跳。{advice}", "Begin with low ones over flat ground. If you can walk down, do not jump. {advice}", "Fang mit niedrigen Blöcken über flachem Boden an. Wer hinuntergehen kann, springt nicht. {advice}"),
          },
          {
            id: "leave",
            name: t("走之前", "Before you go", "Bevor du gehst"),
            text: t("刷掉镁粉印，垃圾全带走，走原来的小路。{advice}", "Brush off your chalk, take all your rubbish and use the path you came on. {advice}", "Chalk abbürsten, allen Müll mitnehmen, auf dem Pfad zurückgehen. {advice}"),
          },
        ],
        mistakes: [
          {
            id: "gap",
            name: t("垫子中间留缝", "A gap between the pads", "Lücke zwischen den Matten"),
            look: t("脚正好踩进缝里，脚踝就崴了。", "A foot lands right in the gap, and the ankle turns.", "Ein Fuß landet genau in der Lücke, und der Knöchel knickt um."),
            fix: t("垫子靠紧，缝上再盖一块薄的。每掉一次，重新摆一次。", "Push the pads together and lay a thin one over the seam. Set them again after every fall.", "Matten zusammenschieben und eine dünne über die Naht legen. Nach jedem Sturz neu ausrichten."),
          },
          {
            id: "stuck",
            name: t("上去了才找路下来", "Up first, then looking for a way down", "Erst hoch, dann den Abstieg suchen"),
            look: t("站在顶上，四面都下不来。", "You stand on top and there is no way down on any side.", "Du stehst oben, und auf keiner Seite geht es hinunter."),
            fix: t("开爬前先走到背后看一遍。没有路，就换一块石头。", "Look at the back before you climb. No way down: choose another boulder.", "Schau vorher hinten nach. Kein Abstieg: Nimm einen anderen Block."),
          },
          {
            name: t("雨后爬砂岩", "Sandstone after rain", "Sandstein nach Regen"),
            look: t("湿砂岩变软，点会断，人掉下来，石头也永远坏了。", "Wet sandstone is weaker: holds snap, you fall, and the rock is damaged for good.", "Nasser Sandstein ist schwächer: Griffe brechen, du stürzt, und der Fels ist für immer beschädigt."),
            fix: t("等它里外都干透，问当地人要等几天。", "Wait until it is dry all the way through, and ask locals how long that takes.", "Warte, bis er ganz durchgetrocknet ist, und frag vor Ort, wie lange das dauert."),
          },
        ],
      },
    ],
    points: [
      t("岩馆里，垫子铺满，松的点有人拧紧，顶上做好了下来的路。到了野外，这三件事都归自己。", "In a gym the mats reach everywhere, somebody tightens loose holds and the way down is built in. Outdoors all three are up to you.", "In der Halle liegt überall Matte, lose Griffe werden festgezogen, und der Abstieg ist eingebaut. Draußen sind alle drei deine Sache."),
      t("萨克森的砂岩湿了，强度会少三到七成；表面干了，里面可能还湿着。花岗岩湿了不会变软，但是滑。{advice}", "Saxon sandstone loses 30 to 70% of its strength when wet, and it can be dry outside and wet inside. Wet granite does not get weaker, but it is slippery. {advice}", "Sächsischer Sandstein verliert nass 30 bis 70 % seiner Festigkeit und kann außen trocken, innen noch feucht sein. Nasser Granit wird nicht schwächer, aber rutschig. {advice}"),
      t("去之前先查：这块石头让不让爬，有没有鸟在筑巢，车停哪里。坏了规矩，可能谁都不能再来爬。{advice}", "Find out before you go whether climbing is allowed, whether birds are nesting and where to park. Break the rules and the place may be closed for everyone. {advice}", "Klär vorher, ob Klettern erlaubt ist, ob Vögel brüten und wo du parken darfst. Wer Regeln bricht, riskiert eine Sperrung für alle. {advice}"),
      t("不凿点，不粘点，不用钢丝刷，只用软毛刷。不拔草，不刮青苔。说话小声。{advice}", "No chipping, no glue, no wire brushes, only soft bristles. Leave plants and moss alone. Keep your voice down. {advice}", "Nichts schlagen, nichts kleben, keine Drahtbürsten, nur weiche Borsten. Pflanzen und Moos stehen lassen. Leise sein. {advice}"),
    ],
    drill: [
      t("在岩馆先练三样：下攀到底、翻上墙顶、跟人互相挪垫子。{practice}", "Practise three things in the gym first: climbing all the way down, topping out, and moving pads for each other. {practice}", "Üb in der Halle erst drei Dinge: ganz abklettern, oben aussteigen und einander Matten schieben. {practice}"),
      t("站在垫子上抬头，指出从难的那一步掉下来会落在哪，再低头看那里有没有垫、有没有缝。", "Stand on the pads, look up and point to where you would land from the hard move. Then look down: is there a pad, is there a gap?", "Stell dich auf die Matten, schau hoch und zeig, wo du von der schweren Stelle landen würdest. Dann schau hinunter: Liegt dort eine Matte, ist da eine Lücke?"),
    ],
    pass: [
      t("开爬前说得出三件事：怎么下来、往哪掉、谁在看着。", "Before you start you can name three things: the way down, where you will fall, and who is watching.", "Vor dem Start kannst du drei Dinge nennen: den Abstieg, die Landung und wer aufpasst."),
    ],
    safety: [
      t("第一次跟有经验的人去，或者报一个课。看完这一页，不等于会了。{advice}", "Go with someone experienced the first time, or take a course. Reading this page does not make you ready. {advice}", "Geh beim ersten Mal mit jemandem mit Erfahrung oder mach einen Kurs. Diese Seite gelesen zu haben reicht nicht. {advice}"),
      t("先看落地的地方有没有大石头、有没有坡。垫子盖不住，就换一块石头。{advice}", "Look for big stones and slopes in the landing. If your pads cannot cover them, choose another boulder. {advice}", "Achte auf große Steine und Gefälle in der Landung. Decken die Matten das nicht ab, nimm einen anderen Block. {advice}"),
      t("带上急救包、手机、头灯和水。出发前看好那里有没有信号，欧洲求救打 112。天快黑了就收。{advice}", "Take a first-aid kit, a phone, a headlamp and water. Check beforehand whether there is a signal; in Europe the number for help is 112. Pack up before dark. {advice}", "Nimm Erste-Hilfe-Set, Handy, Stirnlampe und Wasser mit. Prüf vorher, ob es dort Empfang gibt; in Europa gilt der Notruf 112. Hör vor der Dämmerung auf. {advice}"),
    ],
    src: ["truebenbacher-outdoor", "dav-outdoor", "sac-boulder", "bmc-outdoors", "bmc-wet", "bmc-mistakes", "flanagan-outdoor", "berry-outdoor", "climbing-safely", "sbb-sandstein", "access-sandstone", "access-pact", "lnt-principles", "cma-2026"],
  },
  {
    id: "top-project",
    level: "beyond",
    title: t("磕线（projecting）", "Projecting", "Projektieren"),
    ask: t("一条线就差一步，爬了一下午还是上不去，怎么办？", "One move short, and a whole afternoon gone. What now?", "Ein Zug fehlt, und der Nachmittag ist weg. Was nun?"),
    lead: t(
      "把线切成几段，先练难的那两步；动了几次手就歇几分钟，再从上往下接起来。",
      "Cut the problem into parts and work the two hard moves first; rest about a minute for every hand move, then link it from the top down.",
      "Zerleg den Boulder und üb zuerst die zwei schweren Züge; ruh etwa eine Minute pro Handzug aus und verbinde ihn dann von oben nach unten.",
    ),
    parts: [
      {
        scene: "project",
        steps: [
          {
            id: "split",
            name: t("切成几段", "Cut it up", "Zerlegen"),
            text: t("一步一步试，分清哪些会了，哪两步不会。{practice}", "Try it move by move and sort out what you can do and which two moves you cannot. {practice}", "Probier Zug für Zug und trenn, was du kannst, von den zwei Zügen, die fehlen. {practice}"),
          },
          {
            id: "crux",
            name: t("先练最难的", "The hard part first", "Erst das Schwere"),
            text: t("有劲的时候，直接从难的那里起手，不从地上爬。{practice}", "While you are fresh, start right at the hard moves, not from the ground. {practice}", "Solange du frisch bist, steig direkt bei den schweren Zügen ein, nicht am Boden. {practice}"),
          },
          {
            id: "link",
            name: t("起点一次次降低", "Start lower each time", "Jedes Mal tiefer starten"),
            text: t("先从中间爬到顶，再把起手的地方一步步往下挪，直到从地上开始。{practice}", "First climb from the middle to the top, then move your starting point down step by step until you start from the ground. {practice}", "Klettere erst von der Mitte bis oben, dann verleg den Start Stück für Stück nach unten, bis du am Boden beginnst. {practice}"),
          },
          {
            id: "rest",
            name: t("歇够", "Rest enough", "Lange genug ruhen"),
            text: t("数一数刚才走了几手，就歇几分钟，最少一分钟。坐下，脱鞋。{practice}", "Count the hand moves you just made and rest that many minutes, at least one. Sit down, shoes off. {practice}", "Zähl die Handzüge von eben und ruh so viele Minuten, mindestens eine. Hinsetzen, Schuhe aus. {practice}"),
          },
          {
            id: "change",
            name: t("一次只改一处", "Change one thing", "Nur eins ändern"),
            text: t("脚换个位置，或者手换个抓法，别一起改，不然不知道是哪个管用。{practice}", "Move a foot or change a grip, not both, or you will not know which one helped. {practice}", "Setz einen Fuß anders oder greif anders, nicht beides, sonst weißt du nicht, was geholfen hat. {practice}"),
          },
          {
            id: "stop",
            name: t("变形了就收", "Stop when it gets ragged", "Aufhören, wenn es unsauber wird"),
            text: t("动作走样了，或者一次比一次掉得早，今天就到这。{practice}", "When your movement gets sloppy, or you fall earlier each time, that is it for today. {practice}", "Werden die Züge unsauber oder fällst du jedes Mal früher, ist heute Schluss. {practice}"),
          },
        ],
        mistakes: [
          {
            id: "start",
            name: t("每次都从地上冲", "Always from the ground", "Immer vom Boden"),
            look: t("力气花在会的那几步，到了难的地方已经没劲了。", "You spend your strength on the moves you can do, and nothing is left at the hard ones.", "Du verbrauchst die Kraft an den Zügen, die du kannst, und an den schweren ist sie weg."),
            fix: t("从难点前一步起手。", "Start one move before the hard part.", "Steig einen Zug vor der schweren Stelle ein."),
          },
          {
            id: "again",
            name: t("掉下来马上再上", "Straight back on", "Sofort wieder rein"),
            look: t("掉的地方一次比一次低，动作也走样了。", "You fall lower each time, and your movement gets sloppy.", "Du fällst jedes Mal weiter unten, und die Züge werden unsauber."),
            fix: t("数数刚才走了几手，歇够那么多分钟再上。", "Count your hand moves, rest that many minutes, then go again.", "Zähl die Handzüge, ruh so viele Minuten, dann wieder."),
          },
          {
            name: t("只练难的那两步", "Only the two hard moves", "Nur die zwei schweren Züge"),
            look: t("好不容易过了难点，在没爬过的上半段掉了。", "You get through the hard part at last and fall on the top half you never tried.", "Endlich bist du durch und fällst im oberen Teil, den du nie probiert hast."),
            fix: t("上半段也单独爬熟。", "Learn the top half on its own as well.", "Üb auch den oberen Teil für sich."),
          },
        ],
      },
    ],
    points: [
      t("先把上半段爬熟，起点再一次次降低。爬到没劲的时候，剩下的正好是最熟的。{practice}", "Learn the top half first, then start lower each time. When you get tired, what is left is what you know best. {practice}", "Lern erst den oberen Teil, dann starte jedes Mal tiefer. Wenn du müde wirst, kommt das, was du am besten kannst. {practice}"),
      t("歇多久，教练说法不一样：有人说走一手歇一分钟，有人说全力爬一次歇五分钟以上。没找到专门比较的实验。{practice}", "Coaches disagree on rest: some say a minute for each hand move, others five minutes or more after an all-out try. We found no experiment that compares them. {practice}", "Bei Pausen sind sich Trainer uneinig: mal eine Minute pro Handzug, mal fünf Minuten und mehr nach einem vollen Versuch. Einen Vergleichsversuch haben wir nicht gefunden. {practice}"),
      t("同一条线，一次别磕超过三十分钟，刚学的十五到二十分钟。{practice}", "No more than 30 minutes on one problem in a session, 15 to 20 if you are new. {practice}", "Nicht länger als 30 Minuten am selben Boulder, als Neuling 15 bis 20. {practice}"),
      t("刚学的头几个月，多爬不同的线，比死磕一条进步快。{practice}", "In your first months, many different problems teach you more than one you cannot do. {practice}", "In den ersten Monaten bringen viele verschiedene Boulder mehr als einer, der nicht geht. {practice}"),
    ],
    drill: [
      t("挑一条就差一两步的线。写下卡住的动作，单独练 5 次，每次之间歇够。{practice}", "Take a problem you miss by a move or two. Write down what stops you and try it alone, 5 times, with full rests. {practice}", "Nimm einen Boulder, an dem ein, zwei Züge fehlen. Schreib auf, woran es hängt, und üb das einzeln, 5-mal, mit voller Pause. {practice}"),
      t("每次上墙前说出这次只改哪一处。拍下来，掉了先说自己手脚在哪，再看录像。{practice}", "Before each try, say the one thing you will change. Film it; after a fall say where your hands and feet were, then watch. {practice}", "Sag vor jedem Versuch, was du diesmal änderst. Film mit; sag nach dem Sturz erst, wo Hände und Füße waren, dann schau. {practice}"),
    ],
    pass: [
      t("说得出难在哪两步，也说得出下次只改哪一处。", "You can name the two hard moves, and the one thing you will change next time.", "Du kannst die zwei schweren Züge nennen und das eine, was du nächstes Mal änderst."),
    ],
    safety: [
      t("磕线时手指反复受同一种力，两次之间隔一天。手指、肘、肩一疼就停，还疼就别接着磕。", "Projecting loads your fingers the same way again and again, so leave a day between sessions. Stop when a finger, elbow or shoulder hurts, and do not go on while it still does.", "Beim Projektieren werden die Finger immer gleich belastet, also lass einen Tag dazwischen. Hör auf, wenn Finger, Ellbogen oder Schulter schmerzen, und mach nicht weiter, solange es noch wehtut."),
      t("累了，落地也会走样。最后几次从低的地方起手，动作一走样就收。", "When you are tired you land badly too. Start low for the last few tries, and stop once your movement goes.", "Müde landest du auch schlechter. Steig bei den letzten Versuchen tiefer ein und hör auf, sobald die Züge unsauber werden."),
    ],
    strength: ["ROCK_FINGER", "ROCK_PULL"],
    src: ["gresham-boards", "gresham-injury", "horst-rest", "horst-projects", "pincus-limit", "grundkurs-projekt", "lattice-project", "flanagan-outdoor"],
  },
];

/** What these lessons cite and no lesson before them does */
export const BEYOND_REFS: Record<string, ClimbRef> = {
  "truebenbacher-outdoor": {
    text: "Trübenbacher B, DAV-Sicherheitsforschung. Sicher draußen Bouldern. DAV Panorama. 2024;3.",
    url: "https://www.alpenverein.de/artikel/sicher-bouldern-outdoor_da00f78f-e1db-45d0-84e7-3a20ed556797",
  },
  "dav-outdoor": {
    text: "Deutscher Alpenverein. Bouldern outdoor: 7 DAV-Empfehlungen. 2021.",
    url: "https://www.alpenverein.de/artikel/bouldern-outdoor-7-dav-empfehlungen_1ada15db-dce1-4925-9e29-c726a051ec8a",
  },
  "sac-boulder": {
    text: "Schweizer Alpen-Club SAC. Sicher unterwegs beim Bouldern.",
    url: "https://www.sac-cas.ch/de/ausbildung-und-sicherheit/sicher-unterwegs/sicher-unterwegs-beim-bouldern/",
  },
  "bmc-new-climbers": {
    text: "British Mountaineering Council. New Rock Climbers: your first steps to climbing outside. 2015.",
    url: "https://services.thebmc.co.uk/media/files/Skills/Leaflets/New%20Rock%20Climbers.pdf",
  },
  "petzl-boulder": {
    text: "Petzl. Access Book 6: Indoor and outdoor bouldering. 2024.",
    url: "https://www.mountain-training.org/media/de4l1n51/accessbook-6-bouldering-2024_en.pdf",
  },
  "jackson-spotting": {
    text: "Jackson J. Bouldering Skills: The Art of Spotting. Climbing. 2019.",
    url: "https://www.climbing.com/skills/bouldering-skills-the-art-of-spotting/",
  },
  "kern-spotten": {
    text: "Kern S, Burmester S. Richtig spotten beim Bouldern und Klettern. outdoor-magazin / klettern. 2019.",
    url: "https://www.outdoor-magazin.com/klettern/fluglotsen-sinn-und-unsinn-des-spottens/",
  },
  "cwa-spotting": {
    text: "Climbing Wall Association. Perspectives on Spotting. 2019.",
    url: "https://www.cwapro.org/blog/perspectives-on-spotting",
  },
  "josephsen-2007": {
    text: "Josephsen G, Shinneman S, Tamayo-Sarver J, et al. Injuries in bouldering: a prospective study. Wilderness Environ Med. 2007;18(4):271-280.",
    url: "https://doi.org/10.1580/06-WEME-OR-071R1.1",
  },
  "bmc-outdoors": {
    text: "British Mountaineering Council. Bouldering outdoors for the first time. 2024.",
    url: "https://www.thebmc.co.uk/en/bouldering-outdoors-for-the-first-time",
  },
  "bmc-wet": {
    text: "British Mountaineering Council. Rock climbing: what to do when it's wet.",
    url: "https://www.thebmc.co.uk/en/rock-climbing-what-to-do-when-its-wet",
  },
  "bmc-mistakes": {
    text: "Stirling S. 12 bouldering mistakes you won't want to make. British Mountaineering Council. 2019.",
    url: "https://services.thebmc.co.uk/12-bouldering-mistakes-you-wont-want-to-make",
  },
  "flanagan-outdoor": {
    text: "Flanagan D. Ten Tips For Bouldering Outdoors. UKClimbing. 2014.",
    url: "https://www.ukclimbing.com/articles/skills/ten_tips_for_bouldering_outdoors-5982",
  },
  "berry-outdoor": {
    text: "Berry N. Top 10 Tips for Making the Move from Indoor to Outdoor Bouldering. UKClimbing. 2024.",
    url: "https://www.ukclimbing.com/articles/skills/top_10_tips_for_making_the_move_from_indoor_to_outdoor_bouldering-15170",
  },
  "climbing-safely": {
    text: "Climbing editors. Everything You Need to Know to Boulder Safely. Climbing. 2022.",
    url: "https://www.climbing.com/skills/boulder-safely/",
  },
  "sbb-sandstein": {
    text: "Sächsischer Bergsteigerbund. Reibungsfrei Klettern. 2026.",
    url: "https://bergsteigerbund.de/wp-content/uploads/2026/09/260901_Reibungsfrei_klettern_web.pdf",
  },
  "access-sandstone": {
    text: "Access Fund. How to Assess Sandstone After Rain or Snow. 2021.",
    url: "https://www.accessfund.org/latest-news/open-gate-blog/how-to-assess-sandstone-after-rain-or-snow",
  },
  "access-pact": {
    text: "Access Fund. The Climber's Pact.",
    url: "https://www.accessfund.org/get-involved/the-climbers-pact",
  },
  "lnt-principles": {
    text: "Leave No Trace Center for Outdoor Ethics. The 7 Principles of Leave No Trace. 2025.",
    url: "https://lnt.org/why/7-principles/",
  },
  "cma-2026": {
    text: "国家体育总局登山运动管理中心, 中国登山协会. 关于加强自然岩壁攀岩活动安全工作的提示. 2026.",
    url: "https://www.sport.gov.cn/dszx/n5414/c30067085/content.html",
  },
  "gresham-boards": {
    text: "Gresham N. Using Boards For Training: Tactics and Planning. UKClimbing. 2021.",
    url: "https://www.ukclimbing.com/articles/skills/series/using_boards_for_training/tactics_and_planning-13469",
  },
  "gresham-injury": {
    text: "Gresham N. Stop Hurting Yourself: 15 Tips for Injury-Free Bouldering. Climbing. 2023.",
    url: "https://www.climbing.com/skills/bouldering-injury-prevention/",
  },
  "horst-rest": {
    text: "Hörst E. Training Café 38: Optimal Rest Interval between Climbing Attempts. Training for Climbing. 2021.",
    url: "https://trainingforclimbing.com/training-cafe-38-optimal-rest-interval-between-climbs/",
  },
  "horst-projects": {
    text: "Hörst C. A Pro's Advice for Short-Term and Long-Haul Projecting. Climbing. 2024.",
    url: "https://www.climbing.com/skills/training/pros-advice-projecting-climbs/",
  },
  "pincus-limit": {
    text: "Pincus M. 4 Keys to Limit Bouldering. TrainingBeta. 2018.",
    url: "https://www.trainingbeta.com/4-keys-to-limit-bouldering/",
  },
  "grundkurs-projekt": {
    text: "Grundkurs Bouldern. Erfolgreich projektieren: Strategien zum Knacken harter Boulder-Nüsse. 2018.",
    url: "https://grundkurs-bouldern.de/2018/03/erfolgreich-projektieren-strategien-zum-knacken-harter-boulder-nuesse/",
  },
  "lattice-project": {
    text: "Lattice Training (Ridal B). Projecting Tactics: How to Actually Climb at Your Limit. 2026.",
    url: "https://www.youtube.com/watch?v=fHSnUOD-H5U",
  },
};
