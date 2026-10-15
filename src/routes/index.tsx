import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Lock, Flame, Star, Repeat } from "lucide-react";
import { Shell } from "@/components/ui-bits";
import { ADULT_IDS, LESSONS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ivrit — Aprende hebreo desde el español" },
      { name: "description", content: "Lecciones, tarjetas y quizzes con repaso espaciado para aprender hebreo en español, desde el alfabeto." },
      { property: "og:title", content: "Ivrit — Aprende hebreo desde el español" },
      { property: "og:description", content: "Del alefbet a las primeras frases, con audio, vocales opcionales y repaso espaciado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const s = useStore();
  const now = Date.now();
  const due = Object.entries(s.cards).filter(([id, c]) => c.due <= now && (s.settings.swearing || !ADULT_IDS.has(id.split(":")[0] ?? ""))).length;
  const learned = Object.keys(s.cards).length;
  const lessons = LESSONS.filter((l) => !l.adult || s.settings.swearing);

  return (
    <Shell>
      <section className="rounded-3xl bg-hero p-6 text-primary-foreground shadow-card sm:p-8">
        <p className="font-hebrew text-lg opacity-80" dir="rtl">!בּוֹא נִלְמַד</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl">¡Vamos a aprender hebreo!</h1>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <Stat icon={<Flame className="h-5 w-5" />} value={s.streak.count} label="días seguidos" />
          <Stat icon={<Star className="h-5 w-5" />} value={s.xp} label="puntos" />
          <Stat icon={<Repeat className="h-5 w-5" />} value={learned} label="tarjetas" />
        </div>
        <Link to="/repaso" className={cn("mt-6 flex items-center justify-center gap-2 rounded-2xl py-4 font-semibold transition", due ? "bg-background text-foreground hover:scale-[1.01]" : "bg-primary-foreground/15")}>
          {due ? `Repasar ahora · ${due} pendientes` : "Repaso al día ✓ — tarjetas libres"}
        </Link>
      </section>

      <h2 className="mt-10 font-display text-2xl text-foreground">Tu camino</h2>
      <ol className="mt-4 space-y-3">
        {lessons.map((l, i) => {
          const done = s.completed.includes(l.id);
          const unlocked = i === 0 || s.completed.includes(lessons[i - 1]!.id) || done;
          const inner = (
            <div className={cn("flex items-center gap-4 rounded-2xl border-2 bg-card p-4 transition", unlocked ? "border-border hover:border-primary hover:shadow-card" : "border-border opacity-50")}>
              <div className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-hebrew text-2xl", done ? "bg-success text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                {done ? <Check className="h-6 w-6" /> : l.emoji}
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Lección {i + 1}</p>
                <p className="font-display text-lg text-foreground">{l.title}</p>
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
