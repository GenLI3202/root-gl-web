import { CARVE_REFS } from "./lessons-carve";
import { PARK_REFS } from "./lessons-park";
import { POWDER_REFS } from "./lessons-powder";
import { SLOPES_REFS } from "./lessons-slopes";
import { TRICKS_REFS } from "./lessons-tricks";

/**
 * The course's sources. Teaching points follow the published manuals of instructor associations,
 * in our own words; safety and injury statements cite studies, each checked against Crossref.
 */
export interface SnowRef {
  text: string;
  url: string;
}

const doi = (id: string): string => `https://doi.org/${id}`;

export const SNOW_REFS: Record<string, SnowRef> = {
  CASI: {
    text: "Canadian Association of Snowboard Instructors (CASI). Reference Guide, ch. 4–6.",
    url: "https://members.casi-acms.com/documents/Ref_Guide.pdf",
  },
  "CAN-green": {
    text: "Canada Snowboard. Green Curriculum, pocket guide for coaches.",
    url: "https://www.canadasnowboard.ca/files/Green-PocketGuide%20(1).pdf",
  },
  "SO-coach": {
    text: "Special Olympics. Snowboarding Coaching Guide. 2021.",
    url: "https://media.specialolympics.org/resources/sports-essentials/coaching-guides/Sports-Essentials-Snowboarding-Coaching-Guide-2021.pdf",
  },
  "NZSIA-heel": {
    text: "New Zealand Snowsports Instructors Alliance (NZSIA). Snowboard Interactive Manual: Heelside Control. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/first-time-snowboarders/heelside-control/",
  },
  "DSLV-green": {
    text: "Deutscher Skilehrerverband (DSLV). Lehrplan Snowboard, Lernebene grün.",
    url: "https://skilehrerverband.de/wp-content/uploads/2019/05/3-Lehrplan_Snb_DSLV-Lernebene-gruen.pdf",
  },
  "NZSIA-stance": {
    text: "NZSIA. Snowboard Interactive Manual: Intro to Equipment & Movements. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/first-time-snowboarders/intro-equipment-movements/",
  },
  "NZSIA-skate": {
    text: "NZSIA. Snowboard Interactive Manual: Skating, Gliding, Climbing. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/first-time-snowboarders/skating-gliding-climbing/",
  },
  "NZSIA-straight": {
    text: "NZSIA. Snowboard Interactive Manual: Straight Runs & J-turns. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/first-time-snowboarders/straight-runs-direction-changes/",
  },
  "NZSIA-two": {
    text: "NZSIA. Snowboard Interactive Manual: Two-footed Orientation. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/first-time-snowboarders/two-footed-orientation/",
  },
  "NZSIA-toe": {
    text: "NZSIA. Snowboard Interactive Manual: Toeside Control. 2023.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/first-time-snowboarders/toeside-control/",
  },
  "NZSIA-steered": {
    text: "NZSIA. Snowboard Interactive Manual: Steered Traverses. 2023.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/learning-beginner-turns/steered-traverses/",
  },
  "NZSIA-cturn": {
    text: "NZSIA. Snowboard Interactive Manual: C-Turns. 2023.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/learning-beginner-turns/c-turns/",
  },
  "NZSIA-link": {
    text: "NZSIA. Snowboard Interactive Manual: Linking Beginner Turns. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-c/learning-beginner-turns/linking-beginner-turns/",
  },
  "NZSIA-snow": {
    text: "NZSIA. Snowboard Interactive Manual: Snow Conditions. 2022.",
    url: "https://learning.nzsia.org/snowboard-interactive-manual/section-b/terrain-environment/snow-conditions/",
  },
  "DSLV-blue": {
    text: "DSLV. Lehrplan Snowboard, Lernebene blau.",
    url: "https://skilehrerverband.de/wp-content/uploads/2019/05/4-Lehrplan_Snb_DSLV-Lernebene-blau.pdf",
  },
  FIS: {
    text: "International Ski and Snowboard Federation (FIS). Code of Conduct for Skiers and Snowboarders. Checked December 2026.",
    url: "https://assets.fis-ski.com/f/252177/49280306c8/fis-code-of-conduct-for-skiers-and-snowboarders-en.pdf",
  },
  "DSLV-script": {
    text: "DSLV. Level 1 Skript Snowboard. 2015.",
    url: "https://skilehrerverband.de/wp-content/uploads/2019/10/T21-5.5Wiki-Level1-SB-Skript-zur-Ausbildung.pdf",
  },
  "stance-test": {
    text: "Hrazdíra E, et al. Tests for choosing the snowboard stance in children. Zeszyty Naukowe Wyższej Szkoły Humanitas, Pedagogika. 2014;9:183-189.",
    url: "https://bazhum.muzhp.pl/media/texts/zeszyty-naukowe-wyzszej-szkoy-humanitas-pedagogika/2014-tom-9/zeszyty_naukowe_wyzszej_szkoly_humanitas_pedagogika-r2014-t9-s183-189.pdf",
  },
  NSAA: {
    text: "National Ski Areas Association (NSAA). Your Responsibility Code. 2022.",
    url: "https://nsaa.org/safety/",
  },
  progresspedia: {
    text: "Progresspedia. The chairlift. 2026.",
    url: "https://progresspedia.org/courses/snowboarding/the-chairlift/",
  },
  skisnug: {
    text: "Ski Snug. Drag lifts explained.",
    url: "https://www.skisnug.com/journal/drag-lifts-explained",
  },
  carpet: {
    text: "Snow Country Instructors. Magic carpet lift.",
    url: "https://www.snowcountry-instructors.com/magic-carpet-ski-lift/",
  },
  "WKO-chair": {
    text: "Wirtschaftskammer Österreich, Fachverband der Seilbahnen. Beförderungsbedingungen, Sesselbahnen.",
    url: "https://www.wko.at/oe/transport-verkehr/seilbahnen/befoerderung-sesselbahnen-sportgeraet.pdf",
  },
  "WKO-drag": {
    text: "Wirtschaftskammer Österreich, Fachverband der Seilbahnen. Beförderungsbedingungen, Schlepplifte.",
    url: "https://www.wko.at/oe/transport-verkehr/seilbahnen/befoerderungsbedingungen-schlepplift.pdf",
  },
  feldberg: {
    text: "Feldbergbahnen. Allgemeine Beförderungsbedingungen.",
    url: "https://www.feldberg-erlebnis.de/befoerderungsbedingungen",
  },
  notschrei: {
    text: "Skilifte Notschrei. Beförderungsbedingungen, Schlepplifte und Förderband. 2026.",
    url: "https://www.notschrei-skilifte.de/befoerderungsbedingungen-notschrei-skilifte/",
  },
  "SIS-drag": {
    text: "Stiftung Sicherheit im Skisport. DSV-Tipps für Schleppliftfahrer.",
    url: "https://old.stiftung.ski/verhaltensregeln/schlepplift/",
  },
  SUVA: {
    text: "Suva. Sicher auf den Berg: Sessel- oder Bügellift. 2026.",
    url: "https://www.suva.ch/de-ch/ueber-uns/magazin-und-medien/magazin/sessellift-und-schlepplift-fahren",
  },
  "haute-savoie": {
    text: "Préfecture de la Haute-Savoie. Remontées mécaniques. 2026.",
    url: "https://www.haute-savoie.gouv.fr/Actions-de-l-Etat/Vos-loisirs/Montagne-en-hiver/Remontees-mecaniques",
  },
  DSF: {
    text: "Domaines Skiables de France. La sécurité sur les télésièges. 2014.",
    url: "https://www.domaines-skiables.fr/smedia/filer_private/44/24/442492c1-6407-4712-bd45-c22003f75685/la-securite-sur-les-telesieges-.pdf",
  },
  CWSAA: {
    text: "Canada West Ski Areas Association. Winter lift safety. 2023.",
    url: "https://skisafety.ca/wp-content/uploads/2023/10/SkiSafety-Lift-Safety-Oct23.pdf",
  },
  "ISO-7010": {
    text: "ISO 7010:2011/Amd 3:2012. Safety signs, among them those for lifts (M033 to M036, P037, P038).",
    url: "https://cdn.standards.iteh.ai/samples/62668/cad073873f084e52ab45676ca4d475eb/ISO-7010-2011-Amd-3-2012.pdf",
  },
  "austria-94": {
    text: "Austria. § 94 StGB, Imstichlassen eines Verletzten.",
    url: "https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10002296&Paragraf=94",
  },
  "germany-323c": {
    text: "Germany. § 323c StGB, Unterlassene Hilfeleistung.",
    url: "https://www.gesetze-im-internet.de/stgb/__323c.html",
  },
  "france-223": {
    text: "France. Code pénal, art. 223-6.",
    url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037289588",
  },
  mammoth: {
    text: "Mammoth Mountain. Safety & Conduct.",
    url: "https://www.mammothmountain.com/on-the-mountain/safety",
  },
  "ski-patrol-au": {
    text: "Australian Ski Patrol Association. A Guide to Safety in Alpine Areas. 19th ed. 2012.",
    url: "https://cdn.mtbullercdn.com.au/assets/images/documents/SnowSafe_Guide_2012.pdf",
  },
  "special-olympics": {
    text: "Special Olympics. Snowboarding Coaching Guide. 2021.",
    url: "https://media.specialolympics.org/resources/sports-essentials/coaching-guides/Sports-Essentials-Snowboarding-Coaching-Guide-2021.pdf",
  },
  "WKO-down": {
    text: "Wirtschaftskammer Österreich, Fachverband der Seilbahnen. Beförderungsbedingungen, Sesselbahnen, Berg- und Talfahrt.",
    url: "https://www.wko.at/oe/transport-verkehr/seilbahnen/befoerderung-sesselbahnen-berg-tal.pdf",
  },
  sunlight: {
    text: "Sunlight Mountain Resort. Safety. 2025.",
    url: "https://sunlightmtn.com/explore/safety/",
  },
  berwang: {
    text: "Bergbahnen Berwang. Pistenregeln & Notruf.",
    url: "https://www.berwang.tirol/Skiarena%20Berwang/Pistenregeln%20-%20Notruf",
  },
  "burton-boots": {
    text: "Burton. Snowboard boot sizing and buyer's guide.",
    url: "https://www.burton.com/en-us/blogs/the-burton-blog/snowboard-boot-sizing-buyers-guide",
  },
  SKUS: {
    text: "Schweizerische Kommission für Unfallverhütung auf Schneesportabfahrten (SKUS). Richtlinien für Skifahrer und Snowboarder. 2023.",
    url: "https://www.skus.ch/admin/data/files/file/file/1/2023_skus_richtlinien_skifahren_snowboarden_de.pdf",
  },
  "DSV-tips": {
    text: "DSV aktiv. Skiurlaub: Tipps von A bis Z.",
    url: "https://www.ski-online.de/tipps-infos/rund-um-den-skisport/rund-um-den-skisport-detail/Skiurlaub-AbisZ.html",
  },
  BFU: {
    text: "Beratungsstelle für Unfallverhütung (BFU). Ratgeber Skifahren und Snowboarden.",
    url: "https://www.bfu.ch/de/ratgeber/skifahren-snowboarden",
  },
  "italy-2021": {
    text: "Gazzetta Ufficiale. Decreto legislativo 40/2021, sicurezza nelle discipline sportive invernali.",
    url: "https://www.gazzettaufficiale.it/eli/gu/2021/03/19/68/sg/pdf",
  },
  "italy-2025": {
    text: "Val Gardena. Obbligo casco sulle piste. 2025.",
    url: "https://www.valgardena.it/it/vacanze-invernali-dolomiti/obbligo-casco-sulle-piste/",
  },
  tirol: {
    text: "Land Tirol. Tiroler Pisten-Gütesiegel (with ÖNORM S 4611).",
    url: "https://www.tirol.gv.at/fileadmin/themen/sport/berg-und-ski/downloads_berg_und_ski/guetesiegel/Pistenguetesiegel_Bericht.pdf",
  },
  "china-sport": {
    text: "国家体育总局网站（中国体育报）. 畅享冰雪 安全先行. 2025.",
    url: "https://www.sport.gov.cn/n20001280/n20001265/n20067533/c28478204/content.html",
  },
  "japan-safety": {
    text: "全国スキー安全対策協議会. スノースポーツ安全基準. 2013.",
    url: "https://www.sunmeadows.co.jp/wp/wp-content/uploads/2022/02/f5a2731458aff91bd825aa66991abd1a.pdf",
  },
  "france-signs": {
    text: "Ministère des Sports. Pratiquer l'hiver : balisage et signalisation.",
    url: "https://www.sports.gouv.fr/pratiquer-l-hiver-balisage-et-signalisation-697",
  },
  CRT6: {
    text: "Concussion in Sport Group. Concussion Recognition Tool 6 (CRT6). 2023.",
    url: "https://assets.fis-ski.com/f/252177/x/b3ffcf0345/crt6_fis.pdf",
  },
  malteser: {
    text: "Malteser. Skiunfälle: Erste Hilfe auf der Piste.",
    url: "https://www.malteser.de/aware/hilfreich/skiunfaelle-erste-hilfe-massnahmen-auf-der-piste.html",
  },
  "EU-112": {
    text: "European Union, Your Europe. 112.",
    url: "https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm",
  },
  bergrettung: {
    text: "Österreichischer Bergrettungsdienst. Notruf absetzen.",
    url: "https://bergrettung.at/tipps/notruf-absetzen/",
  },
  rega: {
    text: "Rega. Emergency numbers.",
    url: "https://www.rega.ch/en/about-us/contact/emergency-numbers",
  },
  "china-first-aid": {
    text: "Beijing Municipal Health Commission. Dos and don'ts for skiing. 2022.",
    url: "https://wjw.beijing.gov.cn/English/HealthServices/HealthIndications/202207/t20220707_2765618.html",
  },
  "NHS-wrist": {
    text: "NHS. Broken arm or wrist.",
    url: "https://www.nhs.uk/conditions/broken-arm-or-wrist/",
  },
  "NHS-altitude": {
    text: "NHS. Altitude sickness.",
    url: "https://www.nhs.uk/conditions/altitude-sickness/",
  },
  chamonix: {
    text: "Ville de Chamonix. Tarifs des secours sur pistes 2024-2025.",
    url: "https://www.chamonix.fr/wp-content/uploads/2025/01/secours-sur-pistes-tarifs-affiche-a3_dec-2024_web.pdf",
  },
  "ronning-2001": {
    text: "Rønning R, Rønning I, Gerner T, Engebretsen L. The efficacy of wrist protectors in preventing snowboarding injuries. Am J Sports Med. 2001;29(5):581-585.",
    url: doi("10.1177/03635465010290051001"),
  },
  "russell-2007": {
    text: "Russell K, Hagel B, Francescutti LH. The effect of wrist guards on wrist and arm injuries among snowboarders: a systematic review. Clin J Sport Med. 2007;17(2):145-150.",
    url: doi("10.1097/JSM.0b013e31803f901b"),
  },
  "russell-2010": {
    text: "Russell K, Christie J, Hagel BE. The effect of helmets on the risk of head and neck injuries among skiers and snowboarders: a meta-analysis. CMAJ. 2010;182(4):333-340.",
    url: doi("10.1503/cmaj.091080"),
  },
  "nakaguchi-2002": {
    text: "Nakaguchi H, Tsutsumi K. Mechanisms of snowboarding-related severe head injury: shear strain induced by the opposite-edge phenomenon. J Neurosurg. 2002;97(3):542-548.",
    url: doi("10.3171/jns.2002.97.3.0542"),
  },
  "degoede-2002": {
    text: "DeGoede KM, Ashton-Miller JA. Fall arrest strategy affects peak hand impact force in a forward fall. J Biomech. 2002;35(6):843-848.",
    url: doi("10.1016/S0021-9290(02)00011-8"),
  },
  /* a coach's own video, not an association's manual: the shin tap, and leaning back or flinging the shoulders as its reasons */
  "moore-tap": {
    text: "Moore M. Keep Your Weight Forward on Steep Slopes – Knee Tap Drill. YouTube. 2026.",
    url: "https://www.youtube.com/watch?v=lsCpGidUlek",
  },
  "selector-edge": {
    text: "Gibson G. How To Not Catch An Edge Snowboarding! Snowboard Selector. 2021.",
    url: "https://snowboardselector.com/stop-catching-an-edge-snowboarding/",
  },
  ...CARVE_REFS,
  ...SLOPES_REFS,
  ...TRICKS_REFS,
  ...PARK_REFS,
  ...POWDER_REFS,
};
