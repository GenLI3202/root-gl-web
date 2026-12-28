/**
 * Riding against one's own last day: while one rides, the run is written down, and the same run
 * of the day before goes along as a faint pencil sketch. It starts with the rider, waits while
 * the rider is in a cave or has stopped the game, touches nobody and leaves no line.
 */
import { Body } from "../body/present";
import { RATE, Track, emptyGhost, readGhost, writeGhost } from "../sim/ghost";
import type { GhostBook } from "../sim/ghost";
import type { Mountain } from "../sim/mountain";
import { RUNS } from "../sim/prints";
import type { Ride } from "../sim/ride";
import { StanceRide } from "../sim/stance";
import { STEP } from "../sim/tuning";
import type { Mountainside } from "./scene";

/** Metres between two starts that are not the same one */
const ELSEWHERE = 40;

/** Where the last day is kept: in this browser only */
export interface Shelf {
  read(): string | null;
  write(value: string): void;
}

export class Shadow {
  private book: GhostBook;
  private today: (Track | null)[] = emptyGhost().runs;
  private run = 0;
  private clock = 0;
  private readonly body = new Body();
  private puppet: StanceRide | null = null;
  private matches = false;

  constructor(
    private readonly view: Mountainside,
    private readonly mountain: Mountain,
    private readonly shelf: Shelf,
  ) {
    this.book = readGhost(shelf.read());
  }

  get on(): boolean {
    return this.book.on;
  }

  /** Whether there is a last day at all */
  get known(): boolean {
    return this.book.runs.some((run) => run !== null);
  }

  /** The visitor wants to see it, or not */
  turn(on: boolean): void {
    // Another tab may have finished a day since
    this.book = { ...readGhost(this.shelf.read()), on };
    this.shelf.write(writeGhost(this.book));
  }

  /** A new morning: what was ridden so far stays yesterday's until this day is over. True when the
   *  sketch of oneself has been made just now */
  reset(): boolean {
    this.today = emptyGhost().runs;
    return this.known && this.view.expect();
  }

  /** `at`: where this run begins. A last day that began elsewhere on the mountain is no match for it */
  begin(run: number, at: { x: number; z: number } | null = null): void {
    this.run = run;
    const first = this.book.runs[run]?.at(0);
    this.matches = !at || (!!first && Math.hypot(first.x - at.x, first.z - at.z) < ELSEWHERE);
    this.clock = 0;
    this.today[run] = new Track();
    this.body.reset();
  }

  /** One step of the ride */
  step(ride: Ride): void {
    const track = this.today[this.run];
    if (track && this.clock * RATE >= track.count) track.add(ride, this.mountain);
    this.clock += STEP;
  }

  /** Time has run back by so many seconds: they were never ridden */
  rewind(seconds: number): void {
    this.clock = Math.max(0, this.clock - seconds);
    this.today[this.run]?.cut(this.clock);
  }

  /** At the lodge: seconds one was faster than the last time, less than 0 if slower */
  arrive(): number | null {
    const track = this.today[this.run];
    if (track) track.seconds = this.clock;
    const before = this.book.on && this.matches ? this.book.runs[this.run]?.seconds : null;
    return before ? before - this.clock : null;
  }

  /** The day is over: today is the last day now. A run one did not finish leaves the older one as
   *  it was, if that one is longer */
  keep(): void {
    const old = readGhost(this.shelf.read()).runs;
    const runs = Array.from({ length: RUNS }, (_, i) => {
      const [track, before] = [this.today[i], old[i]];
      if (!track || track.count <= RATE) return before;
      return track.seconds === null && before && before.count > track.count ? before : track;
    });
    this.book = { ...this.book, runs };
    this.shelf.write(writeGhost(this.book));
  }

  /** Draws it where it was at this second of the run, or not at all */
  show(dt: number, riding: boolean): void {
    const track = this.book.runs[this.run];
    const now = riding && this.book.on && this.matches ? (track?.at(this.clock) ?? null) : null;
    if (!track || !now) {
      this.view.sketch(null);
      return;
    }
    const ride = (this.puppet ??= new StanceRide(this.mountain));
    const { vx, vz, ax, az } = track.motion(this.clock);
    ride.switched = now.goofy;
    const y = this.mountain.height(now.x, now.z) + now.lift;
    const { x, z, yaw, edge, stands, drift, mode, t, tumble } = now;
    Object.assign(ride, { x, y, z, yaw, edge, drift, mode, t, tumble, vx, vz });
    const [cut, across, low] = stands;
    Object.assign(ride.stance, { cut, across, low });
    [ride.pushX, ride.pushZ, ride.time] = [ax, az, this.clock];
    this.view.sketch(this.body.figure(ride, edge, Math.max(dt, 1e-4)), x, y, z);
  }
}
