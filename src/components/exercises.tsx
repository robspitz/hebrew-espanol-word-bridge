import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Mic, Square } from "lucide-react";
import type { Bridge, Item } from "@/lib/content";
import { checkSpanish } from "@/lib/learn";
import { highlightRoot, rootFor } from "@/lib/roots";
import { autoSpeak, canRecord, judge, recognitionCtor, similarity, speak, type Rec, type Verdict } from "@/lib/speech";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BridgeArc, He, SpeakButton, TapHe } from "./ui-bits";

export type Feedback = { ok: boolean; tip?: string | undefined } | null;
const said = (item: Item) => item.say ?? item.he;
const primaryBtn = "w-full rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground";

export function FeedbackBar({ fb, item, onNext }: { fb: Feedback; item: Item; onNext: () => void }) {
  if (!fb) return null;
  return (
    <div role="status" className={cn("mt-6 rounded-2xl p-4", fb.ok ? "bg-success/15" : "bg-destructive/10")}>
      <p className={cn("font-display text-lg", fb.ok ? "text-success" : "text-destructive")}>
        {fb.ok ? "¡Correcto!" : "Respuesta correcta:"}
      </p>
      {!fb.ok && (
        <p className="mt-1 flex flex-wrap items-center gap-2 text-foreground">
          <He text={item.he} className="text-xl" /> — {item.es} <SpeakButton text={said(item)} />
        </p>
      )}
      {fb.tip && <p className="mt-1 text-sm text-muted-foreground">{fb.tip}</p>}
      <button autoFocus onClick={onNext} className={cn(primaryBtn, "mt-3")}>Continuar</button>
    </div>
  );
}

function Prompt({ item, dir, reading, reveal }: { item: Item; dir: "he-es" | "es-he"; reading?: boolean | undefined; reveal?: boolean | undefined }) {
  const { settings } = useStore();
  const [peek, setPeek] = useState(false);
  const text = said(item);
  useEffect(() => { if (dir === "he-es" && !reading) autoSpeak(text); }, [text, dir, reading]);
  if (dir === "es-he") return <p className="text-center font-display text-3xl text-foreground">{item.es}</p>;
  const open = peek || !!reveal;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <TapHe text={item.he} say={text} className="text-5xl text-foreground" vowels={reading ? open : undefined} />
        <SpeakButton text={text} />
      </div>
      {settings.translit && item.kind !== "letra" && (!reading || open) && <p className="text-sm italic text-muted-foreground">{item.tr}</p>}
      {reading && !open && (
        <button type="button" onClick={() => setPeek(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground">
          <Eye className="h-4 w-4" /> Ver vocales
        </button>
      )}
    </div>
  );
}

export function RootChip({ item }: { item: Item }) {
  const root = rootFor(item);
  if (!root) return null;
  return (
    <div className="w-full rounded-2xl border border-border bg-card p-4 text-left">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">Raíz</span>
        <span dir="rtl" lang="he" className="font-hebrew text-2xl font-bold tracking-widest text-primary">{[...root.root].join("·")}</span>
        <span dir="rtl" lang="he" className="ms-auto flex gap-2 font-hebrew text-2xl">
          {highlightRoot(item.he, root.root).map((w, i) => (
            <span key={i}>{w.map((c, j) => <span key={j} className={c.hit ? "font-bold text-primary underline decoration-2 underline-offset-4" : "text-muted-foreground"}>{c.ch}</span>)}</span>
          ))}
        </span>
      </div>
      <p className="mt-3 text-sm text-foreground">{root.note}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>De la misma raíz:</span>
        <TapHe text={root.rel.he} className="text-xl text-foreground" />
        <span><i>{root.rel.tr}</i> — {root.rel.es}</span>
        <SpeakButton text={root.rel.he} />
      </div>
    </div>
  );
}

function UsageNote({ item }: { item: Item }) {
  if (!item.usage) return null;
  return (
    <aside aria-label="Puente de uso" className="w-full rounded-2xl border border-accent bg-card p-4 text-left">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent-foreground">Puente · registro y cultura</p>
      <h2 className="mt-2 font-display text-lg text-foreground">{item.usage.register}</h2>
      <p className="mt-2 text-sm leading-relaxed text-foreground">{item.usage.context}</p>
      <p className="mt-3 text-sm leading-relaxed text-foreground"><strong>Cuándo NO usarlo: </strong>{item.usage.avoid}</p>
    </aside>
  );
}

export function LearnCard({ item, onNext }: { item: Item; onNext: () => void }) {
  const { settings } = useStore();
  const [show, setShow] = useState<boolean | null>(null);
  const text = said(item);
  const vowels = show ?? settings.niqqud;
  useEffect(() => { autoSpeak(text); }, [text]);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">Nuevo · {item.kind}</span>
      <button onClick={() => speak(text)} aria-label="Escuchar" className="rounded-3xl border border-border bg-card px-10 py-8 shadow-card transition active:scale-95">
        <He text={item.he} className="text-7xl text-foreground" vowels={vowels} />
      </button>
      {item.kind !== "letra" && (
        <button type="button" aria-pressed={!vowels} onClick={() => setShow(!vowels)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground">
          {vowels ? <><EyeOff className="h-4 w-4" /> Ocultar vocales</> : <><Eye className="h-4 w-4" /> Mostrar vocales</>}
        </button>
      )}
      {item.kind !== "letra" && !vowels && <p className="max-w-sm text-xs text-muted-foreground">Así se escribe de verdad: en la calle, en el móvil y en los periódicos no hay vocales.</p>}
      <p className="text-lg italic text-muted-foreground">{item.tr}</p>
      <p className="font-display text-2xl text-foreground">{item.es}</p>
      {item.note && <p className="max-w-sm text-sm leading-relaxed text-foreground">{item.note}</p>}
      <div className="flex items-center gap-2">
        <SpeakButton text={text} />
        <button type="button" onClick={() => speak(text, true, true)} className="min-h-11 rounded-full border border-border px-3 text-sm text-muted-foreground">Escuchar lento</button>
      </div>
      <RootChip item={item} />
      <UsageNote item={item} />
      <button autoFocus onClick={onNext} className={cn(primaryBtn, "mt-2")}>Entendido</button>
    </div>
  );
}

export function BridgeCard({ note, onNext }: { note: Bridge; onNext: () => void }) {
  return (
    <div>
      <div className="rounded-3xl border-2 border-accent bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 text-accent-foreground">
          <BridgeArc className="h-5 w-14" />
          <span className="text-xs font-semibold uppercase tracking-widest">Puente · del español al hebreo</span>
        </div>
        <h2 className="mt-3 font-display text-2xl text-foreground">{note.title}</h2>
        <p className="mt-3 leading-relaxed text-foreground">{note.body}</p>
        {note.ex && (
          <ul className="mt-4 space-y-2">
            {note.ex.map((e) => (
              <li key={e.he} className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted px-3 py-2">
                <SpeakButton text={e.he} />
                <TapHe text={e.he} className="text-2xl text-foreground" vowels={note.alwaysVowels ? true : undefined} />
                <span className="text-sm text-muted-foreground"><i>{e.tr}</i> — {e.es}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button autoFocus onClick={onNext} className={cn(primaryBtn, "mt-6")}>Seguir</button>
    </div>
  );
}

/** Explains, before the first reading exercises of a lesson, why the vowel marks disappear. */
export function FadeCard({ item, onNext }: { item: Item; onNext: () => void }) {
  return (
    <div className="text-center">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">Lectura real</span>
      <h2 className="mt-4 font-display text-3xl text-foreground">Ahora, sin vocales</h2>
      <div className="mt-6 flex items-center justify-center gap-4">
        <TapHe text={item.he} say={said(item)} className="text-4xl text-muted-foreground" vowels />
        <span aria-hidden="true" className="text-2xl text-muted-foreground">→</span>
        <TapHe text={item.he} say={said(item)} className="text-4xl text-foreground" vowels={false} />
      </div>
      <p className="mx-auto mt-6 max-w-lg rounded-2xl bg-card p-5 text-left leading-relaxed text-foreground shadow-card">
        En Israel, los letreros, los mensajes y los periódicos se escriben solo con consonantes: los puntitos son para los niños y para quien empieza. Es como leer «q tl?» en un mensaje: tu cabeza pone las vocales. En los próximos ejercicios algunas palabras vendrán así. Si te atascas, toca «Ver vocales».
      </p>
      <button autoFocus onClick={onNext} className={cn(primaryBtn, "mt-8")}>Vamos</button>
    </div>
  );
}

export function MultipleChoice({ item, dir, opts, reading, onAnswer, onNext }: { item: Item; dir: "he-es" | "es-he"; opts: Item[]; reading?: boolean; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (o: Item) => {
    if (picked) return;
    setPicked(o.id);
    onAnswer(o.id === item.id);
    if (dir === "es-he" || reading || o.id === item.id) speak(said(item), false);
  };
  return (
    <div>
      <p className="mb-4 text-center text-sm font-medium text-muted-foreground">
        {reading ? "Lee sin vocales, como en la vida real. ¿Qué significa?" : item.kind === "letra" ? (dir === "he-es" ? "¿Qué letra es?" : "¿Cuál es esta letra?") : dir === "he-es" ? "¿Qué significa?" : "¿Cómo se dice en hebreo?"}
      </p>
      <Prompt item={item} dir={dir} reading={reading} reveal={!!picked} />
      <div className="mt-8 grid grid-cols-2 gap-3">
        {opts.map((o) => {
          const state = picked && (o.id === item.id ? "right" : o.id === picked ? "wrong" : "idle");
          return (
            <button key={o.id} onClick={() => pick(o)}
              className={cn("min-h-16 rounded-2xl border-2 bg-card px-3 py-3 text-foreground transition hover:border-primary",
                state === "right" && "border-success bg-success/15", state === "wrong" && "border-destructive bg-destructive/10", !state && "border-border")}>
              {dir === "he-es" ? <span className="text-base">{o.es}</span> : <He text={o.he} className="text-2xl" />}
            </button>
          );
        })}
      </div>
      <FeedbackBar fb={picked ? { ok: picked === item.id } : null} item={item} onNext={onNext} />
    </div>
  );
}

export function TypeSpanish({ item, onAnswer, onNext }: { item: Item; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [val, setVal] = useState("");
  const [fb, setFb] = useState<Feedback>(null);
  const submit = () => {
    if (fb || !val.trim()) return;
    const r = checkSpanish(val, item.es);
    setFb(r);
    onAnswer(r.ok);
  };
  return (
    <div>
      <p className="mb-4 text-center text-sm font-medium text-muted-foreground">Traduce al español (escribe con tildes)</p>
      <Prompt item={item} dir="he-es" />
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-8">
        <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} disabled={!!fb} lang="es" aria-label="Tu traducción al español"
          placeholder="Tu traducción…" className="w-full rounded-2xl border-2 border-border bg-card px-4 py-4 text-lg text-foreground outline-hidden focus:border-primary" />
        {!fb && <button className={cn(primaryBtn, "mt-3")}>Comprobar</button>}
      </form>
      <FeedbackBar fb={fb} item={item} onNext={onNext} />
    </div>
  );
}

export function Tiles({ item, tiles, onAnswer, onNext }: { item: Item; tiles: string[]; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [fb, setFb] = useState<Feedback>(null);
  const check = () => {
    const ok = chosen.map((i) => tiles[i]).join(" ") === item.he;
    setFb({ ok });
    onAnswer(ok);
    speak(item.he, false);
  };
  return (
    <div>
      <p className="mb-4 text-center text-sm font-medium text-muted-foreground">Construye la frase en hebreo (de derecha a izquierda). Toca una palabra para oírla.</p>
      <p className="text-center font-display text-3xl text-foreground">{item.es}</p>
      <div dir="rtl" className="mt-8 flex min-h-16 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-border p-3">
        {chosen.map((i) => (
          <button key={i} disabled={!!fb} onClick={() => setChosen(chosen.filter((c) => c !== i))} className="min-h-11 rounded-xl bg-primary px-3 py-2 text-primary-foreground">
            <He text={tiles[i] ?? ""} className="text-xl" />
          </button>
        ))}
      </div>
      <div dir="rtl" className="mt-4 flex flex-wrap justify-center gap-2">
        {tiles.map((t, i) => (
          <button key={i} disabled={chosen.includes(i) || !!fb} onClick={() => { speak(t, false); setChosen([...chosen, i]); }}
            className="min-h-11 rounded-xl border-2 border-border bg-card px-3 py-2 text-foreground disabled:opacity-25">
            <He text={t} className="text-xl" />
          </button>
        ))}
      </div>
      {!fb && <button onClick={check} disabled={chosen.length !== tiles.length} className={cn(primaryBtn, "mt-6 disabled:opacity-40")}>Comprobar</button>}
      <FeedbackBar fb={fb} item={item} onNext={onNext} />
    </div>
  );
}

const VERDICT: Record<Verdict, { title: string; body: string; cls: string }> = {
  perfecto: { title: "¡Perfecto!", body: "Se te entiende a la primera.", cls: "bg-success/15 text-success" },
  casi: { title: "¡Casi!", body: "Vas muy bien. Escucha el modelo una vez más y repite despacio.", cls: "bg-accent/60 text-accent-foreground" },
  otra: { title: "Todavía no, pero estás hablando", body: "Escucha el modelo y prueba otra vez, sin prisa.", cls: "bg-muted text-foreground" },
};

/** «Dilo tú»: hear the phrase, say it, get feedback. The learner can always move on. */
export function Shadow({ item, onNext }: { item: Item; onNext: () => void }) {
  const s = useStore();
  const text = said(item);
  const [mode, setMode] = useState<"rec" | "tape" | "none" | null>(null);
  const [live, setLive] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [note, setNote] = useState("");
  const [clip, setClip] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const rec = useRef<Rec | null>(null);
  const tape = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const clipRef = useRef<string | null>(null);

  useEffect(() => {
    setMode(recognitionCtor() ? "rec" : canRecord() ? "tape" : "none");
    autoSpeak(text);
    return () => {
      rec.current?.abort();
      window.clearTimeout(timer.current);
      tape.current?.stream.getTracks().forEach((t) => t.stop());
      if (clipRef.current) URL.revokeObjectURL(clipRef.current);
    };
  }, [text]);

  const win = () => { if (!won) { setWon(true); actions.shadowOk(item.id); } };
  const noMic = "Sin micrófono no pasa nada: repite la frase en voz alta y sigue adelante.";

  const listen = () => {
    const C = recognitionCtor();
    if (!C) return;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    const r = new C();
    r.lang = "he-IL"; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = (e) => {
      const alts = Array.from(e.results[0] ?? []).map((a) => a.transcript);
      const best = alts.sort((a, b) => similarity(b, item.he) - similarity(a, item.he))[0] ?? "";
      const v = judge(best, item.he);
      setHeard(best); setVerdict(v);
      if (v === "perfecto") win();
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") { setNote("No te oí bien. Acércate al micrófono y prueba otra vez."); return; }
      const denied = e.error === "not-allowed" || e.error === "service-not-allowed";
      setMode(!denied && canRecord() ? "tape" : "none");
      setNote(denied ? noMic : "Aquí no funciona el reconocimiento de voz. Graba tu voz y compárala con el modelo.");
    };
    r.onend = () => setLive(false);
    rec.current = r;
    try { r.start(); setLive(true); setNote(""); setVerdict(null); setHeard(null); }
    catch { setMode(canRecord() ? "tape" : "none"); }
  };

  const record = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => { chunks.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        window.clearTimeout(timer.current);
        if (clipRef.current) URL.revokeObjectURL(clipRef.current);
        clipRef.current = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
        setClip(clipRef.current); setLive(false);
      };
      tape.current = mr;
      mr.start();
      setLive(true); setNote(""); setClip(null);
      timer.current = window.setTimeout(() => { if (mr.state === "recording") mr.stop(); }, 6000);
    } catch { setMode("none"); setNote(noMic); }
  };

  const onMic = () => {
    if (live) { if (mode === "rec") rec.current?.abort(); else if (tape.current?.state === "recording") tape.current.stop(); return; }
    if (mode === "rec") listen(); else if (mode === "tape") void record();
  };
  const count = s.shadow[item.id] ?? 0;
  const v = verdict ? VERDICT[verdict] : null;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">Dilo tú</span>
      <p className="text-sm text-muted-foreground">Escucha y repite en voz alta, como un eco.</p>
      <div className="flex items-center gap-2">
        <TapHe text={item.he} say={text} className="text-5xl text-foreground" />
        <SpeakButton text={text} />
      </div>
      {s.settings.translit && <p className="text-lg italic text-muted-foreground">{item.tr}</p>}
      <p className="font-display text-xl text-foreground">{item.es}</p>
      <UsageNote item={item} />

      {mode !== "none" && mode !== null && (
        <>
          <button type="button" onClick={onMic} aria-label={live ? "Detener" : mode === "rec" ? "Hablar" : "Grabar mi voz"}
            className={cn("mt-2 inline-flex h-20 w-20 items-center justify-center rounded-full shadow-card transition active:scale-95", live ? "animate-pulse bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground")}>
            {live ? <Square className="h-7 w-7" /> : <Mic className="h-8 w-8" />}
          </button>
          <p className="text-sm text-muted-foreground">{live ? (mode === "rec" ? "Te escucho…" : "Grabando… toca para parar") : mode === "rec" ? "Toca el micrófono y di la frase" : "Toca para grabarte y oírte junto al modelo"}</p>
        </>
      )}
      {mode === "none" && !note && <p className="max-w-sm text-sm text-muted-foreground">Este dispositivo no permite usar el micrófono aquí. Repite la frase en voz alta dos o tres veces.</p>}
      {note && <p role="status" className="max-w-sm text-sm text-muted-foreground">{note}</p>}

      {v && (
        <div role="status" className={cn("w-full rounded-2xl p-4", v.cls)}>
          <p className="font-display text-xl">{v.title}</p>
          <p className="mt-1 text-sm text-foreground">{v.body}</p>
          <p className="mt-2 text-sm text-foreground">Esto oí: {heard ? <span dir="rtl" lang="he" className="font-hebrew text-xl">{heard}</span> : "nada claro"}</p>
        </div>
      )}

      {mode === "tape" && clip && (
        <div className="w-full rounded-2xl border border-border bg-card p-4 text-left">
          <p className="text-sm font-semibold text-foreground">Tu voz</p>
          <audio controls src={clip} className="mt-2 w-full" />
          <div className="mt-3 flex items-center gap-3">
            <SpeakButton text={text} />
            <p className="text-sm text-muted-foreground">El modelo. Escúchalos uno tras otro.</p>
          </div>
        </div>
      )}
      {((mode === "tape" && clip) || mode === "none") && !won && (
        <button type="button" onClick={win} className="min-h-11 w-full rounded-xl border-2 border-success py-3 font-semibold text-success">¡Me salió!</button>
      )}
      {won && mode !== "rec" && <p role="status" className="font-display text-xl text-success">¡Perfecto!</p>}

      <p className="text-xs text-muted-foreground">La has dicho bien {count} {count === 1 ? "vez" : "veces"}. Con 3 cuenta como frase que ya dices sin pensar.</p>
      <button onClick={onNext} className={cn(won ? primaryBtn : "w-full rounded-xl border-2 border-border py-3.5 font-semibold text-foreground")}>{won ? "Continuar" : "Saltar por ahora"}</button>
    </div>
  );
}
