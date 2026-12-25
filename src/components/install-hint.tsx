import { useEffect, useState } from "react";
import { Share, SquarePlus, X } from "lucide-react";
import { INSTALL_HINT_KEY, shouldShowInstallHint } from "@/lib/install-hint";

export function InstallHint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(INSTALL_HINT_KEY) === "1";
    } catch {
      // Private mode: just show the hint.
    }
    const nav = navigator as Navigator & { standalone?: boolean };
    setShow(
      shouldShowInstallHint({
        userAgent: nav.userAgent,
        maxTouchPoints: nav.maxTouchPoints,
        standalone: nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches,
        dismissed,
      }),
    );
  }, []);

  if (!show) return null;

  const dismiss = () => {
    setShow(false);
    try {
      localStorage.setItem(INSTALL_HINT_KEY, "1");
    } catch {
      // Nothing to remember it with.
    }
  };

  return (
    <aside aria-label="Instalar Gesher" className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-2xl border border-border bg-card p-4 shadow-card">
      <div className="min-w-0">
        <p className="font-semibold text-foreground">Añade Gesher a tu pantalla de inicio</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Toca <Share aria-hidden className="inline h-4 w-4 align-text-bottom text-primary" /> <strong className="text-foreground">Compartir</strong> y luego{" "}
          <SquarePlus aria-hidden className="inline h-4 w-4 align-text-bottom text-primary" /> <strong className="text-foreground">Añadir a pantalla de inicio</strong>. Se abrirá a pantalla completa, como una app, y también sin conexión.
        </p>
      </div>
      <button type="button" onClick={dismiss} aria-label="Cerrar el aviso" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted">
        <X className="h-5 w-5" />
      </button>
    </aside>
  );
}
