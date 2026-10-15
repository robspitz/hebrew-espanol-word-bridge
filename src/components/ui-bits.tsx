import { Link } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { stripNiqqud, type Item } from "@/lib/content";
import { speak } from "@/lib/learn";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function He({ text, className }: { text: string; className?: string }) {
  const { settings } = useStore();
  return (
    <span dir="rtl" lang="he" className={cn("font-hebrew", className)}>
      {settings.niqqud ? text : stripNiqqud(text)}
    </span>
  );
}

export function SpeakButton({ item, className }: { item: Item; className?: string }) {
  return (
    <button
      type="button"
      aria-label="Escuchar pronunciación"
      onClick={(e) => { e.stopPropagation(); speak(item.say ?? item.he); }}
      className={cn("inline-flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition hover:scale-105 active:scale-95", className)}
    >
      <Volume2 className="h-5 w-5" />
    </button>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      className={cn("rounded-full border px-3 py-1 text-xs font-medium transition", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}
    >
      {label}
    </button>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const s = useStore();
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-hebrew text-2xl text-primary">עִבְרִית</span>
            <span className="font-display text-lg text-foreground">Ivrit</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Toggle label="Vocales" on={s.settings.niqqud} onChange={(v) => actions.setSetting("niqqud", v)} />
            <Toggle label="Pronunciación" on={s.settings.translit} onChange={(v) => actions.setSetting("translit", v)} />
            <Toggle label="🌶️ Palabrotas" on={s.settings.swearing} onChange={(v) => actions.setSetting("swearing", v)} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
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
