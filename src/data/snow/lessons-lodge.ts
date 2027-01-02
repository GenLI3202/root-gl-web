import type { SnowLesson } from "./types";
import { t } from "./text";

/** Before the first slope: gear, protection, the rules of the piste, when something goes wrong */
export const LODGE_LESSONS: SnowLesson[] = [
  {
    id: "gear",
    level: "lodge",
    title: t("装备怎么选", "Choosing your gear", "Die richtige Ausrüstung"),
    lead: t(
      "鞋最要紧，板可以将就。去租之前先弄清自己哪只脚在前。",
      "Boots matter most; the board can be a compromise. Find out which foot goes in front before you rent.",
      "Am wichtigsten sind die Schuhe, beim Brett geht ein Kompromiss. Finde vor dem Leihen heraus, welcher Fuß vorn steht.",
    ),
    parts: [
      {
        scene: "kit",
        steps: [
          {
            id: "boots",
            name: t("雪鞋", "Boots", "Schuhe"),
            text: t(
              "站直时脚趾刚好碰到鞋头，膝盖一弯脚趾就退开一点；脚跟几乎不抬。只穿一双滑雪袜。系紧以后走几分钟、蹲几下，疼就换。",
              "Standing tall, your toes just brush the front; bend your knees and they draw back. Your heel barely lifts. One pair of ski socks only. Lace up, walk and squat for a few minutes, and swap them if they hurt.",
              "Im Stehen berühren die Zehen gerade die Spitze, beim Beugen der Knie ziehen sie sich etwas zurück. Die Ferse hebt sich kaum. Nur ein Paar Skisocken. Festschnüren, ein paar Minuten gehen und in die Hocke, bei Schmerzen tauschen.",
            ),
          },
          {
            id: "board",
            name: t("板", "Board", "Brett"),
            text: t(
              "立起来在胸口到下巴之间，选偏短、偏软的。短一点好转，软一点好控制。",
              "Stood on end, between your chest and your chin. Choose the shorter, softer option: easier to turn, easier to control.",
              "Aufgestellt reicht es bis zwischen Brust und Kinn. Nimm lieber ein kürzeres, weicheres: Es dreht leichter und lässt sich besser kontrollieren.",
            ),
          },
          {
            id: "binding",
            name: t("固定器", "Bindings", "Bindung"),
            text: t(
              "两脚大约与肩同宽。前脚朝板头转 9 到 15 度，后脚朝板尾转 9 到 15 度（八字脚），哪个角度膝盖舒服就用哪个。小腿后面立着的硬片叫靠背，前倾调到零。",
              "Feet about shoulder-width apart. Front foot turned 9 to 15° toward the nose, rear foot 9 to 15° toward the tail (duck stance); use whatever feels easy on your knees. The stiff panel behind your calf is the highback: forward lean at zero.",
              "Füße etwa schulterbreit. Vorderer Fuß 9 bis 15° zur Nose, hinterer 9 bis 15° zum Tail gedreht (Duck Stance); nimm, was sich in den Knien gut anfühlt. Die steife Platte hinter der Wade heißt Highback: Vorlage auf null.",
            ),
          },
        ],
        mistakes: [
          {
            name: t("租到大一号的鞋", "Boots a size too big", "Schuhe eine Nummer zu groß"),
            look: t(
              "店里站着很舒服，滑起来脚跟一直往上跑，脚尖怎么勾，板都不听话。",
              "Comfortable in the shop, but on snow your heel lifts and the board ignores your toes.",
              "Im Laden bequem, auf dem Schnee hebt sich die Ferse und das Brett reagiert nicht auf deine Zehen.",
            ),
            fix: t(
              "在店里就系紧，踮脚、蹲下试。脚跟明显抬起来就换小一号。",
              "Lace them tight in the shop, rise on your toes and squat. If the heel clearly lifts, go down a size.",
              "Schon im Laden festschnüren, auf die Zehen und in die Hocke gehen. Hebt sich die Ferse deutlich, eine Nummer kleiner nehmen.",
            ),
          },
        ],
      },
    ],
    points: [
      t(
        "时间有限就把时间花在试鞋上。",
        "Short of time? Spend it on trying boots.",
        "Wenig Zeit? Nimm sie dir fürs Anprobieren der Schuhe.",
      ),
      t(
        "租店会问：身高、体重、鞋码、水平、哪只脚在前。先写在手机里。",
        "The rental shop will ask for height, weight, shoe size, level and front foot. Note them on your phone.",
        "Im Verleih wirst du nach Größe, Gewicht, Schuhgröße, Können und vorderem Fuß gefragt. Notier dir das im Handy.",
      ),
      t(
        "板放在雪上时，固定器朝下扣着放，不然会自己溜下山。雪场要求系防溜绳（leash）就系上。",
        "Lay your board on the snow with the bindings down, or it will run off on its own. Use a leash if the resort asks for one.",
        "Leg das Brett mit der Bindung nach unten in den Schnee, sonst fährt es allein los. Verlangt das Skigebiet eine Fangleine, benutz sie.",
      ),
    ],
    blocks: [
      {
        title: t("先认几个词", "A few words first", "Erst ein paar Wörter"),
        text: t(
          "后面每一课都会用到。",
          "Every later lesson uses them.",
          "Jede weitere Lektion benutzt sie.",
        ),
        rows: [
          {
            head: t("板头、板尾", "Nose and tail", "Nose und Tail"),
            body: t(
              "板的两端。靠前脚的那一端是板头，动画里是黑色的。",
              "The two ends of the board. The one by your front foot is the nose; it is black in the animations.",
              "Die beiden Enden des Bretts. Am vorderen Fuß ist die Nose, in den Animationen ist sie schwarz.",
            ),
          },
          {
            head: t("前刃、后刃", "Toe edge and heel edge", "Zehenkante und Fersenkante"),
            body: t(
              "板的两条长边。脚尖那边是前刃，脚跟那边是后刃。让板斜着立起来、压在一条边上，叫立刃。",
              "The two long sides of the board: the toe edge under your toes, the heel edge under your heels. Tipping the board up onto one of them is called edging.",
              "Die beiden Längsseiten: unter den Zehen die Zehenkante, unter den Fersen die Fersenkante. Das Brett auf eine davon zu stellen heißt aufkanten.",
            ),
          },
          {
            head: t("固定器", "Bindings", "Bindung"),
            body: t(
              "把鞋扣在板上的两副架子，各有一条脚踝带、一条脚尖带。",
              "The two frames that hold your boots, each with an ankle strap and a toe strap.",
              "Die beiden Halterungen für die Schuhe, jede mit einem Knöchel- und einem Zehenriemen.",
            ),
          },
          {
            head: t("滚落线", "Fall line", "Falllinie"),
            body: t(
              "从脚下放一个球，它自己滚下去的方向。",
              "The way a ball would roll if you let it go at your feet.",
              "Die Richtung, in die ein Ball von deinen Füßen aus rollen würde.",
            ),
          },
        ],
      },
      {
        title: t(
          "左脚在前，还是右脚在前",
          "Left or right foot in front",
          "Linker oder rechter Fuß vorn",
        ),
        text: t(
          "左脚在前叫 regular，右脚在前叫 goofy，没有对错。下面几个办法都只是参考，拿不准就两种都滑一滑。本站右上角可以随时切换，动画和文字会跟着换边。",
          "Left foot in front is called regular, right foot in front goofy. Neither is wrong. The tests below are only hints; if you are unsure, try both. Use the switch at the top of this page and every animation and text changes sides.",
          "Linker Fuß vorn heißt regular, rechter Fuß vorn goofy. Beides ist richtig. Die Tests unten sind nur Hinweise; bist du unsicher, probier beides. Mit dem Schalter oben auf der Seite wechseln alle Animationen und Texte die Seite.",
        ),
        items: [
          t(
            "穿袜子在光滑的地板上助跑滑一下，哪只脚自然在前？一项针对 10 到 15 岁孩子的研究里它最准，也只对了大约八成。",
            "Run and slide in socks on a smooth floor: which foot goes first? In one study of children aged 10 to 15 it was the best test, and still right only about eight times in ten.",
            "In Socken auf glattem Boden anlaufen und rutschen: Welcher Fuß ist vorn? In einer Studie mit 10- bis 15-Jährigen war es der beste Test und stimmte trotzdem nur in etwa acht von zehn Fällen.",
          ),
          t(
            "滑板车：站在车上的那只脚，通常是前脚。",
            "On a scooter, the foot that stays on the deck is usually the front one.",
            "Auf dem Tretroller steht meist der vordere Fuß auf dem Brett.",
          ),
          t(
            "让人从背后轻推一把看哪只脚迈出去：流传最广，但和抛硬币差不多。",
            "A gentle push from behind, to see which foot steps out: the best-known test, and hardly better than a coin toss.",
            "Ein leichter Schubs von hinten, welcher Fuß geht vor: der bekannteste Test, aber kaum besser als eine Münze.",
          ),
        ],
      },
    ],
    drill: [
      t(
        "去之前，先把身高、体重、鞋码和哪只脚在前写进手机，到店里直接报。",
        "Before you go, write your height, weight, shoe size and front foot in your phone, ready for the shop.",
        "Schreib vorher Größe, Gewicht, Schuhgröße und vorderen Fuß ins Handy, dann geht es im Laden schnell.",
      ),
    ],
    pass: [
      t(
        "知道自己先用哪只脚在前",
        "You know which foot you will start with in front",
        "Du weißt, mit welchem Fuß du vorn anfängst",
      ),
      t(
        "鞋系紧了走十分钟不疼，脚跟不乱跑",
        "Laced up, you can walk for ten minutes without pain and your heel stays down",
        "Fest geschnürt gehst du zehn Minuten schmerzfrei, die Ferse bleibt unten",
      ),
    ],
    safety: [
      t(
        "第一次穿板，找一块平地。",
        "Strap in for the first time on flat ground.",
        "Schnall dich beim ersten Mal auf ebenem Gelände an.",
      ),
      t(
        "在坡上，没绑脚的板不要松手，除非已经固定器朝下放稳了。",
        "On a slope, don't let go of a loose board unless it lies bindings down.",
        "Lass am Hang ein loses Brett nur los, wenn es mit der Bindung nach unten liegt.",
      ),
    ],
    src: ["CASI", "DSLV-green", "DSLV-script", "stance-test", "burton-boots", "SKUS"],
  },
  {
    id: "protection",
    level: "lodge",
    title: t("护具和穿衣", "Protection and clothing", "Schutz und Kleidung"),
    lead: t(
      "头盔和护腕是新手最该花钱的两样。衣服分三层，不穿棉的。",
      "A helmet and wrist guards are the two things most worth paying for. Dress in three layers, and no cotton.",
      "Helm und Handgelenkschützer sind für den Anfang die besten Investitionen. Kleide dich in drei Schichten, ohne Baumwolle.",
    ),
    parts: [
      {
        scene: "guards",
        steps: [
          {
            id: "helmet",
            name: t("头盔", "Helmet", "Helm"),
            text: t(
              "戴平，压住额头，扣带收到只塞得进一根手指。选有 EN 1077 或 ASTM F2040 标志的。摔重了、裂了就换。",
              "Level on your head, low on the forehead, strap snug enough for one finger. Look for EN 1077 or ASTM F2040. Replace it after a hard knock or a crack.",
              "Gerade aufsetzen, tief in die Stirn, Kinnriemen so eng, dass ein Finger passt. Achte auf EN 1077 oder ASTM F2040. Nach einem harten Schlag oder Riss ersetzen.",
            ),
          },
          {
            id: "goggles",
            name: t("雪镜", "Goggles", "Skibrille"),
            text: t(
              "挡风、防紫外线，阴天也要戴。和头盔之间别留缝。",
              "They keep out wind and UV, cloudy days included. No gap between goggles and helmet.",
              "Schützt vor Wind und UV, auch bei Wolken. Keine Lücke zwischen Brille und Helm.",
            ),
          },
          {
            id: "wrists",
            name: t("护腕", "Wrist guards", "Handgelenkschützer"),
            text: t(
              "新手最容易伤的就是手腕。一项综述里，戴护腕的人手腕受伤的风险低了大约四分之三。可以戴在手套里，也有带护腕的手套。",
              "Wrists are what beginners hurt most. In a review of six studies, riders with guards had about three quarters less risk of a wrist injury. Wear them inside your gloves, or buy gloves with guards built in.",
              "Am häufigsten verletzen sich Anfänger am Handgelenk. In einer Übersicht aus sechs Studien war das Risiko mit Schützern um rund drei Viertel geringer. Trag sie unter den Handschuhen oder nimm Handschuhe mit eingebautem Schutz.",
            ),
          },
          {
            id: "hips",
            name: t("护臀", "Padded shorts", "Protektorenhose"),
            text: t(
              "第一天坐下去的次数比想的多。穿在雪裤里面。",
              "You will sit down more often on day one than you think. Wear them under your snow pants.",
              "Am ersten Tag setzt du dich öfter hin, als du denkst. Unter der Skihose tragen.",
            ),
          },
          {
            id: "knees",
            name: t("护膝", "Knee pads", "Knieschoner"),
            text: t(
              "往前摔、跪着休息都用得上。软的就行，别影响弯腿。",
              "For forward falls and for kneeling. Soft ones are fine, as long as your knees still bend freely.",
              "Für Stürze nach vorn und zum Knien. Weiche reichen, solange du die Knie frei beugen kannst.",
            ),
          },
        ],
        mistakes: [],
      },
    ],
    points: [
      t(
        "头盔从第一天、第一趟就戴。",
        "Wear the helmet from the first run of the first day.",
        "Trag den Helm ab der ersten Abfahrt am ersten Tag.",
      ),
      t(
        "护具不会让硬摔变安全，它只是把伤变轻。",
        "Protection does not make a hard fall safe; it makes the injury smaller.",
        "Schutzausrüstung macht einen harten Sturz nicht ungefährlich, sie macht die Verletzung kleiner.",
      ),
    ],
    blocks: [
      {
        title: t("衣服分三层", "Three layers", "Drei Schichten"),
        rows: [
          {
            head: t("里层", "Base", "Unten"),
            body: t(
              "羊毛或化纤的速干内衣。不要棉的，出汗后会一直凉。",
              "Wool or synthetic, to carry sweat away. No cotton: once wet it stays cold.",
              "Wolle oder Kunstfaser, die Schweiß abführt. Keine Baumwolle: Einmal nass, bleibt sie kalt.",
            ),
          },
          {
            head: t("中层", "Middle", "Mitte"),
            body: t(
              "抓绒或薄羽绒，热了能脱。",
              "Fleece or a thin insulated jacket you can take off.",
              "Fleece oder eine dünne Isolationsjacke, die du ausziehen kannst.",
            ),
          },
          {
            head: t("外层", "Shell", "Außen"),
            body: t(
              "防水、透气的雪服和雪裤。少不了坐在雪里，裤子的防水比上衣还重要。",
              "Waterproof, breathable jacket and pants. You will be sitting in the snow, so the pants matter even more than the jacket.",
              "Wasserdichte, atmungsaktive Jacke und Hose. Du wirst im Schnee sitzen, deshalb ist die Hose noch wichtiger als die Jacke.",
            ),
          },
        ],
        items: [
          t(
            "防水手套，最好多带一双。脖套比围巾好，围巾会被挂住。",
            "Waterproof gloves, and a spare pair if you can. A neck warmer instead of a scarf, which can get caught.",
            "Wasserdichte Handschuhe, am besten ein Ersatzpaar. Schlauchtuch statt Schal, der hängen bleiben kann.",
          ),
          t(
            "山上紫外线强，阴天也涂防晒和润唇膏。",
            "UV is stronger up there: sunscreen and lip balm, cloudy days too.",
            "Oben ist die UV-Strahlung stärker: Sonnencreme und Lippenpflege, auch bei Wolken.",
          ),
          t(
            "口袋里放：手机、一点吃的、雪场救援电话。",
            "In your pockets: phone, a snack, the resort's rescue number.",
            "In die Taschen: Handy, ein Snack, die Notrufnummer des Skigebiets.",
          ),
        ],
      },
      {
        title: t("证据怎么说", "What the evidence says", "Was die Studien sagen"),
        items: [
          t(
            "护腕：六项研究的综述里，手腕受伤的相对风险是 0.23，骨折 0.29；大约每 50 个人戴，少一个人伤手腕。",
            "Wrist guards: in a review of six studies, relative risk 0.23 for a wrist injury and 0.29 for a fracture; about one injury avoided for every 50 people wearing them.",
            "Handgelenkschützer: In einer Übersicht aus sechs Studien lag das relative Risiko bei 0,23 für Verletzungen und 0,29 für Brüche; auf etwa 50 Träger kommt eine vermiedene Verletzung.",
          ),
          t(
            "头盔：十二项研究合起来，头部受伤的可能性低了大约三分之一，没有发现颈部受伤更多。",
            "Helmets: pooled over twelve studies, the odds of a head injury were about a third lower, with no sign of more neck injuries.",
            "Helme: Über zwölf Studien waren Kopfverletzungen rund ein Drittel seltener, ohne Hinweis auf mehr Halsverletzungen.",
          ),
          t(
            "有的国家规定必须戴头盔，比如意大利从 2025/26 雪季起对所有年龄都是强制的。出发前查一下当地规定。",
            "Some countries require a helmet. Italy, for example, has made it compulsory for all ages since the 2025/26 season. Check the local rules before you go.",
            "In manchen Ländern ist der Helm Pflicht, in Italien etwa seit der Saison 2025/26 für alle Altersgruppen. Informier dich vorher über die Regeln vor Ort.",
          ),
        ],
      },
    ],
    drill: [
      t(
        "出发前在家全套穿一遍，蹲到底，再伸手够一够脚尖。",
        "Before you leave, put all of it on at home, squat right down and reach for your toes.",
        "Zieh vor der Reise zu Hause alles an, geh tief in die Hocke und greif nach den Zehen.",
      ),
    ],
    pass: [
      t(
        "头盔、雪镜、护腕、手套都试戴过，能一起戴",
        "You have tried helmet, goggles, wrist guards and gloves on together",
        "Du hast Helm, Brille, Handgelenkschützer und Handschuhe zusammen anprobiert",
      ),
      t(
        "全套穿上能蹲到底，也不勒",
        "Fully dressed, you can squat all the way down without anything pinching",
        "Komplett angezogen kommst du ohne Drücken bis in die Hocke",
      ),
    ],
    safety: [
      t(
        "头盔、雪镜尽量用自己的或租店里没磕过的，不买来路不明的二手头盔。",
        "Use your own helmet or a sound one from the rental shop. Don't buy a second-hand helmet with an unknown past.",
        "Nimm deinen eigenen Helm oder einen unbeschädigten aus dem Verleih. Kauf keinen gebrauchten Helm mit unbekannter Vorgeschichte.",
      ),
    ],
    src: ["russell-2007", "ronning-2001", "russell-2010", "DSV-tips", "BFU", "italy-2025"],
  },
  {
    id: "rules",
    sign: '<path d="M34 176V92M100 176V58M166 176V24"/><circle cx="34" cy="86" r="24" fill="#1f6bff"/><circle cx="100" cy="62" r="24" fill="#d8232f"/><circle cx="166" cy="38" r="24" fill="#1b1b22"/>',
    level: "lodge",
    title: t(
      "雪道颜色和十条规则",
      "Piste colours and the ten rules",
      "Pistenfarben und die zehn Regeln",
    ),
    lead: t(
      "看懂颜色，记住一件事：看得见的人都在前面，后面的人负责躲开。",
      "Learn the colours and remember one thing: the person you can see is ahead of you, and avoiding them is your job.",
      "Lerne die Farben und merk dir eins: Wen du siehst, der ist vor dir, und ausweichen musst du.",
    ),
    points: [],
    blocks: [
      {
        title: t("雪道颜色", "Piste colours", "Pistenfarben"),
        text: t(
          "同一个颜色在不同国家不是一个难度，尤其是蓝色。到了先看雪场自己的地图图例。",
          "The same colour does not mean the same difficulty everywhere, blue least of all. Read the legend on the resort's own map first.",
          "Dieselbe Farbe bedeutet nicht überall dieselbe Schwierigkeit, vor allem Blau nicht. Schau zuerst in die Legende des Pistenplans.",
        ),
        rows: [
          {
            mark: "#1fa35c",
            head: t("绿", "Green", "Grün"),
            body: t(
              "最容易。法国、西班牙、北欧、北美、中国、日本有；阿尔卑斯的德语区和意大利一般没有。",
              "Easiest. Used in France, Spain, Scandinavia, North America, China and Japan; usually not in Austria, Switzerland, Germany or Italy.",
              "Am leichtesten. In Frankreich, Spanien, Skandinavien, Nordamerika, China und Japan; in Österreich, der Schweiz, Deutschland und Italien meist nicht.",
            ),
          },
          {
            mark: "#1769ff",
            head: t("蓝", "Blue", "Blau"),
            body: t(
              "在奥地利、瑞士、德国、意大利，蓝道就是最容易的，奥地利和意大利的上限是 25%（约 14 度）。在中国和北美，蓝道是中级。",
              "In Austria, Switzerland, Germany and Italy blue is the easiest; in Austria and Italy it may reach 25 % (about 14°). In China and North America blue means intermediate.",
              "In Österreich, der Schweiz, Deutschland und Italien ist Blau am leichtesten; in Österreich und Italien bis 25 % (etwa 14°). In China und Nordamerika bedeutet Blau mittelschwer.",
            ),
          },
          {
            mark: "#d92d4a",
            head: t("红", "Red", "Rot"),
            body: t(
              "欧洲和日本的中级，奥地利和意大利到 40%（约 22 度）。能连着转弯以后再去。",
              "Intermediate in Europe and Japan, up to 40 % (about 22°) in Austria and Italy. Wait until you link turns smoothly.",
              "Mittelschwer in Europa und Japan, in Österreich und Italien bis 40 % (etwa 22°). Erst wenn du Kurven flüssig verbindest.",
            ),
          },
          {
            mark: "#13264a",
            head: t("黑", "Black", "Schwarz"),
            body: t(
              "最难，新手不去。",
              "Hardest. Not for beginners.",
              "Am schwersten. Nichts für den Anfang.",
            ),
          },
        ],
        items: [
          t(
            "练习区的魔毯缓坡最适合第一天。",
            "The nursery slope with its magic carpet is the best place for day one.",
            "Der Übungshang mit Förderband ist für den ersten Tag am besten.",
          ),
          t(
            "拉了绳、立了关闭牌的雪道不进，雪道边界以外不去：那里没人巡逻，也没人管雪崩。",
            "Never enter a roped-off or closed run, and never leave the marked pistes: nobody patrols there or controls avalanches.",
            "Fahr nie auf gesperrte Pisten und verlass nie die markierten Pisten: Dort kontrolliert niemand, auch keine Lawinen.",
          ),
        ],
      },
      {
        title: t(
          "上错了坡，滑不下来怎么办",
          "On the wrong slope and cannot get down",
          "Auf der falschen Piste und du kommst nicht runter",
        ),
        text: t(
          "人没受伤，但这条坡实在下不去？别急，按下面的办法来。如果坡很陡、结了冰、天快黑了或体力耗尽，先挪到雪道边（第 1 条），再直接看第 6 条。",
          "Not hurt, but the slope is too much for you? Take your time and use the steps below. If it is icy, very steep, getting dark, or you are worn out, get to the side (1), then go straight to 6.",
          "Nicht verletzt, aber der Hang ist zu schwer? Lass dir Zeit und nutze die Schritte unten. Ist es eisig, sehr steil, wird es dunkel oder bist du am Ende, dann erst an den Rand (1) und direkt zu 6.",
        ),
        rows: [
          {
            head: t("1. 先到雪道边", "1. Get to the side", "1. An den Rand"),
            body: t(
              "挪到雪道边上、上面的人看得见的地方，停下喘口气。别停在窄处、坡顶背面或弯道后面。",
              "Move to the side, where people above can see you, and catch your breath. Don't stop in a narrow spot, just below a crest or behind a bend.",
              "Rutsch an den Rand, wo man dich von oben sieht, und atme durch. Bleib nicht an Engstellen, hinter Kuppen oder Kurven stehen.",
            ),
          },
          {
            head: t("2. 带着板推坡下去", "2. Sideslip down", "2. Seitrutschen"),
            body: t(
              "板别脱，面朝山下，重心放低，用后刃推坡：脚尖轻轻放下就滑，抬起就刹住。随时靠边歇，重新出发前先看上方。",
              "Keep the board on, face downhill, stay low and slide on your heel edge: ease your toes down to move, lift them to stop. Rest at the side as often as you like, and look uphill before you set off.",
              "Board dranlassen, Blick ins Tal, tief bleiben und auf der Fersenkante rutschen: Zehen senken zum Losrutschen, anheben zum Bremsen. Pausiere oft am Rand und schau vor dem Anfahren nach oben.",
            ),
          },
          {
            head: t(
              "3. 软雪才考虑脱板",
              "3. Board off? Soft snow only",
              "3. Abschnallen nur bei Weichschnee",
            ),
            body: t(
              "结冰或很陡时别脱板。软雪上先坐下，先解后脚；先把防溜绳系牢在身上（或一手抓牢板），再解前脚。解下的板一直抓着，要放下就固定器朝下。",
              "Never on ice or steep ground. Sit down and free the back foot. Fasten the leash to yourself, or get a firm hand on the board, before you free the front foot. Never let go of the loose board; if you lay it down, lay it bindings down.",
              "Nie auf Eis oder im Steilen. Setz dich und löse den hinteren Fuß. Erst den Fangriemen am Körper sichern oder das Board fest greifen, dann den vorderen Fuß lösen. Das lose Board nie loslassen; nur mit der Bindung nach unten ablegen.",
            ),
          },
          {
            head: t("4. 靠边走下去", "4. Walk down at the edge", "4. Am Rand absteigen"),
            body: t(
              "拿好板，贴着雪道边缘小步走，膝盖微屈，脚跟先踩进雪里。意大利禁止在雪道上步行，紧急必要时除外。",
              "Hold on to the board and walk at the very edge: small steps, knees slightly bent, heels first into the snow. Italy bans walking on pistes unless there is an urgent need.",
              "Board festhalten und ganz am Rand gehen: kleine Schritte, Knie leicht gebeugt, mit der Ferse voran. In Italien ist Gehen auf der Piste verboten, außer in dringenden Notfällen.",
            ),
          },
          {
            head: t("5. 坐缆车下山，先问", "5. Riding down? Ask first", "5. Talfahrt: erst fragen"),
            body: t(
              "还在缆车站附近，就先问工作人员能不能坐下山。有些吊椅根本不载人下行；按奥地利的示范运输条款，能下行的吊椅也只载脚上没绑板的人。",
              "If you are still near a lift station, ask the staff before you board. Some chairlifts take nobody down; under Austria's model conditions, those that do carry you down only with the board off your feet.",
              "Noch nahe einer Liftstation? Frag vor dem Einsteigen das Personal. Manche Sessellifte befördern niemanden talwärts; wo es geht, fährst du nach Österreichs Musterbedingungen nur ohne angeschnalltes Board hinunter.",
            ),
          },
          {
            head: t("6. 打给雪场巡逻队", "6. Call the ski patrol", "6. Die Pistenrettung rufen"),
            body: t(
              "没受伤也可以打。打雪场的救援电话，或请路人到缆车站报告，说清雪道编号和最近的缆车；有的雪场会收费。",
              "You don't need to be hurt. Ring the resort's patrol number, or ask someone to tell the nearest lift station, and give the run and the closest lift; some resorts charge.",
              "Auch ohne Verletzung. Ruf die Pistenrettung des Skigebiets an oder lass es an der nächsten Liftstation melden, mit Pistennummer und nächstem Lift; das kann etwas kosten.",
            ),
          },
        ],
        items: [
          t(
            "最好别走到这一步：上缆车前先看清有没有自己下得来的路线。不是每条缆车上面都有简单的路，拿不准就问缆车工作人员。",
            "Better not to get there: before you ride up, check there is a way down you can manage. Not every lift has an easy one, so if unsure, ask the lift attendant.",
            "Am besten kommst du gar nicht so weit: Prüf vor der Bergfahrt, ob es eine Abfahrt gibt, die du schaffst. Nicht jeder Lift hat eine leichte, also frag im Zweifel das Liftpersonal.",
          ),
        ],
      },
      {
        title: t("国际雪联十条行为规则", "The ten FIS rules", "Die zehn FIS-Regeln"),
        text: t(
          "用我们自己的话写的，原文见页尾的链接。出了事故，法院常拿它来判断谁没尽到责任。",
          "In our own words; the original is linked at the end of the page. After an accident, courts often use these rules as the yardstick.",
          "In unseren Worten, das Original ist am Seitenende verlinkt. Nach Unfällen dienen diese Regeln Gerichten oft als Maßstab.",
        ),
        rows: [
          {
            head: t("1. 尊重别人", "1. Respect others", "1. Rücksicht"),
            body: t(
              "不做会伤到或危及别人的事。",
              "Do nothing that could hurt or endanger anyone.",
              "Gefährde oder verletze niemanden.",
            ),
          },
          {
            head: t("2. 控制速度", "2. Control", "2. Tempo beherrschen"),
            body: t(
              "滑得让自己随时停得住。看水平、地形、雪、天气和人多不多。",
              "Ride so that you can always stop. Match your speed to your level, the terrain, snow, weather and crowd.",
              "Fahr so, dass du jederzeit anhalten kannst. Pass dein Tempo an Können, Gelände, Schnee, Wetter und Andrang an.",
            ),
          },
          {
            head: t(
              "3. 后面的让前面的",
              "3. The rider behind gives way",
              "3. Wer hinten fährt, weicht aus",
            ),
            body: t(
              "从上面来的人，负责选一条不碰到前面人的线。",
              "Coming from above, you choose a line that keeps clear of those below.",
              "Kommst du von oben, wählst du eine Spur, die niemanden vor dir gefährdet.",
            ),
          },
          {
            head: t("4. 超越留够空", "4. Leave room when overtaking", "4. Mit Abstand überholen"),
            body: t(
              "左右都可以超，但要给对方突然转弯的余地。",
              "Either side is fine, with enough space for whatever turn they may make.",
              "Auf beiden Seiten erlaubt, aber mit genug Platz für jede Bewegung des anderen.",
            ),
          },
          {
            head: t("5. 起步先看", "5. Look before you start", "5. Vor dem Losfahren schauen"),
            body: t(
              "进雪道、重新起滑、往上走之前，上下都看。",
              "Look up and down before entering a run, setting off again or moving uphill.",
              "Schau nach oben und unten, bevor du einfährst, wieder losfährst oder bergauf gehst.",
            ),
          },
          {
            head: t("6. 停在边上", "6. Stop at the edge", "6. Am Rand anhalten"),
            body: t(
              "不停在窄处和看不见的地方。在那儿摔了，尽快挪开。",
              "Never stop where it is narrow or hard to see. If you fall there, clear out quickly.",
              "Nie an engen oder unübersichtlichen Stellen stehen bleiben. Nach einem Sturz dort schnell Platz machen.",
            ),
          },
          {
            head: t("7. 走路靠边", "7. Walk at the side", "7. Zu Fuß am Rand"),
            body: t(
              "上山下山步行都走雪道边缘。",
              "Walking up or down, keep to the edge of the piste.",
              "Geh beim Auf- und Absteigen am Pistenrand.",
            ),
          },
          {
            head: t("8. 看标志", "8. Obey the signs", "8. Zeichen beachten"),
            body: t(
              "所有牌子和标记都要遵守。",
              "Follow every sign and marking.",
              "Halte dich an alle Schilder und Markierungen.",
            ),
          },
          {
            head: t("9. 救人", "9. Help", "9. Helfen"),
            body: t(
              "遇到事故，人人都有义务帮忙。",
              "At an accident, everyone has a duty to help.",
              "Bei einem Unfall ist jeder zur Hilfe verpflichtet.",
            ),
          },
          {
            head: t("10. 留下信息", "10. Identify yourself", "10. Sich ausweisen"),
            body: t(
              "当事人和目击者都要互留姓名地址，不管是谁的责任。",
              "Everyone involved, witnesses too, exchanges names and addresses, whoever is at fault.",
              "Beteiligte und Zeugen tauschen Namen und Adressen aus, egal wer schuld ist.",
            ),
          },
        ],
      },
      {
        title: t("单板要多记的", "Extra for snowboarders", "Zusätzlich für Snowboarder"),
        items: [
          t(
            "总有一侧是盲区：用后刃转弯时背后看不见。转之前先回头。",
            "You have a blind side: on a heel-side turn you cannot see behind you. Look over your shoulder first.",
            "Du hast eine blinde Seite: In der Fersenkurve siehst du nicht, was hinter dir ist. Schau vorher über die Schulter.",
          ),
          t(
            "坐着休息一定坐在雪道边上，别在中间排成一排。",
            "Sit down only at the edge of the run, never in a row across the middle.",
            "Setz dich nur an den Pistenrand, nie in einer Reihe mitten auf die Piste.",
          ),
          t(
            "坐缆车、拖牵时，后脚要松开。",
            "Take your rear foot out of the binding on chairlifts and drag lifts.",
            "Nimm im Sessel- und Schlepplift den hinteren Fuß aus der Bindung.",
          ),
        ],
      },
    ],
    drill: [
      t(
        "打开雪场地图，找出最容易的那条道，再看它从哪座缆车上去。",
        "Open the resort’s map, find the easiest run and see which lift goes up to it.",
        "Öffne die Pistenkarte, such die leichteste Piste und den Lift, der dorthin führt.",
      ),
    ],
    pass: [
      t(
        "看着雪场地图，能指出最容易的那条道",
        "You can point to the easiest run on the resort map",
        "Du findest auf dem Pistenplan die leichteste Abfahrt",
      ),
      t(
        "说得出：谁让谁、停在哪儿、起步前看哪儿",
        "You can say who gives way, where to stop and where to look before starting",
        "Du kannst sagen, wer ausweicht, wo man anhält und wohin man vor dem Start schaut",
      ),
    ],
    safety: [
      t(
        "雪道关闭以后别再上去：那时候有拖着钢缆的压雪车在作业。",
        "Stay off the pistes after closing time: groomers work then, some of them on steel cables.",
        "Geh nach Betriebsschluss nicht mehr auf die Piste: Dann fahren Pistenraupen, manche am Stahlseil.",
      ),
    ],
    src: [
      "FIS",
      "SKUS",
      "mammoth",
      "ski-patrol-au",
      "special-olympics",
      "WKO-down",
      "sunlight",
      "berwang",
      "tirol",
      "italy-2021",
      "china-sport",
      "japan-safety",
      "france-signs",
    ],
  },
  {
    id: "emergency",
    sign:
      '<rect x="62" y="28" width="76" height="144" rx="14" fill="#fff"/><path d="M90 152H110M84 66H116M84 86H116M84 106H104"/><path stroke="#ff6a1f" d="M156 62C170 82 170 118 156 138M44 62C30 82 30 118 44 138"/>',
    level: "lodge",
    title: t(
      "受伤了怎么办，什么时候该停",
      "If someone is hurt, and when to stop",
      "Wenn etwas passiert, und wann Schluss ist",
    ),
    lead: t(
      "先护住现场，再打电话。撞了头，今天就不滑了。",
      "Protect the spot first, then call. After a knock to the head, you are done for the day.",
      "Erst die Stelle sichern, dann anrufen. Nach einem Schlag auf den Kopf ist für heute Schluss.",
    ),
    points: [],
    blocks: [
      {
        title: t(
          "有人受伤，按这个顺序",
          "Someone is hurt: do this in order",
          "Jemand ist verletzt: der Reihe nach",
        ),
        rows: [
          {
            head: t("1. 护住现场", "1. Protect the spot", "1. Stelle sichern"),
            body: t(
              "在伤者上方 5 到 10 米把雪板插在雪里做标记，再站一个人提醒上面的人。伤者在坡顶或弯道后面时，标记要放到坡顶、弯道之前。",
              "Stand skis or a board upright in the snow 5 to 10 m above the person, and post someone to warn those coming down. If a crest or bend hides the person, mark the spot before it.",
              "Ski oder Brett 5 bis 10 m oberhalb in den Schnee stecken und jemanden aufstellen, der die Nachkommenden warnt. Liegt die Person hinter einer Kuppe oder Kurve, davor absichern.",
            ),
          },
          {
            head: t(
              "2. 看意识和呼吸",
              "2. Check awareness and breathing",
              "2. Bewusstsein und Atmung prüfen",
            ),
            body: t(
              "能不能说话、有没有正常呼吸。叫不醒、呼吸不正常：马上打急救电话，按调度员的指导做心肺复苏。怀疑伤了头、脖子、背，就不要搬动他，头盔也别硬摘。保暖。",
              "Can they talk, are they breathing normally? Not responding and not breathing normally: call at once and start CPR; the dispatcher will guide you. If the head, neck or back may be hurt, don't move them and don't pull off the helmet. Keep them warm.",
              "Ist die Person ansprechbar, atmet sie normal? Keine Reaktion und keine normale Atmung: sofort Notruf und Wiederbelebung beginnen, die Leitstelle leitet dich an. Bei Verdacht auf Kopf-, Hals- oder Rückenverletzung nicht bewegen und den Helm nicht abziehen. Warm halten.",
            ),
          },
          {
            head: t("3. 打电话", "3. Call", "3. Anrufen"),
            body: t(
              "先打雪场救援（地图或雪票上有号码），打不通打当地急救。说清：雪场名、雪道名和编号、路边标杆上的数字、伤了几个人、伤在哪、自己的号码。让对方先挂。",
              "Ring the resort's rescue number (on the piste map or pass) or the local emergency number. Say: resort, name and number of the run, the number on the nearest marker, how many are hurt and where, your phone number. Let them end the call.",
              "Rettung des Skigebiets (Nummer auf Pistenplan oder Skipass) oder den örtlichen Notruf wählen. Sag: Skigebiet, Name und Nummer der Piste, Zahl auf der nächsten Markierung, wie viele Verletzte, welche Verletzung, deine Nummer. Leg nicht selbst auf, die Leitstelle beendet das Gespräch.",
            ),
          },
          {
            head: t("4. 陪着等", "4. Stay", "4. Dableiben"),
            body: t(
              "别让伤者一个人待着，直到救援到。",
              "Don't leave the person alone until help arrives.",
              "Lass die Person nicht allein, bis Hilfe da ist.",
            ),
          },
          {
            head: t("5. 留下信息", "5. Leave your details", "5. Personalien angeben"),
            body: t(
              "当事人和目击者都要留下姓名和地址再走，不管怪谁。记下时间、地点和经过。撞伤人后走掉、见人受伤不管，在很多国家是违法的。",
              "Those involved and witnesses give name and address before leaving, whoever is at fault. Note time, place and what happened. In many countries it is an offence to leave an injured person without helping.",
              "Beteiligte und Zeugen geben Name und Anschrift an, bevor sie gehen, egal wer schuld ist. Zeit, Ort und Hergang notieren. In vielen Ländern ist es strafbar, Verletzte ohne Hilfe zurückzulassen.",
            ),
          },
        ],
      },
      {
        title: t("急救电话", "Emergency numbers", "Notrufnummern"),
        rows: [
          { head: t("欧盟各国", "EU countries", "EU-Länder"), body: t("112", "112", "112") },
          {
            head: t("奥地利", "Austria", "Österreich"),
            body: t(
              "山区救援 140（福拉尔贝格州 144），112 也行",
              "Mountain rescue 140 (Vorarlberg: 144); 112 works too",
              "Bergrettung 140 (Vorarlberg: 144), 112 geht auch",
            ),
          },
          {
            head: t("瑞士", "Switzerland", "Schweiz"),
            body: t(
              "在瑞士境内：空中救援 1414，救护车 144，112 也行",
              "Inside Switzerland: air rescue 1414, ambulance 144, or 112",
              "In der Schweiz: Rega 1414, Sanität 144, oder 112",
            ),
          },
          {
            head: t("中国", "China", "China"),
            body: t(
              "120，同时联系雪场巡逻队",
              "120, and tell the resort's ski patrol",
              "120, dazu die Pistenrettung des Skigebiets",
            ),
          },
        ],
        text: t(
          "到雪场第一件事：把那里的救援电话存进手机。",
          "First thing at the resort: save its rescue number in your phone.",
          "Das Erste im Skigebiet: Speichere die Rettungsnummer im Handy.",
        ),
      },
      {
        title: t("撞了头", "After a knock to the head", "Nach einem Schlag auf den Kopf"),
        text: t(
          "有下面任何一条，马上叫救护：",
          "Call an ambulance at once if any of these is present:",
          "Ruf sofort den Rettungsdienst, wenn eines davon zutrifft:",
        ),
        items: [
          t(
            "脖子疼或一碰就疼；胳膊或腿发麻、没力、像火烧",
            "Neck pain or tenderness; tingling, weakness or burning in arms or legs",
            "Schmerzen oder Druckschmerz im Nacken; Kribbeln, Schwäche oder Brennen in Armen oder Beinen",
          ),
          t(
            "看东西重影；头疼得厉害或越来越疼；呕吐",
            "Double vision; a severe or worsening headache; vomiting",
            "Doppelbilder; starke oder zunehmende Kopfschmerzen; Erbrechen",
          ),
          t(
            "昏过去过、抽搐、越来越不清醒、烦躁或反常",
            "Passed out, had a seizure, is getting less alert, or is restless or acting oddly",
            "Bewusstlosigkeit, Krampfanfall, zunehmende Benommenheit, Unruhe oder auffälliges Verhalten",
          ),
        ],
      },
      {
        title: t(
          "没有上面那些，也要停",
          "None of these? Stop anyway",
          "Nichts davon? Trotzdem aufhören",
        ),
        items: [
          t(
            "只要撞了头以后头疼、头晕、恶心、怕光、迷糊、站不稳、眼神发直、半天起不来、说不清刚才发生了什么，就当作脑震荡：当天不再滑，去看医生，好了也要去看。",
            "Headache, dizziness, nausea, sensitivity to light, confusion, poor balance, a blank look, being slow to get up or not knowing what just happened all count as a possible concussion. Stop for the day and see a doctor, even if it passes.",
            "Kopfschmerzen, Schwindel, Übelkeit, Lichtempfindlichkeit, Verwirrtheit, Gleichgewichtsprobleme, leerer Blick, langsames Aufstehen oder Erinnerungslücken gelten als mögliche Gehirnerschütterung. Für heute aufhören und zum Arzt, auch wenn es vergeht.",
          ),
          t(
            "头一两个小时别让他一个人待着。不喝酒；医生说可以之前不开车。",
            "Don't leave them alone for the first hour or two. No alcohol, and no driving until a doctor has cleared them.",
            "In den ersten ein bis zwei Stunden nicht allein lassen. Kein Alkohol, und nicht Auto fahren, bis ein Arzt es erlaubt.",
          ),
        ],
      },
      {
        title: t("手腕摔了", "A hurt wrist", "Verletztes Handgelenk"),
        items: [
          t(
            "马上去急诊：手发麻、颜色变了、形状不对、有骨头露出来。",
            "Straight to emergency: numb, changed colour, bent out of shape, or bone showing.",
            "Sofort in die Notaufnahme: taub, verfärbt, verformt oder sichtbarer Knochen.",
          ),
          t(
            "当天去看：很疼或越来越疼、使不上劲、肿得明显。骨折和扭伤不拍片常常分不清。",
            "Same day: bad or growing pain, no grip, clear swelling. A break and a sprain often look alike without an X-ray.",
            "Am selben Tag: starke oder zunehmende Schmerzen, keine Kraft, deutliche Schwellung. Bruch und Verstauchung sind ohne Röntgen oft nicht zu unterscheiden.",
          ),
          t(
            "路上：托住，隔着布冰敷最多 20 分钟，摘掉戒指和手表。",
            "On the way: support it, ice it through a cloth for up to 20 minutes, take off rings and watch.",
            "Unterwegs: stützen, durch ein Tuch höchstens 20 Minuten kühlen, Ringe und Uhr abnehmen.",
          ),
        ],
      },
      {
        title: t("什么时候该停", "When to stop", "Wann Schluss ist"),
        items: [
          t(
            "大腿发抖、同一个动作连摔三次：歇，或者今天到此为止。",
            "Your thighs shake, or you fall three times on the same move: rest, or call it a day.",
            "Die Oberschenkel zittern oder du fällst dreimal bei derselben Bewegung: Pause, oder Feierabend.",
          ),
          t(
            "看不清雪面起伏了（起雾、天阴没有影子、天黑）：下山。",
            "You can no longer read the snow (fog, flat light, dusk): go down.",
            "Du erkennst den Schnee nicht mehr (Nebel, diffuses Licht, Dämmerung): runterfahren.",
          ),
          t(
            "冷到手脚没感觉：进屋。喝了酒：不滑。",
            "Hands or feet gone numb: go inside. Had a drink: don't ride.",
            "Hände oder Füße taub: rein ins Warme. Alkohol getrunken: nicht fahren.",
          ),
          t(
            "在高海拔头疼、恶心、特别累：别再往上，歇着；走路不稳、意识不清、静坐也喘就马上往下送、叫救援。",
            "Headache, nausea or unusual tiredness at altitude: go no higher and rest. Unsteady, confused or breathless at rest: get down and call for help.",
            "Kopfschmerzen, Übelkeit oder ungewöhnliche Müdigkeit in der Höhe: nicht weiter hinauf, ausruhen. Gangunsicher, verwirrt oder Atemnot in Ruhe: sofort hinunter und Hilfe rufen.",
          ),
        ],
      },
      {
        title: t("救援不一定免费", "Rescue may not be free", "Rettung ist oft nicht kostenlos"),
        text: t(
          "出发前确认保险包含：山区救援、医疗、撞到别人的责任险。有的地方雪道救援按次收费，意大利还规定滑雪必须有第三者责任险。",
          "Before you go, check that your insurance covers mountain rescue, medical care and liability. Some resorts charge for every rescue, and Italy requires third-party liability insurance on the piste.",
          "Prüf vor der Reise, ob deine Versicherung Bergrettung, Behandlung und Haftpflicht abdeckt. Mancherorts kostet jede Pistenrettung Geld, und in Italien ist eine Haftpflichtversicherung auf der Piste Pflicht.",
        ),
      },
    ],
    drill: [
      t(
        "现在就把雪场的救援电话存进手机。",
        "Save the resort’s rescue number in your phone now.",
        "Speichere die Rettungsnummer des Skigebiets jetzt im Handy.",
      ),
    ],
    pass: [
      t(
        "手机里存好了雪场救援电话",
        "The resort's rescue number is in your phone",
        "Die Rettungsnummer des Skigebiets ist im Handy gespeichert",
      ),
      t(
        "知道撞了头当天就停",
        "You know that a knock to the head ends the day",
        "Du weißt: Nach einem Schlag auf den Kopf ist Schluss für heute",
      ),
    ],
    safety: [
      t(
        "这一页帮忙记住该做什么，不能代替急救培训和医生。",
        "This page helps you remember what to do. It does not replace first-aid training or a doctor.",
        "Diese Seite hilft dir, dich zu erinnern. Sie ersetzt keinen Erste-Hilfe-Kurs und keinen Arzt.",
      ),
    ],
    src: [
      "CRT6",
      "austria-94",
      "germany-323c",
      "france-223",
      "malteser",
      "SKUS",
      "france-signs",
      "EU-112",
      "bergrettung",
      "rega",
      "china-first-aid",
      "NHS-wrist",
      "NHS-altitude",
      "chamonix",
      "italy-2021",
    ],
  },
];
