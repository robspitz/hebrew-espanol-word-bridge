// Decides whether to show the "Añade Gesher a tu pantalla de inicio" hint.
export const INSTALL_HINT_KEY = "gesher-install-hint-dismissed";

export function shouldShowInstallHint(env: {
  userAgent: string;
  maxTouchPoints: number;
  standalone: boolean;
  dismissed: boolean;
}): boolean {
  if (env.dismissed || env.standalone) return false;
  const ua = env.userAgent;
  // iPadOS reports itself as a Mac; touch points tell them apart.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && env.maxTouchPoints > 1);
  if (!ios) return false;
  // Other iOS browsers and in-app browsers have no "Añadir a pantalla de inicio" in the same place.
  const safari = /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\/|Instagram|FBAN|FBAV|Line\//.test(ua);
  return safari;
}
