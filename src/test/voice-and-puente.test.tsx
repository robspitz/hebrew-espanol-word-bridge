import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BridgeCard } from "@/components/exercises";
import { VoiceNotice } from "@/components/ui-bits";
import { LESSONS } from "@/lib/content";
import { NO_VOICE_EVENT } from "@/lib/speech";

vi.mock("@/lib/store", () => ({ useStore: () => ({ settings: { niqqud: false } }), actions: {}, getState: () => ({ settings: { muted: true } }) }));

afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

it("keeps full vowels and dagesh in the first Puente even with Sin vocales on", () => {
  render(<BridgeCard note={LESSONS[0]!.puente} onNext={() => {}} />);
  expect(screen.getByText("בַּיִת")).toHaveAttribute("dir", "rtl");
  expect(screen.getByText("חַם")).toBeInTheDocument();
  expect(screen.queryByText("בית")).not.toBeInTheDocument();
});

it("keeps all marks for a vowel-teaching card, but ordinary cards still honor Sin vocales", () => {
  const { rerender } = render(<BridgeCard note={{ ...LESSONS[1]!.puente, ex: [{ he: "בַּיִת", tr: "báyit", es: "casa" }] }} onNext={() => {}} />);
  expect(screen.getByText("בַּיִת")).toBeInTheDocument();
  rerender(<BridgeCard note={{ title: "Otro puente", body: "Una explicación", ex: [{ he: "בַּיִת", tr: "báyit", es: "casa" }] }} onNext={() => {}} />);
  expect(screen.getByText("בית")).toBeInTheDocument();
});

describe("compact voice notice", () => {
  beforeEach(() => { vi.useFakeTimers(); sessionStorage.clear(); });
  const voices = (hasHebrew = false) => {
    const target = new EventTarget();
    const getVoices = vi.fn(() => hasHebrew ? [{ lang: "he-IL" }] : []);
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
    vi.stubGlobal("speechSynthesis", { getVoices, speak: vi.fn(), cancel: vi.fn(), resume: vi.fn(), paused: false, addEventListener: target.addEventListener.bind(target), removeEventListener: target.removeEventListener.bind(target) });
    return { getVoices, target };
  };
  it("never displays the warning when a Hebrew voice is available", () => {
    voices(true);
    render(<VoiceNotice />);
    act(() => { window.dispatchEvent(new Event(NO_VOICE_EVENT)); vi.advanceTimersByTime(2100); });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("starts compact and expands instructions only on tap", () => {
    voices(); render(<VoiceNotice />);
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByText("Sin voz en hebreo.")).toBeInTheDocument();
    expect(screen.queryByText("iPhone o iPad:")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cómo instalarla" }));
    expect(screen.getByText("iPhone o iPad:")).toBeInTheDocument();
    expect(screen.getByText("Android:")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cómo instalarla" })).toHaveAttribute("aria-expanded", "true");
  });
  it("removes the warning if a Hebrew voice becomes available", () => {
    const { getVoices, target } = voices(); render(<VoiceNotice />);
    act(() => vi.advanceTimersByTime(2100));
    getVoices.mockReturnValue([{ lang: "he-IL" }]);
    act(() => target.dispatchEvent(new Event("voiceschanged")));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("remembers X dismissal across remounts; an explicit silent listen tap can request compact help", () => {
    voices(); const { unmount } = render(<VoiceNotice />);
    act(() => vi.advanceTimersByTime(2100));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar aviso de audio" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(sessionStorage.getItem("gesher:voice-notice-dismissed")).toBe("1");
    unmount(); render(<VoiceNotice />);
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    act(() => window.dispatchEvent(new Event(NO_VOICE_EVENT)));
    expect(screen.getByText("Sin voz en hebreo.")).toBeInTheDocument();
    expect(screen.queryByText("iPhone o iPad:")).not.toBeInTheDocument();
  });
});
