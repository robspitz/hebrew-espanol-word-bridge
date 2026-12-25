// The only place the offline service worker is registered.
// It never runs in development, inside an iframe or on Lovable preview addresses,
// and it removes a stale worker in those places. `?sw=off` switches it off anywhere.
const SW_PATH = "/sw.js";
const PREVIEW_PARENTS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_LABEL = /^project--.+-dev$/;

export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  const label = host.split(".")[0] ?? "";
  if (PREVIEW_PARENTS.some((p) => host.endsWith(p)) && (PREVIEW_LABEL.test(label) || DEV_LABEL.test(label))) return true;
  for (const d of ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"]) {
    if (host === d || host.endsWith(`.${d}`)) return true;
  }
  return false;
}

export function canRegisterServiceWorker(env: { prod: boolean; framed: boolean; hostname: string; search: string }): boolean {
  if (!env.prod || env.framed) return false;
  if (isPreviewHost(env.hostname)) return false;
  if (new URLSearchParams(env.search).get("sw") === "off") return false;
  return true;
}

async function unregisterAppWorkers() {
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.allSettled(
    regs
      .filter((r) => [r.active, r.waiting, r.installing].some((w) => w && new URL(w.scriptURL).pathname === SW_PATH))
      .map((r) => r.unregister()),
  );
}

async function warmPages(registration: ServiceWorkerRegistration) {
  // The worker only keeps pages loaded after it took control, so store the home page and this page now.
  const cache = await caches.open(`workbox-runtime-${registration.scope}`);
  for (const path of new Set(["/", window.location.pathname])) {
    if (!(await cache.match(path))) await cache.add(path);
  }
}

export async function setupOfflineSupport(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  let framed = true;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  const ok = canRegisterServiceWorker({
    prod: import.meta.env.PROD,
    framed,
    hostname: window.location.hostname,
    search: window.location.search,
  });
  try {
    if (!ok) {
      await unregisterAppWorkers();
      return;
    }
    const registration = await navigator.serviceWorker.register(SW_PATH, { scope: "/" });
    await navigator.serviceWorker.ready;
    await warmPages(registration);
  } catch {
    // Offline support is optional: the app keeps working online.
  }
}
