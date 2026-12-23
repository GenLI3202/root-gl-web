/**
 * Watches play for the cards: each basket for the facts that make one, and every frame for a row
 * of bounces or a timed game going well. A card made is kept, called out under the score, and
 * its seal goes on the page of the round.
 */
import { gravitySign } from "../sim/flight";
import { DT } from "../sim/system";
import type { Vec3 } from "../sim/types";
import {
  allNine,
  CARD_SEALS,
  type CardId,
  cardsOfBasket,
  cardsOfMoment,
  passesPlanet,
  STRING_ROW,
  TIMED_COUNT,
} from "./cards";
import type { GameParts, Moment } from "./context";
import { browserStore, readShots } from "./records";
import type { Shot } from "./shot";

/** What watching for the cards needs of the game that is not one of its parts. */
export interface CardWatchHost {
  /** How fast time runs at `at` in the ink pool: 1 far from the black hole. */
  holeTimeFrom(at: Vec3): number;
}

export class CardWatch {
  private readonly release: Vec3 = { x: 0, y: 0, z: 0 };

  constructor(
    private readonly p: GameParts,
    private readonly now: Moment,
    private readonly host: CardWatchHost,
  ) {}

  /** A basket counted, `shot` (null for one the world counted alone) with ball `body`. */
  basket(shot: Shot | null, body: number): void {
    const place = shot?.place?.id ?? null;
    let flyby = false;
    let holeTime: number | null = null;
    if (shot) {
      const own = place === null;
      if (own && this.now.universe === "home") {
        flyby = passesPlanet(shot.points, shot.count, shot.stride, shot.releaseStep * DT, shot.crossStep * DT, body);
      }
      if (own && this.now.universe === "ink") {
        this.release.x = shot.points[0];
        this.release.y = shot.points[1];
        this.release.z = shot.points[2];
        holeTime = this.host.holeTimeFrom(this.release);
      }
    }
    const world = this.p.world;
    const made = cardsOfBasket({
      place,
      body,
      three: shot?.three ?? false,
      oop: Boolean(shot?.oopAt),
      flipped: gravitySign(world.hoop, shot?.crossStep ?? world.state.step) < 0,
      holeTime,
      flyby,
    });
    const store = browserStore();
    if (store && allNine(readShots(store))) made.push("nine");
    this.earn(made);
  }

  /** Every frame of play: a row of bounces on a string, a timed game going well. */
  frame(): void {
    const combo = this.p.skills.dribble.combo;
    const timed = this.p.timed.running ? this.p.timed.made : 0;
    if (combo < STRING_ROW && timed < TIMED_COUNT) return;
    this.earn(cardsOfMoment(combo, timed));
  }

  private earn(ids: readonly CardId[]): void {
    if (ids.length === 0) return;
    const text = this.p.options.text;
    for (const id of this.p.cards.earn(ids, Date.now())) {
      this.p.hud.showCard(CARD_SEALS[id], text.cardMade, text.cards[id][0]);
    }
  }
}
