import type { Bridge, Item, Lesson } from "./content";
import { options, rng, shuffle } from "./learn";

export type Step =
  | { t: "intro" }
  | { t: "bridge"; note: Bridge }
  | { t: "shadow"; item: Item }
  | { t: "fade"; item: Item }
  | { t: "read"; item: Item; opts: Item[] }
  | { t: "learn"; item: Item }
  | { t: "mc"; item: Item; dir: "he-es" | "es-he"; opts: Item[] }
  | { t: "type"; item: Item }
  | { t: "tiles"; item: Item; tiles: string[] };

/**
 * `taught` is what the learner already has flashcards for. Quiz answers come only from it and from
 * the items this lesson has introduced so far, so nobody answers by ruling out unknown words.
 */
export function buildSteps(lesson: Lesson, attempt: number, taught: Item[] = []): Step[] {
  const r = rng(lesson.id + attempt);
  const own = new Set(lesson.items.map((i) => i.id));
  const before = taught.filter((i) => !own.has(i.id));
  const steps: Step[] = [{ t: "intro" }, { t: "bridge", note: lesson.puente }];
  for (let i = 0; i < lesson.items.length; i += 4) {
    const chunk = lesson.items.slice(i, i + 4);
    const pool = [...before, ...lesson.items.slice(0, i + 4)];
    chunk.forEach((item) => {
      steps.push({ t: "learn", item });
      if (item.kind !== "letra") steps.push({ t: "shadow", item });
    });
    shuffle(chunk, r).forEach((item) => steps.push({ t: "mc", item, dir: "he-es", opts: options(item, pool, r) }));
  }
  const pool = [...before, ...lesson.items];
  const final: Step[] = [];
  // Half of the words come back without vowel marks, after a card that explains why.
  const words = lesson.items.filter((i) => i.kind !== "letra");
  const unvowelled = new Set(shuffle(words, r).slice(0, Math.ceil(words.length / 2)).map((i) => i.id));
  for (const item of lesson.items) {
    final.push({ t: "mc", item, dir: "es-he", opts: options(item, pool, r) });
    if (item.kind !== "letra") final.push({ t: "type", item });
    if (unvowelled.has(item.id)) final.push({ t: "read", item, opts: options(item, pool, r) });
    if (item.kind !== "letra" && item.he.split(" ").length > 1) final.push({ t: "tiles", item, tiles: shuffle(item.he.split(" "), r) });
  }
  const fade: Step[] = words[0] ? [{ t: "fade", item: words[0] }] : [];
  return [...steps, ...fade, ...shuffle(final, r)];
}
