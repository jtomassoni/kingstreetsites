export const THEME_STORAGE_KEY = "mealplan-theme";
export const THEME_ROOT_SELECTOR = ".tools-meals";

export type Theme = "light" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function readStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function systemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function resolveTheme(stored: Theme | null = readStoredTheme()): Theme {
  return stored ?? systemTheme();
}

function paintTheme(el: HTMLElement, theme: Theme) {
  el.dataset.theme = theme;
  el.style.colorScheme = theme;
}

export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.querySelectorAll(THEME_ROOT_SELECTOR).forEach((el) => {
    paintTheme(el as HTMLElement, theme);
  });
  // Dialogs, menus, and selects portal to <body>, outside .tools-meals.
  // The same tokens have to live on <html> or those layers go transparent.
  paintTheme(document.documentElement, theme);
}

export function clearDocumentTheme() {
  if (typeof document === "undefined") return;
  delete document.documentElement.dataset.theme;
  document.documentElement.style.colorScheme = "";
}

export function persistTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // private mode / blocked storage — theme still applies for this session
  }
  applyTheme(theme);
}
