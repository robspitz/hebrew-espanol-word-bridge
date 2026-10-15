import type { Item } from "./content";

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "he-IL";
  u.rate = 0.8;
  const v = speechSynthesis.getVoices().find((v) => /^(he|iw)/i.test(v.lang));
  if (v) u.voice = v;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

export function rng(seed: string) {
  let h = 1779033703;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], r: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function options(item: Item, pool: Item[], r: () => number = Math.random): Item[] {
  const same = pool.filter((p) => p.id !== item.id && p.kind === item.kind && p.es !== item.es);
  const others = same.length >= 3 ? same : pool.filter((p) => p.id !== item.id);
  return shuffle([item, ...shuffle(others, r).slice(0, 3)], r);
}

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\([^)]*\)/g, "").replace(/[¿?¡!.,;:«»"]/g, "").replace(/\s+/g, " ").trim();
const normKeepAccents = (s: string) =>
  s.toLowerCase().replace(/\([^)]*\)/g, "").replace(/[¿?¡!.,;:«»"]/g, "").replace(/\s+/g, " ").trim();

function lev(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length]![b.length]!;
}

/** Checks a typed Spanish answer. Returns ok + a Spanish-spelling tip when accents or a letter were off. */
export function checkSpanish(input: string, expected: string): { ok: boolean; tip?: string | undefined } {
  const alts = expected.split("/").map((s) => s.trim()).flatMap((s) => [s, s.replace(/^(un|una|el|la) /, "")]);
  const n = norm(input);
  for (const alt of alts) {
    const target = norm(alt);
    if (!target) continue;
    if (n === target || n.replace(/^(un|una|el|la|yo) /, "") === target.replace(/^(un|una|el|la|yo) /, "")) {
      const exact = normKeepAccents(input) === normKeepAccents(alt);
      return { ok: true, tip: exact ? undefined : `Ojo con la ortografía: «${alt.replace(/\s*\([^)]*\)/g, "")}»` };
    }
    if (target.length > 5 && lev(n, target) <= 1) return { ok: true, tip: `Casi perfecto. Se escribe «${alt.replace(/\s*\([^)]*\)/g, "")}»` };
  }
  return { ok: false };
}
