import { useState } from "react";
import type { Item } from "@/lib/content";
import { checkSpanish, speak } from "@/lib/learn";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { He, SpeakButton } from "./ui-bits";

export type Feedback = { ok: boolean; tip?: string | undefined } | null;

export function FeedbackBar({ fb, item, onNext }: { fb: Feedback; item: Item; onNext: () => void }) {
  if (!fb) return null;
  return (
    <div className={cn("mt-6 rounded-2xl p-4", fb.ok ? "bg-success/15" : "bg-destructive/10")}>
      <p className={cn("font-display text-lg", fb.ok ? "text-success" : "text-destructive")}>
        {fb.ok ? "¡Correcto!" : "Respuesta correcta:"}
      </p>
      {!fb.ok && (
        <p className="mt-1 text-foreground"><He text={item.he} className="text-xl" /> — {item.es}</p>
      )}
      {fb.tip && <p className="mt-1 text-sm text-muted-foreground">{fb.tip}</p>}
      <button autoFocus onClick={onNext} className="mt-3 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Continuar</button>
    </div>
  );
}

function Prompt({ item, dir }: { item: Item; dir: "he-es" | "es-he" }) {
  const { settings } = useStore();
  if (dir === "es-he") return <p className="text-center font-display text-3xl text-foreground">{item.es}</p>;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-3">
        <He text={item.he} className="text-5xl text-foreground" />
        <SpeakButton item={item} />
      </div>
      {settings.translit && item.kind !== "letra" && <p className="text-sm italic text-muted-foreground">{item.tr}</p>}
    </div>
  );
}

export function LearnCard({ item, onNext }: { item: Item; onNext: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">Nuevo · {item.kind}</span>
      <button onClick={() => speak(item.say ?? item.he)} className="rounded-3xl border border-border bg-card px-10 py-8 shadow-card">
        <He text={item.he} className="text-7xl text-foreground" />
      </button>
      <p className="text-lg italic text-muted-foreground">{item.tr}</p>
      <p className="font-display text-2xl text-foreground">{item.es}</p>
      <SpeakButton item={item} />
      <button autoFocus onClick={onNext} className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Entendido</button>
    </div>
  );
}

export function MultipleChoice({ item, dir, opts, onAnswer, onNext }: { item: Item; dir: "he-es" | "es-he"; opts: Item[]; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (o: Item) => {
    if (picked) return;
    setPicked(o.id);
    onAnswer(o.id === item.id);
    if (dir === "es-he" || o.id === item.id) speak(item.say ?? item.he);
  };
  return (
    <div>
      <p className="mb-4 text-center text-sm font-medium text-muted-foreground">{dir === "he-es" ? "¿Qué significa?" : "¿Cómo se dice en hebreo?"}</p>
      <Prompt item={item} dir={dir} />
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
        <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} disabled={!!fb} lang="es"
          placeholder="Tu traducción…" className="w-full rounded-2xl border-2 border-border bg-card px-4 py-4 text-lg text-foreground outline-none focus:border-primary" />
        {!fb && <button className="mt-3 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Comprobar</button>}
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
    speak(item.he);
  };
  return (
    <div>
      <p className="mb-4 text-center text-sm font-medium text-muted-foreground">Construye la frase en hebreo (de derecha a izquierda)</p>
      <p className="text-center font-display text-3xl text-foreground">{item.es}</p>
      <div dir="rtl" className="mt-8 flex min-h-16 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-border p-3">
        {chosen.map((i) => (
          <button key={i} disabled={!!fb} onClick={() => setChosen(chosen.filter((c) => c !== i))} className="rounded-xl bg-primary px-3 py-2 text-primary-foreground">
            <He text={tiles[i] ?? ""} className="text-xl" />
          </button>
        ))}
      </div>
      <div dir="rtl" className="mt-4 flex flex-wrap justify-center gap-2">
        {tiles.map((t, i) => (
          <button key={i} disabled={chosen.includes(i) || !!fb} onClick={() => setChosen([...chosen, i])}
            className="rounded-xl border-2 border-border bg-card px-3 py-2 text-foreground disabled:opacity-25">
            <He text={t} className="text-xl" />
          </button>
        ))}
      </div>
      {!fb && <button onClick={check} disabled={chosen.length !== tiles.length} className="mt-6 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-40">Comprobar</button>}
      <FeedbackBar fb={fb} item={item} onNext={onNext} />
    </div>
  );
}
