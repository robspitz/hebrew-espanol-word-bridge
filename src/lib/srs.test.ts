import { describe, it, expect } from "vitest";
import { newCard, schedule, DAY, MIN } from "./srs";

const now = 1_000_000;
describe("spaced review", () => {
  it("a missed card comes back in 10 minutes", () => {
    expect(schedule(newCard(now), 0, now).due).toBe(now + 10 * MIN);
  });
  it("first correct answer comes back in 1 day", () => {
    expect(schedule(newCard(now), 2, now).due).toBe(now + DAY);
  });
  it("intervals grow: 1, 6, then 15 days", () => {
    let c = schedule(newCard(now), 2, now);
    c = schedule(c, 2, now);
    expect(c.interval).toBe(6);
    c = schedule(c, 2, now);
    expect(c.interval).toBe(15);
  });
});
