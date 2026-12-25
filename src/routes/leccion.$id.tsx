import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { BridgeCard, FadeCard, LearnCard, MultipleChoice, Shadow, Tiles, TypeSpanish } from "@/components/exercises";
import { En, ProgressBar, Shell, T } from "@/components/ui-bits";
import { en } from "@/lib/english";
import { LESSONS, type Lesson } from "@/lib/content";
import { buildSteps, type Step } from "@/lib/lesson-steps";
import { accessTo, pathFor } from "@/lib/path";
import { taughtItems } from "@/lib/session";
import { actions, cardId, getState, useStore } from "@/lib/store";
import type { Grade } from "@/lib/srs";

export const Route = createFileRoute("/leccion/$id")({
  loader: ({ params }) => {
    const lesson = LESSONS.find((l) => l.id === params.id);
    if (!lesson) throw notFound();
    return { id: lesson.id, title: lesson.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Lección"} — Gesher` },
      { name: "description", content: `Lección de hebreo: ${loaderData?.title ?? ""}. Explicaciones en español, audio y ejercicios en ambas direcciones.` },
      { property: "og:title", content: `${loaderData?.title ?? "Lección"} — Gesher` },
      { property: "og:description", content: "Aprende hebreo desde el español con ejercicios interactivos." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LessonPage,
  errorComponent: ({ error }) => <Shell><p role="alert">{error instanceof Error ? error.message : String(error)}</p></Shell>,
  notFoundComponent: () => <Shell><p>Esta lección no existe. <Link to="/" className="text-primary underline">Volver</Link></p></Shell>,
});

const dirOf = (s: Step) => (s.t === "mc" ? s.dir : s.t === "tiles" ? "es-he" : "he-es");

/** Opens the lesson only when the path on the home page would: the same rule for a tap and for a typed address. */
function LessonPage() {
  const { id } = Route.useLoaderData();
  const lesson = LESSONS.find((l) => l.id === id)!;
  const s = useStore();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const access = accessTo(lesson.id, s.completed, s.settings.swearing);

  if (!ready) return <Shell><p className="text-center text-muted-foreground"><T es="Preparando la lección…" /></p></Shell>;
  if (access.state === "hidden") {
    return (
      <Shell>
        <div className="text-center">
          <p className="text-6xl">🌶️</p>
          <h1 className="mt-4 font-display text-3xl text-foreground">{lesson.title}<En es={lesson.title} className="mt-1 text-base" /></h1>
          <p className="mt-3 text-muted-foreground"><T es="Esta lección está detrás del interruptor 🌶️ Palabrotas. Actívalo y se abre al momento." /></p>
          <button type="button" onClick={() => actions.setSetting("swearing", true)} className="mt-8 w-full rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground"><T es="Activar 🌶️ Palabrotas y abrir la lección" inherit /></button>
          <Link to="/" className="mt-3 inline-flex min-h-11 flex-col items-center justify-center text-muted-foreground underline"><T es="Volver al camino" /></Link>
        </div>
      </Shell>
    );
  }
  if (access.state === "locked") {
    return (
      <Shell>
        <div className="text-center">
          <p className="text-6xl">🔒</p>
          <h1 className="mt-4 font-display text-3xl text-foreground">{lesson.title}<En es={lesson.title} className="mt-1 text-base" /></h1>
          <p className="mt-3 text-muted-foreground">Esta lección se abre cuando termines «{access.after.title}».<En text={`This lesson opens once you finish “${en(access.after.title) ?? access.after.title}”.`} /></p>
          <Link to="/leccion/$id" params={{ id: access.after.id }} className="mt-8 block rounded-xl bg-primary py-3.5 font-semibold text-primary-foreground">Ir a «{access.after.title}»<En inherit text={`Go to “${en(access.after.title) ?? access.after.title}”`} /></Link>
          <Link to="/" className="mt-3 inline-flex min-h-11 flex-col items-center justify-center text-muted-foreground underline"><T es="Volver al camino" /></Link>
        </div>
      </Shell>
    );
  }
  return <LessonRun key={lesson.id} lesson={lesson} />;
}

function LessonRun({ lesson }: { lesson: Lesson }) {
  const [attempt, setAttempt] = useState(0);
  const base = useMemo(() => {
    const st = getState();
    return buildSteps(lesson, attempt, taughtItems(st.cards, st.settings.swearing));
  }, [lesson, attempt]);
  const [extra, setExtra] = useState<Step[]>([]);
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const results = useRef<Record<string, Grade>>({});
  const [done, setDone] = useState(false);
  const steps = [...base, ...extra];
  const step = steps[idx]!;

  const answer = (ok: boolean) => {
    if (step.t !== "mc" && step.t !== "type" && step.t !== "tiles" && step.t !== "read") return;
    const key = cardId(step.item.id, dirOf(step) as "he-es" | "es-he");
    if (!(key in results.current)) results.current[key] = ok ? 2 : 0;
    if (ok) setCorrect((c) => c + 1);
    else setExtra((e) => [...e, { ...step } as Step]);
  };

  const next = () => {
    if (idx + 1 >= steps.length) {
      for (const item of lesson.items) for (const d of ["he-es", "es-he"] as const) results.current[cardId(item.id, d)] ??= 2;
      actions.finishLesson(lesson.id, results.current, correct * 10);
      setDone(true);
    } else setIdx(idx + 1);
  };

  if (done) {
    const mistakes = Object.values(results.current).filter((g) => g === 0).length;
    const path = pathFor(getState().settings.swearing);
    const nextLesson = path[path.indexOf(lesson) + 1];
    return (
      <Shell>
        <div className="text-center">
          <p className="text-6xl">🎉</p>
          <h1 className="mt-4 font-display text-3xl text-foreground"><T es="¡Lección completada!" /></h1>
          <p className="mt-2 text-muted-foreground">+{correct * 10} puntos · {mistakes ? `${mistakes} tarjetas volverán pronto para repasar` : "¡sin errores!"}<En text={`+${correct * 10} points · ${mistakes ? `${mistakes} cards will come back soon for review` : "no mistakes!"}`} /></p>
          <p className="mt-1 text-sm text-muted-foreground"><T es="Las tarjetas volverán a aparecer en tu repaso a intervalos crecientes." /></p>
          <div className="mt-8 flex flex-col gap-3">
            {nextLesson && <Link to="/leccion/$id" params={{ id: nextLesson.id }} reloadDocument className="rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Siguiente: {nextLesson.title}<En inherit text={`Next: ${en(nextLesson.title) ?? nextLesson.title}`} /></Link>}
            <button onClick={() => { setAttempt(attempt + 1); setExtra([]); setIdx(0); setCorrect(0); results.current = {}; setDone(false); }} className="rounded-xl border-2 border-border py-3 font-semibold text-foreground"><T es="Repetir lección" /></button>
            <Link to="/" className="py-2 text-muted-foreground underline"><T es="Volver al camino" /></Link>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mb-8 flex items-center gap-3">
        <Link to="/" aria-label="Salir" className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground"><X className="h-6 w-6" /></Link>
        <ProgressBar value={idx / steps.length} />
      </div>
      <div key={`${attempt}-${idx}`} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {step.t === "intro" && (
          <div className="text-center">
            <p className="font-hebrew text-6xl text-primary">{lesson.emoji}</p>
            <h1 className="mt-4 font-display text-3xl text-foreground">{lesson.title}<En es={lesson.title} className="mt-1 text-base" /></h1>
            <p className="mx-auto mt-4 max-w-lg rounded-2xl bg-card p-5 text-left leading-relaxed text-foreground shadow-card">{lesson.intro}<En es={lesson.intro} className="mt-2 text-sm" /></p>
            <button autoFocus onClick={next} className="mt-8 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground"><T es="¡Empezar!" inherit /></button>
          </div>
        )}
        {step.t === "bridge" && <BridgeCard note={step.note} onNext={next} />}
        {step.t === "shadow" && <Shadow item={step.item} onNext={next} />}
        {step.t === "fade" && <FadeCard item={step.item} onNext={next} />}
        {step.t === "read" && <MultipleChoice reading item={step.item} dir="he-es" opts={step.opts} onAnswer={answer} onNext={next} />}
        {step.t === "learn" && <LearnCard item={step.item} onNext={next} />}
        {step.t === "mc" && <MultipleChoice item={step.item} dir={step.dir} opts={step.opts} onAnswer={answer} onNext={next} />}
        {step.t === "type" && <TypeSpanish item={step.item} onAnswer={answer} onNext={next} />}
        {step.t === "tiles" && <Tiles item={step.item} tiles={step.tiles} onAnswer={answer} onNext={next} />}
      </div>
    </Shell>
  );
}
