import { ADULT_IDS, ALL_ITEMS, type Item } from "./content";
import { options, shuffle } from "./learn";
import type { SrsCard } from "./srs";
import { cardId, type Dir } from "./store";

export type SessionStep =
  | { t: "mc"; id: string; item: Item; dir: Dir; opts: Item[] }
  | { t: "shadow"; item: Item }
  | { t: "read"; id: string; item: Item; opts: Item[] };

/** Everything the learner has a flashcard for: the only items a quiz may offer as answers. */
export function taughtItems(cards: Record<string, unknown>, adult: boolean): Item[] {
  const ids = new Set(Object.keys(cards).map((id) => id.split(":")[0] ?? ""));
  return ALL_ITEMS.filter((i) => ids.has(i.id) && (adult || !ADULT_IDS.has(i.id)));
}

/** Two-minute session: up to 6 due cards, then one phrase to say aloud and one word to read without vowels (words only once some are learned). */
export function buildSession(cards: Record<string, SrsCard>, shadow: Record<string, number>, now: number, adult: boolean, r: () => number = Math.random): SessionStep[] | null {
  const taught = taughtItems(cards, true);
  const byId = new Map(taught.map((i) => [i.id, i]));
  const known = Object.entries(cards).flatMap(([id, c]) => {
    const [itemId = "", dir] = id.split(":");
    const item = byId.get(itemId);
    if (!item || (dir !== "he-es" && dir !== "es-he") || (!adult && ADULT_IDS.has(itemId))) return [];
    return [{ id, item, dir: dir as Dir, due: c.due }];
  });
  if (!known.length) return null;
  const due = known.filter((k) => k.due <= now).sort((a, b) => a.due - b.due);
  const picks = due.length ? due.slice(0, 6) : shuffle(known, r).slice(0, 4);
  const phrases = [...new Map(known.filter((k) => k.item.kind !== "letra").map((k) => [k.item.id, k.item])).values()];
  const answers = taughtItems(cards, adult);
  const mc = picks.map((k): SessionStep => ({ t: "mc", id: k.id, item: k.item, dir: k.dir, opts: options(k.item, answers, r) }));
  if (!phrases.length) return mc;
  const say = shuffle(phrases.filter((i) => (shadow[i.id] ?? 0) < 3), r)[0] ?? shuffle(phrases, r)[0]!;
  const read = shuffle(phrases.filter((i) => i.id !== say.id), r)[0] ?? say;
  return [...mc, { t: "shadow", item: say }, { t: "read", id: cardId(read.id, "he-es"), item: read, opts: options(read, answers, r) }];
}
