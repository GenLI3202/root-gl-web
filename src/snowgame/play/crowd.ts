/** The other people on the pistes, as they are drawn: each has a body that remembers how it moved. */
import { Body } from "../body/present";
import type { Person } from "../sim/people";
import type { Ride } from "../sim/ride";
import type { Mountainside } from "./scene";

export class Crowd {
  private readonly bodies = new Map<Ride, Body>();

  clear(): void {
    this.bodies.clear();
  }

  show(people: { all: readonly Pick<Person, "ride" | "look" | "awake">[] }, view: Mountainside, dt: number): void {
    for (const { ride, awake, look } of people.all) {
      if (!awake) continue;
      let body = this.bodies.get(ride);
      if (!body) this.bodies.set(ride, (body = new Body()));
      view.other(body.figure(ride, 0, dt), ride, look);
    }
  }
}
