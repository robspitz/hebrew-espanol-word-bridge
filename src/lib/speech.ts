import { stripNiqqud } from "./content";
import { lev } from "./learn";
import { getState } from "./store";

export const NO_VOICE_EVENT = "gesher:no-voice";

/**
 * Says Hebrew text with the device's Hebrew voice, a little slower than normal.
 * `byUser` marks a tap on a listen button: with no Hebrew voice, the page then explains the silence.
 */
export function speak(text: string, byUser = true) {
  if (typeof window === "undefined") return false;
  const silent = () => { if (byUser) globalThis.dispatchEvent(new Event(NO_VOICE_EVENT)); };
  if (!("speechSynthesis" in window)) { silent(); return false; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "he-IL";
  u.rate = 0.85;
  const v = speechSynthesis.getVoices().find((v) => /^(he|iw)/i.test(v.lang));
  if (v) u.voice = v;
  else silent();
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

/** Audio that plays by itself when a card appears; silenced by the header toggle. */
export function autoSpeak(text: string) {
  if (!getState().settings.muted) speak(text, false);
}

const FINALS: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
export const normHe = (s: string) =>
  stripNiqqud(s).replace(/\u05BE/g, " ").replace(/[^\u05D0-\u05EA ]/g, "").replace(/[ךםןףץ]/g, (c) => FINALS[c] ?? c).replace(/\s+/g, " ").trim();

const sim = (a: string, b: string) => (!a || !b ? 0 : 1 - lev(a, b) / Math.max(a.length, b.length));
// Recognisers write extra ו/י where vowel marks would be ("בוקר" for "בֹּקֶר"), so compare the consonant skeleton too.
const skeleton = (s: string) => s.replace(/[וי]/g, "");

export function similarity(heard: string, target: string) {
  const a = normHe(heard), b = normHe(target);
  return Math.max(sim(a, b), sim(skeleton(a), skeleton(b)));
}

export type Verdict = "perfecto" | "casi" | "otra";
export function judge(heard: string, target: string): Verdict {
  const s = similarity(heard, target);
  return s >= 0.8 ? "perfecto" : s >= 0.5 ? "casi" : "otra";
}

type RecEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
export type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: RecEvent) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start(): void; abort(): void;
};
export function recognitionCtor(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
export const canRecord = () =>
  typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
