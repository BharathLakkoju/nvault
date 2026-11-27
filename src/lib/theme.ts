/**
 * Theme model
 * -----------
 * Marketing is always light on the Santorini print (cream, navy, sunset). The
 * in-app shell (`data-app` on `<html>`) uses the same tokens in light mode and
 * `#020202` surface layers in dark (`mode` light / dark / system).
 *
 * Applying the choice has to happen before first paint to avoid a flash, so
 * the same logic is inlined as a blocking script in the root layout. Keep
 * THEME_INIT_SCRIPT in sync with `applyTheme` below.
 */

export type ThemeMode = "light" | "dark" | "system";

export const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "system"];

export const DEFAULT_MODE: ThemeMode = "system";

export const MODE_STORAGE_KEY = "nvault.theme.mode";

/** Routes wrapped in `AppShell` where appearance preferences apply. */
export const DASHBOARD_APP_PATH_RE =
  /^\/(?:dashboard|projects|settings|organizations|invite|device)(?:\/|$)/;

export function isDashboardAppPath(pathname: string): boolean {
  return DASHBOARD_APP_PATH_RE.test(pathname);
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

export function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

/** Whether the dark palette should be active for a given mode. */
export function resolveDark(mode: ThemeMode): boolean {
  return mode === "dark" || (mode === "system" && systemPrefersDark());
}

export function applyTheme(mode: ThemeMode, app: boolean): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const dark = app && resolveDark(mode);
  root.classList.toggle("dark", dark);
  if (app) root.dataset.app = "1";
  else delete root.dataset.app;
}

/**
 * Run `fn` with all CSS transitions/animations suppressed, then restore them on
 * the next frame. Switching mode changes CSS custom properties that many
 * elements resolve through `transition-colors`; without this, Chromium leaves
 * some of those elements mid-interpolation and they visually lag the switch.
 */
export function withTransitionsDisabled(fn: () => void): void {
  if (typeof document === "undefined") {
    fn();
    return;
  }
  const root = document.documentElement;
  root.classList.add("nv-suppress-transitions");
  fn();
  // Force a style flush so the suppression class takes effect for this change.
  window.getComputedStyle(document.body).opacity;
  window.requestAnimationFrame(() => root.classList.remove("nv-suppress-transitions"));
}

export function readStoredMode(): ThemeMode {
  if (typeof localStorage === "undefined") return DEFAULT_MODE;
  try {
    const raw = localStorage.getItem(MODE_STORAGE_KEY);
    return isThemeMode(raw) ? raw : DEFAULT_MODE;
  } catch {
    return DEFAULT_MODE;
  }
}

/**
 * Blocking script injected into <head> so the theme is applied before the
 * first paint. Mirrors the helpers above; kept dependency-free and tiny.
 */
export const THEME_INIT_SCRIPT = `(function(){try{
var p=location.pathname;
var themed=/^\\/(?:dashboard|projects|settings|organizations|invite|device)(?:\\/|$)/.test(p);
var r=document.documentElement;
if(!themed){
r.classList.remove("dark");
r.removeAttribute("data-app");
return;
}
r.setAttribute("data-app","1");
var m=localStorage.getItem(${JSON.stringify(MODE_STORAGE_KEY)});
if(m!=="light"&&m!=="dark"&&m!=="system")m=${JSON.stringify(DEFAULT_MODE)};
var dark=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);
r.classList.toggle("dark",dark);
}catch(e){}})();`;
