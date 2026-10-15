import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { LearnCard, MultipleChoice, Tiles, TypeSpanish } from "@/components/exercises";
import { ProgressBar, Shell } from "@/components/ui-bits";
import { ALL_ITEMS, LESSONS, type Item, type Lesson } from "@/lib/content";
import { options, rng, shuffle } from "@/lib/learn";
import { actions, cardId } from "@/lib/store";
import type { Grade } from "@/lib/srs";

export const Route = createFileRoute("/leccion/$id")({
  loader: ({ params }) => {
    const lesson = LESSONS.find((l) => l.id === params.id);
    if (!lesson) throw notFound();
    return { id: lesson.id, title: lesson.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Lección"} — Ivrit` },
      { name: "description", content: `Lección de hebreo: ${loaderData?.title ?? ""}. Explicaciones en español, audio y ejercicios en ambas direcciones.` },
      { property: "og:title", content: `${loaderData?.title ?? "Lección"} — Ivrit` },
      { property: "og:description", content: "Aprende hebreo desde el español con ejercicios interactivos." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LessonPage,
  errorComponent: ({ error }) => <Shell><p role="alert">{error instanceof Error ? error.message : String(error)}</p></Shell>,
  notFoundComponent: () => <Shell><p>Esta lección no existe. <Link to="/" className="text-primary underline">Volver</Link></p></Shell>,
});

type Step =
  | { t: "intro" }
  | { t: "learn"; item: Item }
  | { t: "mc"; item: Item; dir: "he-es" | "es-he"; opts: Item[] }
  | { t: "type"; item: Item }
  | { t: "tiles"; item: Item; tiles: string[] };

function buildSteps(lesson: Lesson, attempt: number): Step[] {
  const r = rng(lesson.id + attempt);
  const pool = lesson.items.length >= 4 ? lesson.items : ALL_ITEMS;
  const steps: Step[] = [{ t: "intro" }];
  for (let i = 0; i < lesson.items.length; i += 4) {
    const chunk = lesson.items.slice(i, i + 4);
    chunk.forEach((item) => steps.push({ t: "learn", item }));
    shuffle(chunk, r).forEach((item) => steps.push({ t: "mc", item, dir: "he-es", opts: options(item, pool, r) }));
  }
  const final: Step[] = [];
  for (const item of lesson.items) {
    final.push({ t: "mc", item, dir: "es-he", opts: options(item, pool, r) });
    if (item.kind !== "letra") final.push({ t: "type", item });
    if (item.kind !== "letra" && item.he.split(" ").length > 1) final.push({ t: "tiles", item, tiles: shuffle(item.he.split(" "), r) });
  }
  return [...steps, ...shuffle(final, r)];
}

const dirOf = (s: Step) => (s.t === "mc" ? s.dir : s.t === "tiles" ? "es-he" : "he-es");

function LessonPage() {
  const { id } = Route.useLoaderData();
  const lesson = LESSONS.find((l) => l.id === id)!;
  const [attempt, setAttempt] = useState(0);
  const base = useMemo(() => buildSteps(lesson, attempt), [lesson, attempt]);
  const [extra, setExtra] = useState<Step[]>([]);
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const results = useRef<Record<string, Grade>>({});
  const [done, setDone] = useState(false);
  const steps = [...base, ...extra];
  const step = steps[idx]!;

  const answer = (ok: boolean) => {
    if (step.t === "intro" || step.t === "learn") return;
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
    const nextLesson = LESSONS[LESSONS.indexOf(lesson) + 1];
    return (
      <Shell>
        <div className="text-center">
          <p className="text-6xl">🎉</p>
          <h1 className="mt-4 font-display text-3xl text-foreground">¡Lección completada!</h1>
          <p className="mt-2 text-muted-foreground">+{correct * 10} puntos · {mistakes ? `${mistakes} tarjetas volverán pronto para repasar` : "¡sin errores!"}</p>
          <p className="mt-1 text-sm text-muted-foreground">Las tarjetas volverán a aparecer en tu repaso a intervalos crecientes.</p>
          <div className="mt-8 flex flex-col gap-3">
            {nextLesson && <Link to="/leccion/$id" params={{ id: nextLesson.id }} reloadDocument className="rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Siguiente: {nextLesson.title}</Link>}
            <button onClick={() => { setAttempt(attempt + 1); setExtra([]); setIdx(0); setCorrect(0); results.current = {}; setDone(false); }} className="rounded-xl border-2 border-border py-3 font-semibold text-foreground">Repetir lección</button>
            <Link to="/" className="py-2 text-muted-foreground underline">Volver al camino</Link>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mb-8 flex items-center gap-3">
        <Link to="/" aria-label="Salir" className="text-muted-foreground"><X className="h-6 w-6" /></Link>
        <ProgressBar value={idx / steps.length} />
      </div>
      <div key={`${attempt}-${idx}`} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {step.t === "intro" && (
          <div className="text-center">
            <p className="font-hebrew text-6xl text-primary">{lesson.emoji}</p>
            <h1 className="mt-4 font-display text-3xl text-foreground">{lesson.title}</h1>
            <p className="mx-auto mt-4 max-w-lg rounded-2xl bg-card p-5 text-left leading-relaxed text-foreground shadow-card">{lesson.intro}</p>
            <button autoFocus onClick={next} className="mt-8 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground">¡Empezar!</button>
          </div>
        )}
        {step.t === "learn" && <LearnCard item={step.item} onNext={next} />}
        {step.t === "mc" && <MultipleChoice item={step.item} dir={step.dir} opts={step.opts} onAnswer={answer} onNext={next} />}
        {step.t === "type" && <TypeSpanish item={step.item} onAnswer={answer} onNext={next} />}
        {step.t === "tiles" && <Tiles item={step.item} tiles={step.tiles} onAnswer={answer} onNext={next} />}
      </div>
    </Shell>
  );
}
