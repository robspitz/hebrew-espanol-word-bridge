import { useSyncExternalStore } from "react";
import { newCard, schedule, type Grade, type SrsCard } from "./srs";

export type Dir = "he-es" | "es-he";
export type Settings = { niqqud: boolean; translit: boolean; swearing: boolean; muted: boolean; /** English help beneath the Spanish. */ english: boolean };
export type State = {
  completed: string[];
  cards: Record<string, SrsCard>;
  settings: Settings;
  xp: number;
  streak: { count: number; last: string | null };
  /** How many times each phrase was said aloud successfully. */
  shadow: Record<string, number>;
};

const KEY = "ivrit-es-v1";
const DEFAULT: State = { completed: [], cards: {}, settings: { niqqud: true, translit: true, swearing: false, muted: false, english: false }, xp: 0, streak: { count: 0, last: null }, shadow: {} };

let state: State = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<State>;
      state = { ...DEFAULT, ...saved, settings: { ...DEFAULT.settings, ...saved.settings }, shadow: saved.shadow ?? {} };
    }
  } catch { /* ignore */ }
}

function set(fn: (s: State) => State) {
  load();
  state = fn(state);
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function useStore() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => { load(); return state; },
    () => DEFAULT,
  );
}

export function getState() { load(); return state; }

/** Phrases said aloud successfully three or more times. */
export const fluentCount = (shadow: Record<string, number>) => Object.values(shadow).filter((n) => n >= 3).length;

export const cardId = (itemId: string, dir: Dir) => `${itemId}:${dir}`;

export const actions = {
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
    set((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
  },
  grade(id: string, g: Grade) {
    const now = Date.now();
    set((s) => ({ ...s, xp: s.xp + (g > 0 ? 5 : 1), cards: { ...s.cards, [id]: schedule(s.cards[id] ?? newCard(now), g, now) } }));
    touchStreak();
  },
  finishLesson(lessonId: string, results: Record<string, Grade>, xp: number) {
    const now = Date.now();
    set((s) => {
      const cards = { ...s.cards };
      for (const [id, g] of Object.entries(results)) {
        const c = cards[id];
        if (!c || c.due <= now) cards[id] = schedule(c ?? newCard(now), g, now);
      }
      return { ...s, cards, xp: s.xp + xp, completed: s.completed.includes(lessonId) ? s.completed : [...s.completed, lessonId] };
    });
    touchStreak();
  },
  shadowOk(itemId: string) {
    set((s) => ({ ...s, xp: s.xp + 5, shadow: { ...s.shadow, [itemId]: (s.shadow[itemId] ?? 0) + 1 } }));
    touchStreak();
  },
  touch() { touchStreak(); },
  reset() { set(() => DEFAULT); },
};

function touchStreak() {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86_400_000).toDateString();
  set((s) => {
    if (s.streak.last === today) return s;
    return { ...s, streak: { last: today, count: s.streak.last === yesterday ? s.streak.count + 1 : 1 } };
  });
}
