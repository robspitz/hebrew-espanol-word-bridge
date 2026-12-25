import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { hideVowels, LESSONS } from "@/lib/content";
import { en } from "@/lib/english";
import { installSpeechUnlock, NO_VOICE_EVENT, speak, voiceDiagnostics } from "@/lib/speech";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { GesherMark } from "./gesher-mark";

/** Hebrew text, right to left. `vowels` overrides the «Sin vocales» setting for this one word. */
export function He({ text, className, vowels }: { text: string; className?: string; vowels?: boolean | undefined }) {
  const { settings } = useStore();
  return (
    <span dir="rtl" lang="he" className={cn("font-hebrew", className)}>
      {(vowels ?? settings.niqqud) ? text : hideVowels(text)}
    </span>
  );
}

/**
 * English help: a smaller, muted line beneath the Spanish, only while «EN» is on.
 * `es` looks the translation up; `text` gives it directly for lines built from numbers.
 * `inherit` keeps the surrounding colour, for coloured buttons and panels.
 */
export function En({ es, text, inherit, className }: { es?: string | undefined; text?: string | undefined; inherit?: boolean; className?: string }) {
  const { settings } = useStore();
  const line = text ?? (es ? en(es) : undefined);
  if (!settings.english || !line) return null;
  return (
    <span lang="en" dir="ltr" data-en className={cn("block font-sans text-[max(0.72em,0.7rem)] font-normal normal-case not-italic leading-snug tracking-normal", inherit ? "opacity-75" : "text-muted-foreground", className)}>
      {line}
    </span>
  );
}

/** Spanish first, with its English help line beneath when «EN» is on. */
export function T({ es, text, inherit }: { es: string; text?: string | undefined; inherit?: boolean }) {
  return <>{es}<En es={es} text={text} {...(inherit ? { inherit } : {})} /></>;
}

/** Hebrew you can tap to hear. */
export function TapHe({ text, say, className, vowels }: { text: string; say?: string | undefined; className?: string; vowels?: boolean | undefined }) {
  return (
    <button type="button" onClick={() => speak(say ?? text)} aria-label={`Escuchar ${hideVowels(text)}`} className="rounded-2xl px-2 py-1 transition hover:bg-muted active:scale-95">
      <He text={text} className={className ?? ""} vowels={vowels} />
    </button>
  );
}

export function SpeakButton({ text, className }: { text: string; className?: string }) {
  return (
    <button
      type="button"
      aria-label="Escuchar pronunciación"
      onClick={(e) => { e.stopPropagation(); speak(text); }}
      className={cn("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition hover:scale-105 active:scale-95", className)}
    >
      <Volume2 className="h-5 w-5" />
    </button>
  );
}

export function BridgeArc({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 20" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
      <path d="M2 4h116M6 18C30 2 90 2 114 18M33 4v5M60 4v2M87 4v5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** «Gesher» reads left to right and «גשר» right to left beside the bridge mark. */
export function Logo({ large }: { large?: boolean }) {
  return (
    <span dir="ltr" className={cn("inline-flex", large ? "flex-col items-center gap-4 sm:flex-row sm:gap-5" : "items-center gap-2")}>
      <GesherMark
        animated={Boolean(large)}
        className={large ? "h-32 w-44 shrink-0 sm:h-36 sm:w-48" : "h-11 w-14 shrink-0"}
      />
      <span className={cn("flex items-baseline gap-2 leading-none", large ? "text-5xl sm:text-6xl" : "text-2xl")}>
        <span className="font-display">Gesher</span>
        <span aria-hidden="true" className={cn("self-center rounded-full bg-current opacity-60", large ? "h-2.5 w-2.5" : "h-1.5 w-1.5")} />
        <span dir="rtl" lang="he" className="font-hebrew font-bold">גשר</span>
      </span>
    </span>
  );
}

function Toggle({ label, on, onChange, title, name }: { label: string; on: boolean; onChange: (v: boolean) => void; title?: string; name?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      title={title}
      aria-label={name}
      className={cn("min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-medium transition", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}
    >
      {label}
    </button>
  );
}

/** null while the device is still listing its voices. */
function useHebrewVoice() {
  const [info, setInfo] = useState<{ has: boolean | null; count: number }>({ has: null, count: 0 });
  useEffect(() => {
    const removeUnlock = installSpeechUnlock();
    if (!window.speechSynthesis) { setInfo({ has: false, count: 0 }); return removeUnlock; }
    let ready = false;
    const check = () => {
      const { voice, count } = voiceDiagnostics();
      setInfo({ has: voice ? true : ready || count > 0 ? false : null, count });
    };
    const changed = () => { ready = true; check(); };
    window.speechSynthesis.addEventListener("voiceschanged", changed);
    window.addEventListener(NO_VOICE_EVENT, check);
    check();
    const t = window.setTimeout(changed, 2000);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", changed);
      window.removeEventListener(NO_VOICE_EVENT, check);
      window.clearTimeout(t);
      removeUnlock();
    };
  }, []);
  return info;
}

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-3xl px-4 pb-5 pt-2 text-center">
      <a
        href="https://robspitz.com"
        className="text-xs text-muted-foreground/70 underline-offset-4 transition-colors hover:text-muted-foreground hover:underline"
      >
        Built by Rob Spitz Labs
      </a>
    </footer>
  );
}

/** How to add a Hebrew voice, phone by phone. */
function VoiceHelp() {
  return (
    <ul className="mt-2 list-disc space-y-1 ps-5">
      <li><strong>iPhone o iPad:</strong> Ajustes &gt; Accesibilidad &gt; Contenido leído &gt; Voces &gt; Hebreo, y descarga una voz.</li>
      <li><strong>Android:</strong> Ajustes &gt; Accesibilidad &gt; Síntesis de voz (o «Salida de texto a voz») &gt; ajustes del motor de Google &gt; Instalar datos de voz &gt; Hebreo. Los nombres cambian un poco según el móvil.</li>
      <li>Después cierra Gesher y vuelve a abrirlo.</li>
    </ul>
  );
}

const SLANG_ID = LESSONS.find((l) => l.adult)?.id;

const VOICE_DISMISSED_KEY = "gesher:voice-notice-dismissed";
// Fallback for browsers that disallow session storage; survives question/page remounts.
let voiceNoticeDismissed = false;

export function VoiceNotice() {
  const { has: voice, count } = useHebrewVoice();
  const [dismissed, setDismissed] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    let saved = voiceNoticeDismissed;
    try { saved ||= sessionStorage.getItem(VOICE_DISMISSED_KEY) === "1"; } catch { /* private browsing */ }
    setDismissed(saved);
    // An explicit listen tap still explains silence, but never opens the large instructions automatically.
    const explain = () => setRequested(true);
    window.addEventListener(NO_VOICE_EVENT, explain);
    return () => window.removeEventListener(NO_VOICE_EVENT, explain);
  }, []);
  const dismiss = () => {
    voiceNoticeDismissed = true;
    try { sessionStorage.setItem(VOICE_DISMISSED_KEY, "1"); } catch { /* use in-memory fallback */ }
    setDismissed(true);
    setRequested(false);
    setExpanded(false);
  };
  if (voice === true || (voice !== false && !requested) || (dismissed && !requested)) return null;
  return (
    <div role="status" aria-label="Aviso de voz en hebreo" className="mb-4 rounded-xl bg-accent/50 px-2 text-xs text-accent-foreground sm:text-sm">
      <div className="flex min-h-11 items-center gap-1">
        <span className="min-w-0 flex-1">Sin voz en hebreo.</span>
        <button type="button" aria-expanded={expanded} aria-controls="hebrew-voice-help" onClick={() => setExpanded((v) => !v)} className="min-h-11 shrink-0 px-1 font-semibold underline underline-offset-2">Cómo instalarla</button>
        <button type="button" aria-label="Cerrar aviso de audio" onClick={dismiss} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"><X className="h-4 w-4" /></button>
      </div>
      <p className="pb-2 text-[10px] opacity-75">Voces del navegador: {count} · Voz hebrea: no detectada.</p>
      {expanded && <div id="hebrew-voice-help" className="px-2 pb-3"><VoiceHelp /></div>}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const s = useStore();
  const muted = s.settings.muted;
  const navigate = useNavigate();
  const onHome = useLocation({ select: (l) => l.pathname === "/" });
  // Switching the slang on from the path opens its lesson straight away.
  const setSwearing = (on: boolean) => {
    actions.setSetting("swearing", on);
    if (on && onHome && SLANG_ID) void navigate({ to: "/leccion/$id", params: { id: SLANG_ID } });
  };
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="top-0 sm:sticky z-10 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <Link to="/" aria-label="Gesher, inicio" className="text-primary"><Logo /></Link>
          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? "Activar el audio automático" : "Silenciar el audio automático"}
            title={muted ? "Audio automático apagado" : "Audio automático encendido"}
            onClick={() => actions.setSetting("muted", !muted)}
            className={cn("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition sm:order-3", muted ? "border-border bg-card text-muted-foreground" : "border-primary bg-primary text-primary-foreground")}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <div className="flex w-full items-center gap-2 overflow-x-auto sm:order-2 sm:ms-auto sm:w-auto">
            <Toggle label="Sin vocales" on={!s.settings.niqqud} onChange={(v) => actions.setSetting("niqqud", !v)} />
            <Toggle label="Pronunciación" on={s.settings.translit} onChange={(v) => actions.setSetting("translit", v)} />
            <Toggle label="🌶️ Palabrotas" on={s.settings.swearing} onChange={setSwearing} />
            <Toggle label="EN" name="EN: ayuda en inglés" title="Muestra una ayuda en inglés, más pequeña, debajo del español" on={s.settings.english} onChange={(v) => actions.setSetting("english", v)} />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <VoiceNotice />
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}
