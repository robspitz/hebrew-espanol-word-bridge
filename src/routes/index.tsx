import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Lock, Flame, Star, Repeat, Timer, MessageCircle, Volume2 } from "lucide-react";
import { InstallHint } from "@/components/install-hint";
import { BridgeArc, En, Logo, Shell, T } from "@/components/ui-bits";
import { ADULT_IDS, LESSONS } from "@/lib/content";
import { accessTo, pathFor } from "@/lib/path";
import { speak } from "@/lib/speech";
import { fluentCount, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gesher גשר — Hebreo desde tu español" },
      { name: "description", content: "Hebreo desde tu español: de puente a gesher. Lecciones con audio, práctica de voz, lectura sin vocales y repaso espaciado." },
      { property: "og:title", content: "Gesher גשר — Hebreo desde tu español" },
      { property: "og:description", content: "De puente a gesher: del alefbet a tus primeras frases dichas en voz alta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const s = useStore();
  const now = Date.now();
  const mine = Object.entries(s.cards).filter(([id]) => s.settings.swearing || !ADULT_IDS.has(id.split(":")[0] ?? ""));
  const due = mine.filter(([, c]) => c.due <= now).length;
  const learned = Object.keys(s.cards).length;
  // The two-minute session needs cards; until the first lesson is done, the way in is lesson 1.
  const started = mine.length > 0;
  const hasProgress = learned > 0 || s.xp > 0 || s.streak.count > 0 || Object.keys(s.shadow).length > 0;
  const first = LESSONS[0]!;
  const fluent = fluentCount(s.shadow);
  const safe = s.streak.last === new Date(now).toDateString();
  const lessons = pathFor(s.settings.swearing);

  return (
    <Shell>
      <InstallHint />
      <section className="rounded-3xl bg-hero p-6 text-primary-foreground shadow-card sm:p-8">
        <h1 aria-label="Gesher גשר" className="flex justify-center sm:justify-start"><Logo large /></h1>
        <p className="mt-4 text-center text-lg opacity-90 sm:text-left">Hebreo desde tu español - de puente a gesher.</p>
        {hasProgress ? (
          <>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <Stat icon={<Flame className="h-5 w-5" />} value={s.streak.count} label="días seguidos" />
              <Stat icon={<Star className="h-5 w-5" />} value={s.xp} label="puntos" />
              <Stat icon={<Repeat className="h-5 w-5" />} value={learned} label="tarjetas" />
            </div>
            <div className="mt-3 flex items-center gap-4 rounded-2xl bg-primary-foreground/10 p-4">
              <span className="flex items-center gap-2 font-display text-4xl"><MessageCircle className="h-6 w-6" />{fluent}</span>
              <span>
                <span className="block font-semibold">Frases que ya dices sin pensar</span>
                <span className="block text-xs opacity-80">Las que has dicho bien en voz alta 3 veces o más.</span>
              </span>
            </div>
          </>
        ) : (
          <aside aria-label="Un puente de muestra" className="mt-6 rounded-2xl bg-primary-foreground/10 p-5">
            <div className="flex items-center gap-3 opacity-90">
              <BridgeArc className="h-5 w-14" />
              <span className="text-xs font-semibold uppercase tracking-widest"><T es="Puente · del español al hebreo" inherit /></span>
            </div>
            <h2 className="mt-3 font-display text-2xl">{first.puente.title}<En inherit es={first.puente.title} className="mt-1 text-sm" /></h2>
            <p className="mt-2 leading-relaxed opacity-95">{first.puente.body}<En inherit es={first.puente.body} className="mt-2 text-sm" /></p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {first.puente.ex?.map((e) => (
                <li key={e.he}>
                  <button type="button" onClick={() => speak(e.he)} aria-label={`Escuchar ${e.tr}`} className="flex min-h-11 items-center gap-2 rounded-2xl bg-primary-foreground/15 px-3 py-2 transition active:scale-95">
                    <Volume2 className="h-4 w-4 shrink-0" />
                    <span dir="rtl" lang="he" className="font-hebrew text-2xl">{e.he}</span>
                    <span className="text-start text-sm opacity-90"><i>{e.tr}</i> — {e.es}<En inherit es={e.es} /></span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
        {started ? (
          <>
            <Link to="/sesion" className="mt-6 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-background py-4 font-semibold text-foreground transition hover:scale-[1.01]">
              <Timer className="h-5 w-5" /> Sesión de 2 minutos
            </Link>
            <p className="mt-2 text-center text-sm opacity-90">{safe ? "Racha protegida hoy ✓" : "Repaso, una frase en voz alta y una lectura. Protege tu racha."}</p>
            <Link to="/repaso" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary-foreground/15 py-3 font-semibold transition">
              {due ? `Repasar ahora · ${due} pendientes` : "Repaso al día ✓ — tarjetas libres"}
            </Link>
          </>
        ) : (
          <>
            <Link to="/leccion/$id" params={{ id: first.id }} className="mt-6 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-background py-4 font-semibold text-foreground transition hover:scale-[1.01]">
              Empieza la lección 1
            </Link>
            <p className="mt-2 text-center text-sm opacity-90">Tus primeras letras, con audio. Cuando la termines tendrás aquí tu sesión de 2 minutos.</p>
          </>
        )}
      </section>

      <h2 className="mt-10 font-display text-2xl text-foreground">Tu camino</h2>
      <ol className="mt-4 space-y-3">
        {lessons.map((l, i) => {
          const done = s.completed.includes(l.id);
          const unlocked = accessTo(l.id, s.completed, s.settings.swearing).state === "open";
          const inner = (
            <div className={cn("flex items-center gap-4 rounded-2xl border-2 bg-card p-4 transition", unlocked ? "border-border hover:border-primary hover:shadow-card" : "border-border opacity-50")}>
              <div className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-hebrew text-2xl", done ? "bg-success text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                {done ? <Check className="h-6 w-6" /> : l.emoji}
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Lección {i + 1}</p>
                <p className="font-display text-lg text-foreground">{l.title}<En es={l.title} className="text-sm" /></p>
                <p className="text-sm text-muted-foreground">{l.items.length} elementos</p>
              </div>
              {!unlocked && <Lock className="h-5 w-5 text-muted-foreground" />}
            </div>
          );
          return <li key={l.id}>{unlocked ? <Link to="/leccion/$id" params={{ id: l.id }}>{inner}</Link> : inner}</li>;
        })}
      </ol>
      {!s.settings.swearing && <p className="mt-6 text-center text-sm text-muted-foreground">Activa 🌶️ Palabrotas arriba para desbloquear la lección de jerga.</p>}
    </Shell>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-primary-foreground/10 p-3">
      <div className="flex items-center justify-center gap-1 font-display text-2xl">{icon}{value}</div>
      <p className="text-xs opacity-80">{label}</p>
    </div>
  );
}
