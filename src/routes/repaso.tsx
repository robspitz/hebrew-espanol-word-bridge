import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { MultipleChoice, TypeSpanish } from "@/components/exercises";
import { En, He, ProgressBar, Shell, SpeakButton, T } from "@/components/ui-bits";
import { ADULT_IDS, ITEM_BY_ID, type Item } from "@/lib/content";
import { taughtItems } from "@/lib/session";
import { options, shuffle } from "@/lib/learn";
import { autoSpeak, speak } from "@/lib/speech";
import { actions, useStore, type Dir } from "@/lib/store";
import type { Grade } from "@/lib/srs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/repaso")({
  head: () => ({
    meta: [
      { title: "Repaso espaciado — Gesher" },
      { name: "description", content: "Repasa tus tarjetas de hebreo y español justo cuando estás a punto de olvidarlas." },
      { property: "og:title", content: "Repaso espaciado — Gesher" },
      { property: "og:description", content: "Tarjetas y quizzes de hebreo con repetición espaciada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Review,
});

type Q = { id: string; item: Item; dir: Dir; mode: "flash" | "mc" | "type"; opts: Item[] };

function Review() {
  const s = useStore();
  const [queue, setQueue] = useState<Q[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visible = Object.entries(s.cards).filter(([id]) => s.settings.swearing || !ADULT_IDS.has(id.split(":")[0] ?? ""));
  const now = Date.now();
  const due = visible.filter(([, c]) => c.due <= now).sort((a, b) => a[1].due - b[1].due);

  const start = (mode: "flash" | "quiz", extra = false) => {
    const answers = taughtItems(s.cards, s.settings.swearing);
    const src = extra ? shuffle(visible).slice(0, 15) : due.slice(0, 25);
    setQueue(src.flatMap(([id]): Q[] => {
      const [itemId, dir] = id.split(":") as [string, Dir];
      const item = ITEM_BY_ID[itemId];
      if (!item) return [];
      const m = mode === "flash" ? "flash" : dir === "he-es" && item.kind !== "letra" && Math.random() < 0.5 ? "type" : "mc";
      return [{ id, item, dir, mode: m, opts: options(item, answers) }];
    }));
    setIdx(0); setFlipped(false);
  };

  const cur = queue?.[idx];
  const auto = cur && cur.mode === "flash" && cur.dir === "he-es" ? (cur.item.say ?? cur.item.he) : null;
  useEffect(() => { if (auto) autoSpeak(auto); }, [auto, idx]);

  const advance = () => { setFlipped(false); setIdx((i) => i + 1); };
  const grade = (g: Grade) => { actions.grade(queue![idx]!.id, g); advance(); };

  if (!queue) {
    return (
      <Shell>
        <h1 className="font-display text-3xl text-foreground"><T es="Repaso" /></h1>
        <p className="mt-2 text-muted-foreground">
          {due.length ? `Tienes ${due.length} tarjetas pendientes. Cada palabra se repasa en los dos sentidos: hebreo → español y español → hebreo.` : visible.length ? "¡Estás al día! Puedes practicar tarjetas al azar sin afectar mucho tu calendario." : "Aún no tienes tarjetas. Completa tu primera lección."}
          <En text={due.length ? `You have ${due.length} cards due. Each word is reviewed both ways: Hebrew → Spanish and Spanish → Hebrew.` : visible.length ? "You are up to date! You can practice random cards without changing your schedule much." : "You have no cards yet. Complete your first lesson."} />
        </p>
        {visible.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <ModeCard title="🃏 Tarjetas" desc="Gira la tarjeta y evalúa tu memoria tú mismo." onClick={() => start("flash", !due.length)} />
            <ModeCard title="🎯 Quiz" desc="Opción múltiple y traducción escrita al español." onClick={() => start("quiz", !due.length)} />
          </div>
        )}
        <Link to="/" className="mt-8 inline-block text-muted-foreground underline"><T es="Volver al camino" /></Link>
      </Shell>
    );
  }

  if (idx >= queue.length) {
    return (
      <Shell>
        <div className="text-center">
          <p className="text-6xl">🧠</p>
          <h1 className="mt-4 font-display text-3xl text-foreground"><T es="¡Repaso terminado!" /></h1>
          <p className="mt-2 text-muted-foreground">{queue.length} tarjetas repasadas. Volverán cuando estés a punto de olvidarlas.<En text={`${queue.length} cards reviewed. They will come back just before you forget them.`} /></p>
          <Link to="/" className="mt-8 block rounded-xl bg-primary py-3 font-semibold text-primary-foreground"><T es="Volver al camino" inherit /></Link>
        </div>
      </Shell>
    );
  }

  const q = queue[idx]!;
  return (
    <Shell>
      <div className="mb-8 flex items-center gap-3">
        <button onClick={() => setQueue(null)} aria-label="Salir" className="text-muted-foreground"><X className="h-6 w-6" /></button>
        <ProgressBar value={idx / queue.length} />
        <span className="text-sm text-muted-foreground">{idx + 1}/{queue.length}</span>
      </div>
      <div key={idx} className="animate-in fade-in duration-300">
        {q.mode === "mc" && <MultipleChoice item={q.item} dir={q.dir} opts={q.opts} onAnswer={(ok) => actions.grade(q.id, ok ? 2 : 0)} onNext={advance} />}
        {q.mode === "type" && <TypeSpanish item={q.item} onAnswer={(ok) => actions.grade(q.id, ok ? 2 : 0)} onNext={advance} />}
        {q.mode === "flash" && (
          <div>
            <button
              onClick={() => { setFlipped(true); if (q.dir === "es-he") speak(q.item.say ?? q.item.he, false); }}
              className="flex min-h-72 w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-border bg-card p-8 shadow-card"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T es={q.dir === "he-es" ? "Hebreo → Español" : "Español → Hebreo"} /></p>
              {q.dir === "he-es" ? <He text={q.item.he} className="text-6xl text-foreground" /> : <p className="font-display text-3xl text-foreground">{q.item.es}<En es={q.item.es} className="mt-1 text-base" /></p>}
              {flipped ? (
                <div className="mt-4 border-t border-border pt-4">
                  {q.dir === "he-es" ? <p className="font-display text-2xl text-primary">{q.item.es}<En es={q.item.es} className="mt-1 text-base" /></p> : <He text={q.item.he} className="text-5xl text-primary" />}
                  <p className="mt-1 italic text-muted-foreground">{q.item.tr}</p>
                </div>
              ) : <p className="mt-4 text-sm text-muted-foreground"><T es="Toca para ver la respuesta" /></p>}
            </button>
            <div className="mt-4 flex justify-center"><SpeakButton text={q.item.say ?? q.item.he} /></div>
            {flipped && (
              <div className="mt-6 grid grid-cols-4 gap-2">
                {([[0, "Otra vez", "bg-destructive text-destructive-foreground"], [1, "Difícil", "bg-secondary text-secondary-foreground"], [2, "Bien", "bg-primary text-primary-foreground"], [3, "Fácil", "bg-success text-primary-foreground"]] as const).map(([g, label, cls]) => (
                  <button key={g} onClick={() => grade(g)} className={cn("rounded-xl py-3 text-sm font-semibold", cls)}><T es={label} inherit /></button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}

function ModeCard({ title, desc, onClick }: { title: string; desc: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-2xl border-2 border-border bg-card p-6 text-left transition hover:border-primary hover:shadow-card">
      <p className="font-display text-xl text-foreground">{title}<En es={title} className="text-sm" /></p>
      <p className="mt-1 text-sm text-muted-foreground"><T es={desc} /></p>
    </button>
  );
}
