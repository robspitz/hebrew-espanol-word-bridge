import { describe, expect, it } from "vitest";
import { hideVowels, LESSONS, type Item } from "./content";
import { buildSteps } from "./lesson-steps";
import { accessTo } from "./path";
import { buildSession, taughtItems } from "./session";
import { newCard } from "./srs";

const lesson = (id: string) => LESSONS.find((l) => l.id === id)!;
const cardsFor = (items: Item[], due = 0) => Object.fromEntries(items.flatMap((i) => [[`${i.id}:he-es`, newCard(due)], [`${i.id}:es-he`, newCard(due)]]));

describe("«Sin vocales» on single letters", () => {
  it("keeps the dot that separates Bet/Vet, Kaf/Jaf and Pe/Fe", () => {
    expect(hideVowels("בּ")).toBe("בּ");
    expect(hideVowels("כּ")).toBe("כּ");
    expect(hideVowels("פּ")).toBe("פּ");
    expect(hideVowels("בּ")).not.toBe(hideVowels("ב"));
  });
  it("keeps the dot that separates Shin from Sin", () => {
    expect(hideVowels("שׁ")).not.toBe(hideVowels("שׂ"));
  });
  it("no letter of the alphabet lessons looks like another one without vowels", () => {
    const letters = LESSONS.flatMap((l) => l.items).filter((i) => i.kind === "letra");
    expect(new Set(letters.map((i) => hideVowels(i.he))).size).toBe(letters.length);
  });
  it("still hides every mark in words", () => {
    expect(hideVowels("בֹּקֶר טוֹב")).toBe("בקר טוב");
  });
});

describe("quiz options", () => {
  it("in a first lesson offer only the letters introduced so far", () => {
    const l = lesson("alefbet-1");
    const seen = new Set<string>();
    for (const step of buildSteps(l, 0, [])) {
      if (step.t === "learn") seen.add(step.item.id);
      if (step.t === "mc" || step.t === "read") {
        expect(step.opts).toHaveLength(4);
        for (const o of step.opts) expect(seen.has(o.id), `${o.es} offered before it was taught`).toBe(true);
      }
    }
  });
  it("in a later lesson add only what the learner already has cards for", () => {
    const taught = taughtItems(cardsFor(lesson("alefbet-1").items), false);
    const allowed = new Set([...taught, ...lesson("saludos").items].map((i) => i.id));
    for (const step of buildSteps(lesson("saludos"), 0, taught)) {
      if (step.t === "mc" || step.t === "read") for (const o of step.opts) expect(allowed.has(o.id)).toBe(true);
    }
  });
  it("in the two-minute session come only from learned cards", () => {
    const items = lesson("alefbet-1").items;
    const steps = buildSession(cardsFor(items), {}, 10, false)!;
    const allowed = new Set(items.map((i) => i.id));
    for (const s of steps) {
      expect(s.t).toBe("mc");
      if (s.t === "mc") for (const o of s.opts) expect(allowed.has(o.id)).toBe(true);
    }
  });
});

describe("lesson path", () => {
  it("opens lesson 1 and Saludos to a new learner, and nothing else", () => {
    const open = LESSONS.filter((l) => accessTo(l.id, [], false).state === "open").map((l) => l.id);
    expect(open).toEqual(["alefbet-1", "saludos"]);
  });
  it("keeps the suggested order for the rest", () => {
    expect(accessTo("alefbet-2", [], false)).toMatchObject({ state: "locked", after: { id: "alefbet-1" } });
    expect(accessTo("alefbet-2", ["alefbet-1"], false).state).toBe("open");
    expect(accessTo("pronombres", ["saludos"], false).state).toBe("open");
  });
  it("opens the slang lesson as soon as Palabrotas is switched on, and hides it otherwise", () => {
    expect(accessTo("jerga", [], true).state).toBe("open");
    expect(accessTo("jerga", [], false).state).toBe("hidden");
  });
});

describe("letter sounds for Spain", () => {
  it("explains Zain as a buzz, not as a Spanish z", () => {
    const zain = lesson("alefbet-1").items.find((i) => i.tr === "zain")!;
    expect(zain.es).not.toMatch(/z sonora/);
    expect(zain.note).toMatch(/zumbido: zzz/);
    expect(zain.note).toMatch(/«mismo»/);
  });
});
