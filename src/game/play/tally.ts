/**
 * The count of the round: a throw that went in is one point and one line in the browser's store,
 * once per throw, and a rewind to before it takes it all back.
 */
import type { PlaceId } from "./places";
import { appendShot, browserStore, removeShot, type ShotKind } from "./records";
import type { Shot } from "./shot";
import type { TimedGame } from "./timed";
import type { UndoLog } from "./undo";
import type { Universe } from "./universes";

/** What the game lets the count reach. */
export interface TallyHost {
  readonly timed: Pick<TimedGame, "score" | "takeBack" | "round">;
  readonly skills: {
    /** Pays the ink of a basket thrown from `distance` away; the ink paid. */
    madeShot(distance: number): number;
    takeBack(ink: number): void;
  };
  readonly baskets: Pick<UndoLog, "add">;
  setScore(score: number): void;
  /** Calls out a three. */
  popThree(): void;
  /** The stars of the Dipper lit now, and lighting them as they were. */
  starsLit(): number;
  restoreStars(lit: number): void;
  /** The ball in the air is `shot` again: let run, it goes in and is printed once more. */
  again(shot: Shot): void;
  /** Takes `panel` off the page: true when it was there. */
  removePanel(panel: HTMLCanvasElement): boolean;
  played(kind: "boom" | "swish"): void;
}

/** Where a basket is counted: the step, the ball that went in and the universe thrown in. */
export interface CountedAt {
  step: number;
  body: number;
  universe: Universe;
}

export class Tally {
  score = 0;
  /** How many of them were dunks. */
  dunks = 0;
  /** Alley-oops put in. */
  oops = 0;
  /** Which hoop the last made shot went through. */
  lastHoop: "" | "sun" | PlaceId = "";
  /** The body of the last ball that went in (0: none yet). */
  lastMade = 0;
  /** A ball went into the Dipper: its stars light once the picture of the basket is over. */
  dipperDue = false;
  /** Panels printed on the page this round. */
  panels = 0;

  /** A throw went in: one point, one line in the browser's store, once per throw. */
  count(shot: Shot | null, at: CountedAt, host: TallyHost): void {
    if (shot?.counted) return;
    if (shot) shot.counted = true;
    const kind = shot?.kind ?? "swish";
    const lastHoop = this.lastHoop;
    this.lastHoop = shot?.place?.id ?? "sun";
    const starsLit = host.starsLit();
    if (shot?.place?.id === "dipper") this.dipperDue = true;
    if (shot?.three) host.popThree();
    const before = { made: this.lastMade, hoop: lastHoop };
    this.lastMade = at.body;
    this.score += 1;
    if (shot?.oopAt) this.oops += 1;
    const how: ShotKind = shot?.oopAt ? "alleyoop" : (shot?.place?.record ?? (kind === "boom" ? "dunk" : "swish"));
    const dunk = how === "dunk" ? 1 : 0;
    this.dunks += dunk;
    // The game the basket counts in, or 0: a rewind takes it back from that game only
    const round = host.timed.score(how, shot?.releaseStep) ? host.timed.round : 0;
    host.setScore(this.score);
    // A made shot pays ink, a long one twice as much
    let ink = 0;
    if (shot) {
      const from = shot.points;
      const to = shot.crossAt;
      ink = host.skills.madeShot(Math.hypot(from[0] - to.x, from[1] - to.y, from[2] - to.z));
    }
    const store = browserStore();
    const stamp = Date.now();
    // A rewind to before this moment takes the basket back: thrown again, it counts once
    host.baskets.add(at.step, () => {
      this.score -= 1;
      this.dunks -= dunk;
      if (shot?.oopAt) this.oops -= 1;
      if (round > 0) host.timed.takeBack(how, round);
      host.setScore(this.score);
      host.skills.takeBack(ink);
      if (store) removeShot(store, stamp);
      this.lastMade = before.made;
      this.lastHoop = before.hoop;
      if (!shot) return;
      // The stars this basket lit go back to how they were
      if (shot.place?.id === "dipper") {
        this.dipperDue = false;
        host.restoreStars(starsLit);
      }
      // The ball in the air is this throw again: let run, it goes in and is printed once more
      host.again(shot);
      shot.counted = false;
      shot.shown = false;
      if (shot.panel && host.removePanel(shot.panel)) {
        shot.panel = undefined;
        this.panels -= 1;
      } else if (shot.panel) {
        // Its page was kept in the meantime and keeps the picture
        shot.kept = true;
      }
    });
    if (store) {
      appendShot(
        store,
        {
          kind: how,
          // The universe of the hoop: a throw through the door lands in the one beyond it
          universe: shot?.place?.universe ?? at.universe,
          body: at.body,
        },
        stamp,
      );
    }
    host.played(kind === "boom" ? "boom" : "swish");
  }
}
