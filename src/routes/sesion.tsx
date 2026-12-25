import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { MultipleChoice, Shadow } from "@/components/exercises";
import { En, ProgressBar, Shell, T } from "@/components/ui-bits";
import { LESSONS } from "@/lib/content";
import { buildSession, type SessionStep } from "@/lib/session";
import { actions, getState, useStore } from "@/lib/store";

export const Route = createFileRoute("/sesion")({
  head: () => ({
    meta: [
      { title: "Sesión de 2 minutos — Gesher" },
      { name: "description", content: "Dos minutos de hebreo al día: repaso de tarjetas, una frase en voz alta y una lectura sin vocales." },
      { property: "og:title", content: "Sesión de 2 minutos — Gesher" },
      { property: "og:description", content: "Repaso, una frase en voz alta y una lectura. Protege tu racha." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Session,
});

function Session() {
  const s = useStore();
  const [steps, setSteps] = useState<SessionStep[] | null | undefined>(undefined);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const st = getState();
    setSteps(buildSession(st.cards, st.shadow, Date.now(), st.settings.swearing));
  }, []);

  if (steps === undefined) return <Shell><p className="text-center text-muted-foreground"><T es="Preparando tu sesión…" /></p></Shell>;

  if (steps === null) {
    return (
      <Shell>
        <div className="text-center">
          <h1 className="font-display text-3xl text-foreground"><T es="Sesión de 2 minutos" /></h1>
          <p className="mt-3 text-muted-foreground"><T es="Todavía no tienes tarjetas que repasar. Completa tu primera lección y vuelve: aquí te esperarán un repaso rápido, una frase para decir en voz alta y una lectura." /></p>
          <Link to="/leccion/$id" params={{ id: LESSONS[0]!.id }} className="mt-8 block rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground"><T es="Empieza la lección 1" inherit /></Link>
          <Link to="/" className="mt-3 inline-flex min-h-11 flex-col items-center justify-center text-muted-foreground underline"><T es="Volver al camino" /></Link>
        </div>
      </Shell>
    );
  }

  const next = () => {
    if (idx + 1 >= steps.length) actions.touch();
    setIdx(idx + 1);
  };
  const grade = (id: string, ok: boolean) => { if (id in getState().cards) actions.grade(id, ok ? 2 : 0); };
  const step = steps[idx];

  if (!step) {
    return (
      <Shell>
        <div className="text-center">
          <p className="text-6xl">🔥</p>
          <h1 className="mt-4 font-display text-3xl text-foreground"><T es="¡Hecho! Racha protegida" /></h1>
          <p className="mt-2 text-muted-foreground">{s.streak.count} {s.streak.count === 1 ? "día seguido" : "días seguidos"}. Dos minutos hoy valen más que una hora el domingo.<En text={`${s.streak.count} ${s.streak.count === 1 ? "day" : "days"} in a row. Two minutes today are worth more than an hour on Sunday.`} /></p>
          <Link to="/" className="mt-8 block rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground"><T es="Volver al camino" inherit /></Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mb-8 flex items-center gap-3">
        <Link to="/" aria-label="Salir" className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground"><X className="h-6 w-6" /></Link>
        <ProgressBar value={idx / steps.length} />
        <span className="shrink-0 text-sm text-muted-foreground">{idx + 1}/{steps.length}</span>
      </div>
      <div key={idx} className="animate-in fade-in duration-300">
        {step.t === "mc" && <MultipleChoice item={step.item} dir={step.dir} opts={step.opts} onAnswer={(ok) => grade(step.id, ok)} onNext={next} />}
        {step.t === "shadow" && <Shadow item={step.item} onNext={next} />}
        {step.t === "read" && <MultipleChoice reading item={step.item} dir="he-es" opts={step.opts} onAnswer={(ok) => grade(step.id, ok)} onNext={next} />}
      </div>
    </Shell>
  );
}
