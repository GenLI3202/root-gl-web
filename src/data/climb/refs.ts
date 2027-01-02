import { BALANCE_MORE_REFS } from "./lessons-balance-more";
import { BEYOND_REFS } from "./lessons-beyond";
import { DYNAMIC_REFS } from "./lessons-dynamic";
import { HOLDS_MORE_REFS } from "./lessons-holds-more";
import { STEEP_MORE_REFS } from "./lessons-steep-more";

/** The course's sources, from docs/climb-sources.json: those the lessons cite. */
export interface ClimbRef {
  text: string;
  url: string;
}

const doi = (id: string): string => `https://doi.org/${id}`;

export const CLIMB_REFS: Record<string, ClimbRef> = {
  "quaine-1997": {
    text: "Quaine F, Martin L, Blanchi JP. The effect of body position and number of supports on wall reaction forces in rock climbing. J Appl Biomech. 1997;13(1):14-23.",
    url: doi("10.1123/jab.13.1.14"),
  },
  "young-2024": {
    text: "Young MW, English HM, Dickinson E, et al. Comparative kinetics of humans and non-human primates during vertical climbing. J Exp Biol. 2024;227(7):jeb247012.",
    url: doi("10.1242/jeb.247012"),
  },
  "zampagni-2011": {
    text: "Zampagni ML, Brigadoi S, Schena F, Tosi P, Ivanenko YP. Idiosyncratic control of the center of mass in expert climbers. Scand J Med Sci Sports. 2011;21(5):688-699.",
    url: doi("10.1111/j.1600-0838.2010.01098.x"),
  },
  "dav-technik": {
    text: "Bolland M. Grundlagen der Klettertechnik. DAV Panorama. 2023;3.",
    url: "https://www.alpenverein.de/artikel/grundlagen-der-klettertechnik_fe950319-4c9c-4a04-add0-df2aacffca3c",
  },
  "naturfreunde-belastung": {
    text: "Naturfreunde Österreich. Belastungsrichtung und Körperpositionierung (I).",
    url: "https://akademie.naturfreunde.at/unterlagen/uebungsleiter-sportklettern-indoor/klettertechnik/belastungsrichtung-und-koerperpositionierung-i/",
  },
  "outdoor-weite": {
    text: "Kern S. Adieu Längenzüge. klettern / outdoor-magazin. 2009.",
    url: "https://www.outdoor-magazin.com/klettern/weite-zuege-klettern-so-geht-s/",
  },
  "de-wiki": {
    text: "Wikipedia (de). Liste der Kletterbegriffe.",
    url: "https://de.wikipedia.org/wiki/Liste_der_Kletterbegriffe",
  },
  "sac-technik": {
    text: "Schweizer Alpen-Club (SAC). Merkblatt Technik und Taktik im Klettern. 2010.",
    url: "https://www.sac-cas.ch/fileadmin/Ausbildung_und_Sicherheit/Sicher_unterwegs/Sicher_unterwegs_Klettern/SAC-Merkblatt-Taktik-Technik-im-Klettern-2010.pdf",
  },
  "climbing-flag": {
    text: "Ellison J. Climbing Techniques: How to Flag. Climbing. 2024.",
    url: "https://www.climbing.com/skills/climbing-techniques-how-to-flag",
  },
  "crux-flag": {
    text: "Conquer Your Crux. How to Flag: Climbing Techniques & Moves. 2020.",
    url: "https://www.conqueryourcrux.com/how-to-flag/",
  },
  "chalkandcrag-de": {
    text: "Hess P. Boulder-Begriffe: 88 Kletterbegriffe und Slang erklärt. Chalk & Crag. 2026.",
    url: "https://chalkandcrag.com/de/training/bouldering-terms/",
  },
  "de-leva-1996": {
    text: "de Leva P. Adjustments to Zatsiorsky-Seluyanov's segment inertia parameters. J Biomech. 1996;29(9):1223-1230.",
    url: doi("10.1016/0021-9290(95)00178-6"),
  },
  "fuss-niegl-2010": {
    text: "Fuss FK, Niegl G. Biomechanics of the two-handed dyno technique for sport climbing. Sports Engineering. 2010;13(1):19-30.",
    url: doi("10.1007/s12283-010-0052-1"),
  },
  "phillips-2015": {
    text: "Phillips KC, Jensen RL. Body position and technique effects on displacement in the dyno maneuver in rock climbing. Sports Technology. 2015;8(3-4):83-87.",
    url: doi("10.1080/19346182.2015.1106549"),
  },
  "hugues-2025": {
    text: "Hugues X, Oudar S, Cahouët V, Quaine F. Coordination of upper and lower limbs in climbing dyno movement. Multidisciplinary Biomechanics Journal. 2025.",
    url: doi("10.46298/mbj.14571"),
  },
  "beurienne-2025": {
    text: "Beurienne E, Bailly N, Luiggi M, et al. The art of falling: identifying the falls scenarios associated with bouldering injuries. Front Sports Act Living. 2025;7:1609133.",
    url: doi("10.3389/fspor.2025.1609133"),
  },
  "schoffl-feet-2013": {
    text: "Schöffl V, Küpper T. Feet injuries in rock climbers. World J Orthop. 2013;4(4):218-228.",
    url: doi("10.5312/wjo.v4.i4.218"),
  },
  "dav-schein": {
    text: "Deutscher Alpenverein. Indoor Boulder-Check: Schulungsheft zum DAV-Boulderschein. 2025.",
    url: "https://www.alpenverein.de/files/3610003_dav_boulderschein_brosch_148x210_online.pdf",
  },
  "abc-script": {
    text: "Association of British Climbing Walls. ABC Boulder safety video, induction script.",
    url: "https://www.theclimbingacademy.com/wp-content/uploads/2024/08/ABC-induction-video-script.pdf",
  },
  "dav-rules": {
    text: "Deutscher Alpenverein (DAV). Boulderregeln (Plakat, 2025).",
    url: "https://www.alpenverein.de/assets/kletterhalle/kletterregeln/2504-boulderregeln-plakat_ol.pdf",
  },
  "draper-2015": {
    text: "Draper N, Giles D, Schöffl V, et al. Comparative grading scales, statistical analyses, climber descriptors and ability grouping: IRCRA position statement. Sports Technology. 2015;8(3-4):88-94.",
    url: doi("10.1080/19346182.2015.1107081"),
  },
  "oeav-boulder": {
    text: "Österreichischer Alpenverein. Sicher Bouldern: Indoor.",
    url: "https://www.alpenverein.at/portal/bergsport/sicheramberg/sportklettern/Sicher-Bouldern/SicherBouldern-indoor.php",
  },
  "mt-bouldering": {
    text: "Mountain Training UK and Ireland. Bouldering: guidance on session delivery and supervision. 2018.",
    url: "https://www.mountain-training.org/media/sv4hbbvm/bouldering_guidance_on_session_delivery_and_supervision.pdf",
  },
  "abc-code": {
    text: "Association of British Climbing Walls. Code of Practice.",
    url: "https://www.abcwalls.co.uk/about/code-of-practice/",
  },
  "auer-2021": {
    text: "Auer J, Schöffl VR, Achenbach L, Meffert RH, Fehske K. Indoor bouldering: a prospective injury evaluation. Wilderness Environ Med. 2021;32(2):160-167.",
    url: doi("10.1016/j.wem.2021.02.002"),
  },
  "muller-2022": {
    text: "Müller M, Heck J, Pflüger P, Greve F. Characteristics of bouldering injuries based on 430 patients presented to an urban emergency department. Injury. 2022;53(4):1394-1400.",
    url: doi("10.1016/j.injury.2022.02.003"),
  },
  "schweizer-2001": {
    text: "Schweizer A. Biomechanical properties of the crimp grip position in rock climbers. J Biomech. 2001;34(2):217-223.",
    url: doi("10.1016/S0021-9290(00)00184-6"),
  },
  "schweizer-2012": {
    text: "Schweizer A. Sport climbing from a medical point of view. Swiss Med Wkly. 2012;142:w13688.",
    url: doi("10.4414/smw.2012.13688"),
  },
  "miro-2021": {
    text: "Miro PH, vanSonnenberg E, Sabb DM, Schöffl V. Finger flexor pulley injuries in rock climbers. Wilderness Environ Med. 2021;32(2):247-258.",
    url: doi("10.1016/j.wem.2021.01.011"),
  },
  "balas-2014": {
    text: "Baláš J, Panáčková M, Jandová S, et al. The effect of climbing ability and slope inclination on vertical foot loading. J Hum Kinet. 2014;44:75-81.",
    url: doi("10.2478/hukin-2014-0112"),
  },
  "bonelli-2024": {
    text: "Bonelli E, Rampichini S, Limonta E, Colombo A. Distribution of contact forces of a climber in typical rest positions. IEEE STAR. 2024:99-103.",
    url: doi("10.1109/star62027.2024.10635990"),
  },
  "bonelli-2026": {
    text: "Bonelli E, Rampichini S, Esposito F, Rossi G, Colombo A, Limonta E. Climber's muscle excitation and force distribution at different wall angles and body positions. Eur J Appl Physiol. 2026;126(5):2779-2793.",
    url: doi("10.1007/s00421-025-06047-y"),
  },
  "bmc-fingerboard": {
    text: "British Mountaineering Council. How to fingerboard.",
    url: "https://www.thebmc.co.uk/en/how-to-fingerboard",
  },
  "vigouroux-2006": {
    text: "Vigouroux L, Quaine F, Labarre-Vila A, Moutet F. Estimation of finger muscle tendon tensions and pulley forces during specific sport-climbing grip techniques. J Biomech. 2006;39(14):2583-2592.",
    url: doi("10.1016/j.jbiomech.2005.08.027"),
  },
  "oppelt-2013": {
    text: "Oppelt K. Einfluss der Fingerposition auf das Rupturverhalten des Ringbandsystems (Dissertation, FAU Erlangen-Nürnberg). 2013.",
    url: "https://nbn-resolving.org/urn:nbn:de:bvb:29-opus4-39476",
  },
  "zihlmann-2025": {
    text: "Zihlmann C, Ritsche P, Feldmann A, Reissner L, Keller M, Wolf P. Open hand vs. half-crimp: do climbers assume differences in their own maximal finger strength that do not exist? Current Issues in Sport Science. 2025;10(1):005.",
    url: doi("10.36950/2025.10ciss005"),
  },
  "baertschi-2023": {
    text: "Bärtschi N, Scheibler AG, Schweizer A. Palmar shift of the proximal interphalangeal joint in different grip positions. Wilderness Environ Med. 2023;34(4):451-456.",
    url: doi("10.1016/j.wem.2023.06.008"),
  },
  "quarmby-2023": {
    text: "Quarmby A, Zhang M, Geisler M, et al. Risk factors and injury prevention strategies for overuse injuries in adult climbers: a systematic review. Front Sports Act Living. 2023;5:1269870.",
    url: doi("10.3389/fspor.2023.1269870"),
  },
  "amca-2016": {
    text: "Amca AM, Arıtan S. Effect of hold sloper angle and hold depth on maximal finger force capacity of rock climbers. ISBS Conference Proceedings. 2015.",
    url: "https://ojs.ub.uni-konstanz.de/cpa/article/download/6511/5876",
  },
  "huang-2025": {
    text: "Huang Y, Li S, Peng Y, et al. Mechanics and muscular activity characteristics of the pinch grip across varying hold widths and climber skill levels. J Sports Sci. 2026;44(4):431-442.",
    url: doi("10.1080/02640414.2025.2585743"),
  },
  "amca-2012-chalk": {
    text: "Amca AM, Vigouroux L, Aritan S, Berton E. The effect of chalk on the finger-hold friction coefficient in rock climbing. Sports Biomech. 2012;11(4):473-479.",
    url: doi("10.1080/14763141.2012.724700"),
  },
  "li-2001": {
    text: "Li FX, Margetts S, Fowler I. Use of 'chalk' in rock climbing: sine qua non or myth? J Sports Sci. 2001;19(6):427-432.",
    url: doi("10.1080/026404101300149375"),
  },
  "clarke-2024": {
    text: "Clarke BP, Tomlinson K, Karunakaran A, et al. The effectiveness of chalk as a friction modifier for finger pad contact with rocks of varying roughness. Proc IMechE Part P. 2026;240(2):502-514.",
    url: doi("10.1177/17543371241272903"),
  },
  "sanchez-2012": {
    text: "Sanchez X, Lambert P, Jones G, Llewellyn DJ. Efficacy of pre-ascent climbing route visual inspection in indoor sport climbing. Scand J Med Sci Sports. 2012;22(1):67-72.",
    url: doi("10.1111/j.1600-0838.2010.01151.x"),
  },
  "seifert-2017": {
    text: "Seifert L, Cordier R, Orth D, Courtine Y, Croft JL. Role of route previewing strategies on climbing fluency and exploratory movements. PLoS One. 2017;12(4):e0176306.",
    url: doi("10.1371/journal.pone.0176306"),
  },
  "balas-2016": {
    text: "Baláš J, Michailov M, Giles D, Kodejška J, Panáčková M, Fryer S. Active recovery of the finger flexors enhances intermittent handgrip performance in rock climbers. Eur J Sport Sci. 2016;16(7):764-772.",
    url: doi("10.1080/17461391.2015.1119198"),
  },
  "green-2010": {
    text: "Green JG, Stannard SR. Active recovery strategies and handgrip performance in trained vs. untrained climbers. J Strength Cond Res. 2010;24(2):494-501.",
    url: doi("10.1519/JSC.0b013e3181c06af3"),
  },
  "lutter-2020": {
    text: "Lutter C, Tischer T, Cooper C, et al. Mechanisms of acute knee injuries in bouldering and rock climbing athletes. Am J Sports Med. 2020;48(3):730-738.",
    url: doi("10.1177/0363546519899931"),
  },
  "naturfreunde-technik": {
    text: "Naturfreunde Österreich. Spezielle Techniken.",
    url: "https://akademie.naturfreunde.at/unterlagen/uebungsleiter-sportklettern-indoor/klettertechnik/spezielle-techniken/",
  },
  "schoffl-heel-2016": {
    text: "Schöffl V, Lutter C, Popp D. The 'heel hook': a climbing-specific technique to injure the leg. Wilderness Environ Med. 2016;27(2):294-301.",
    url: doi("10.1016/j.wem.2015.12.007"),
  },
  "outdoor-vokabular": {
    text: "Redaktion klettern. Von Ägypter bis Zange: Kletter-Vokabular. outdoor-magazin. 2015.",
    url: "https://www.outdoor-magazin.com/klettern/kletter-vokabular/",
  },
  "gaspari-2024": {
    text: "Gáspari AF, Zaminiani MG, Vilarinho MC, et al. Recovery markers in elite climbers after the national boulder climbing championship. Front Sports Act Living. 2024;6:1251047.",
    url: doi("10.3389/fspor.2024.1251047"),
  },
  "saeterbakken-2024": {
    text: "Saeterbakken AH, Stien N, Pedersen H, et al. The connection between resistance training, climbing performance, and injury prevention. Sports Med Open. 2024;10:10.",
    url: doi("10.1186/s40798-024-00677-w"),
  },
  "sjoman-2023": {
    text: "Sjöman AE, Grønhaug G, Julin MV. A finger in the game: sport-specific finger strength training and onset of injury. Wilderness Environ Med. 2023;34(4):435-441.",
    url: doi("10.1016/j.wem.2023.06.004"),
  },
  "denhengst-2026": {
    text: "den Hengst S, Powis E, Cooper C, Diamond S, et al. Finger, hand and wrist injuries in climbers: insights from climber and provider surveys. BMJ Open Sport Exerc Med. 2026;12(2):e003239.",
    url: doi("10.1136/bmjsem-2026-003239"),
  },
  "bmc-campus": {
    text: "British Mountaineering Council. Campus boards: guidance on use (approved by the UIAA Medical Commission).",
    url: "https://thebmc.co.uk/en/campus-boards-guidance-on-use",
  },
  "uiaa-factsheet": {
    text: "UIAA Medical Commission. Factsheet on sport climbing.",
    url: "https://theuiaa.org/documents/safety/UIAA_Medical_SportClimbing.pdf",
  },
  "morrison-2007": {
    text: "Morrison AB, Schöffl VR. Physiological responses to rock climbing in young climbers. Br J Sports Med. 2007;41(12):852-861.",
    url: doi("10.1136/bjsm.2007.034827"),
  },
  "schoffl-2026": {
    text: "Schöffl VR, Heyer L, Klinder A, Iruretagoiena X, Lutter C. Training composition and finger injuries in sport climbing: a 6-year multicenter registry analysis of 488 climbers. Front Sports Act Living. 2026;8:1994765.",
    url: doi("10.3389/fspor.2026.1994765"),
  },
  "schoffl-2025": {
    text: "Schöffl VR, Schöffl I, Jones G, Klinder A, et al. Prospective analysis of injury demographics, distribution, severity and risk factors in adolescent climbers. BMJ Open Sport Exerc Med. 2025;11(1):e002212.",
    url: doi("10.1136/bmjsem-2024-002212"),
  },
  "climbing-topout": {
    text: "Flanagan D. Learn How to Topout Boulder Problems. Climbing. 2022.",
    url: "https://www.climbing.com/skills/learn-this-master-topouts",
  },
  "climbing-feet": {
    text: "Gresham N. Quit Floundering: Turn Your Feet Into Precision Instruments With These 10 Tips. Climbing. 2022.",
    url: "https://www.climbing.com/skills/quit-floundering-turn-your-feet-into-precision-instruments-with-these-10-tips",
  },
  "philly-lock": {
    text: "Rowland D. Locking Off: Misconceptions by Most Climbers. Philadelphia Rock Gyms. 2023.",
    url: "https://philarockgym.com/what-most-climbers-get-wrong-about-the-locking-off-technique/",
  },
  "dav-lexikon": {
    text: "Deutscher Alpenverein. Kletterlexikon. 2020.",
    url: "https://www.alpenverein.de/artikel/kletterlexikon_9a9773e0-caf1-4a5e-be25-8e11cc6e980c",
  },
  ...HOLDS_MORE_REFS,
  ...BALANCE_MORE_REFS,
  ...STEEP_MORE_REFS,
  ...DYNAMIC_REFS,
  ...BEYOND_REFS,
};
