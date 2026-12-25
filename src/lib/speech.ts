import { stripNiqqud } from "./content";
import { lev } from "./learn";
import { getState } from "./store";

export const NO_VOICE_EVENT = "gesher:no-voice";

/** Read again on every tap: Safari can populate this list after voiceschanged. */
export function voiceDiagnostics() {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  const voices = synth?.getVoices() ?? [];
  const voice = voices.find((v) => /^he(?:-|$)/i.test(v.lang))
    ?? voices.find((v) => /^iw(?:-|$)/i.test(v.lang));
  return { count: voices.length, voice, supported: !!synth };
}

const unlocked = new WeakSet<SpeechSynthesis>();
// Keep Safari's current utterance alive until it finishes.
let currentUtterance: SpeechSynthesisUtterance | null = null;

export function unlockSpeech() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const synth = window.speechSynthesis;
  if (synth.paused) synth.resume();
  if (unlocked.has(synth)) return;
  const warmup = new SpeechSynthesisUtterance(" ");
  warmup.lang = "he-IL";
  warmup.volume = 0;
  synth.speak(warmup);
  unlocked.add(synth);
}

/** Capture the gesture before button handlers, without timers or promises. */
export function installSpeechUnlock() {
  const unlock = () => {
    unlockSpeech();
    remove();
  };
  const remove = () => {
    document.removeEventListener("touchend", unlock, true);
    document.removeEventListener("click", unlock, true);
    document.removeEventListener("keydown", unlock, true);
  };
  document.addEventListener("touchend", unlock, true);
  document.addEventListener("click", unlock, true);
  document.addEventListener("keydown", unlock, true);
  return remove;
}

/**
 * Says Hebrew text with the device's Hebrew voice, a little slower than normal.
 * `byUser` marks a tap on a listen button: with no Hebrew voice, the page then explains the silence.
 */
export function speak(text: string, byUser = true, slow = false) {
  if (typeof window === "undefined") return false;
  const silent = () => { if (byUser) globalThis.dispatchEvent(new Event(NO_VOICE_EVENT)); };
  if (!window.speechSynthesis) { silent(); return false; }
  const synth = window.speechSynthesis;
  if (byUser) unlockSpeech();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "he-IL";
  u.rate = slow ? 0.65 : 0.85;
  const v = voiceDiagnostics().voice;
  if (v) u.voice = v;
  else silent();
  u.onerror = () => silent();
  const release = () => { if (currentUtterance === u) currentUtterance = null; };
  u.onend = release;
  // Never wait for voiceschanged here: speak must stay inside the tap handler.
  synth.cancel();
  if (synth.paused) synth.resume();
  currentUtterance = u;
  synth.speak(u);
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
