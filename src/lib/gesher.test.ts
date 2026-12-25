import { describe, it, expect } from "vitest";
import { ALL_ITEMS, LESSONS } from "./content";
import { highlightRoot, rootKey, ROOTS } from "./roots";
import { buildSession } from "./session";
import { judge } from "./speech";
import { newCard } from "./srs";
import { fluentCount } from "./store";

describe("speaking feedback", () => {
  it("says ¡Perfecto! when the phrase was heard, even written without vowel marks or with extra vowel letters", () => {
    expect(judge("בוקר טוב", "בֹּקֶר טוֹב")).toBe("perfecto");
    expect(judge("שלום", "שָׁלוֹם")).toBe("perfecto");
  });
  it("says ¡Casi! when part of the phrase was heard", () => {
    expect(judge("אני רוצה", "אֲנִי רוֹצֶה קָפֶה")).toBe("casi");
  });
  it("asks to try again when something else was heard", () => {
    expect(judge("תודה", "לַיְלָה טוֹב")).toBe("otra");
    expect(judge("", "שָׁלוֹם")).toBe("otra");
  });
});

describe("confidence stat", () => {
  it("counts only phrases said well 3 or more times", () => {
    expect(fluentCount({ a: 3, b: 2, c: 7, d: 0 })).toBe(2);
  });
});

describe("roots", () => {
  it("every root belongs to a word in the lessons", () => {
    const keys = new Set(ALL_ITEMS.map((i) => rootKey(i.he)));
    for (const k of Object.keys(ROOTS)) expect(keys.has(k), k).toBe(true);
  });
  it("highlights the root letters in the word that carries them", () => {
    const words = highlightRoot("הִיא אוֹכֶלֶת לֶחֶם", "אכל");
    expect(words.map((w) => w.filter((c) => c.hit).map((c) => c.ch).join(""))).toEqual(["", "אכל", ""]);
    expect(highlightRoot("מָה שְׁלוֹמְךָ?", "שלם")[1]?.filter((c) => c.hit).map((c) => c.ch).join("")).toBe("שלמ");
  });
});

describe("bridge notes", () => {
  it("every lesson has one", () => {
    for (const l of LESSONS) expect(l.puente.body.length, l.id).toBeGreaterThan(40);
  });
});

describe("two-minute session", () => {
  const now = 1_000_000;
  const cards = Object.fromEntries(["s0", "s1", "s2", "s3", "s4"].flatMap((id) => [[`${id}:he-es`, newCard(now - 1)], [`${id}:es-he`, newCard(now - 1)]]));
  it("mixes at most 6 due cards with one phrase to say and one word to read", () => {
    const steps = buildSession(cards, {}, now, false)!;
    expect(steps.filter((s) => s.t === "mc")).toHaveLength(6);
    expect(steps.filter((s) => s.t === "shadow")).toHaveLength(1);
    expect(steps.filter((s) => s.t === "read")).toHaveLength(1);
  });
  it("needs at least one learned card", () => {
    expect(buildSession({}, {}, now, false)).toBeNull();
  });
  it("keeps slang available for review and shadowing with its existing toggle enabled", () => {
    const slang = LESSONS.find((l) => l.id === "jerga")!;
    const saved = Object.fromEntries(slang.items.map((i) => [`${i.id}:he-es`, newCard(now - 1)]));
    const steps = buildSession(saved, {}, now, true, () => 0.5)!;
    expect(steps.filter((s) => s.t === "mc")).toHaveLength(6);
    expect(steps.find((s) => s.t === "shadow")?.item.id).toMatch(/^j/);
    expect(buildSession(saved, {}, now, false)).toBeNull();
    expect(Object.keys(saved)).toHaveLength(7);
  });
});
