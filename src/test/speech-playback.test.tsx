import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LearnCard } from "@/components/exercises";
import { VoiceNotice } from "@/components/ui-bits";
import { LESSONS } from "@/lib/content";
import { installSpeechUnlock, NO_VOICE_EVENT, speak, voiceDiagnostics } from "@/lib/speech";

vi.mock("@/lib/store", () => ({ useStore: () => ({ settings: { niqqud: true } }), getState: () => ({ settings: { muted: true } }), actions: {} }));

function device(initial: { lang: string }[] = []) {
  const target = new EventTarget();
  const calls: string[] = [];
  const utterances: SpeechSynthesisUtterance[] = [];
  const synth = {
    paused: true,
    getVoices: vi.fn(() => initial),
    resume: vi.fn(() => { calls.push("resume"); synth.paused = false; }),
    cancel: vi.fn(() => { calls.push("cancel"); }),
    speak: vi.fn((u: SpeechSynthesisUtterance) => { calls.push("speak"); utterances.push(u); }),
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
  };
  vi.stubGlobal("speechSynthesis", synth);
  vi.stubGlobal("SpeechSynthesisUtterance", class {
    lang = ""; rate = 1; volume = 1; voice = null;
    constructor(public text: string) {}
  });
  return { synth, calls, utterances, target };
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("Hebrew playback on a user gesture", () => {
  it("unlocks on the first touch anywhere, resumes a pause, and does not repeat the warmup", () => {
    const { synth, utterances } = device();
    const remove = installSpeechUnlock();
    fireEvent.touchEnd(document.body);
    expect(synth.resume).toHaveBeenCalledOnce();
    expect(utterances).toHaveLength(1);
    expect(utterances[0]).toMatchObject({ volume: 0, lang: "he-IL" });
    fireEvent.click(document.body);
    expect(utterances).toHaveLength(1);
    remove();
  });

  it("speaks synchronously, selects Hebrew explicitly and cancels the queue before normal playback", () => {
    const he = { lang: "he-IL" };
    const { calls, utterances, synth } = device([{ lang: "es-ES" }, he]);
    expect(speak("שָׁלוֹם")).toBe(true);
    expect(calls).toEqual(["resume", "speak", "cancel", "speak"]);
    expect(utterances[1]).toMatchObject({ text: "שָׁלוֹם", voice: he, lang: "he-IL", rate: 0.85 });
    synth.paused = true;
    speak("בַּיִת");
    expect(calls.slice(-3)).toEqual(["resume", "cancel", "speak"]);
  });

  it("attempts he-IL with an empty voice list and selects a Hebrew voice once it arrives asynchronously", () => {
    const { synth, utterances, target } = device();
    const warning = vi.fn();
    window.addEventListener(NO_VOICE_EVENT, warning);
    expect(speak("בַּיִת")).toBe(true);
    expect(utterances[1]).toMatchObject({ text: "בַּיִת", lang: "he-IL", voice: null });
    expect(warning).toHaveBeenCalledOnce();
    const he = { lang: "he-IL" };
    synth.getVoices.mockReturnValue([{ lang: "en-US" }, he]);
    target.dispatchEvent(new Event("voiceschanged"));
    speak("שָׁלוֹם");
    expect(utterances[2]?.voice).toBe(he);
    expect(voiceDiagnostics()).toMatchObject({ count: 2, voice: he });
    window.removeEventListener(NO_VOICE_EVENT, warning);
  });

  it("keeps normal rate at 0.85 and makes Escuchar lento slower", () => {
    const { utterances } = device([{ lang: "he-IL" }]);
    render(<LearnCard item={LESSONS[0]!.items[0]!} onNext={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar lento" }));
    expect(utterances.at(-1)?.rate).toBe(0.65);
    fireEvent.click(screen.getByRole("button", { name: "Escuchar pronunciación" }));
    expect(utterances.at(-1)?.rate).toBe(0.85);
  });

  it("updates browser voice counts after voiceschanged and hides diagnostics once Hebrew is found", () => {
    vi.useFakeTimers();
    sessionStorage.clear();
    const { synth, target } = device();
    render(<VoiceNotice />);
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByText("Voces del navegador: 0 · Voz hebrea: no detectada.")).toBeInTheDocument();
    synth.getVoices.mockReturnValue([{ lang: "es-ES" }, { lang: "en-US" }]);
    act(() => target.dispatchEvent(new Event("voiceschanged")));
    expect(screen.getByText("Voces del navegador: 2 · Voz hebrea: no detectada.")).toBeInTheDocument();
    synth.getVoices.mockReturnValue([{ lang: "he-IL" }]);
    act(() => target.dispatchEvent(new Event("voiceschanged")));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});