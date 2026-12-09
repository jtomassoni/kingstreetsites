"use client";

import { useLayoutEffect } from "react";
import {
  THEME_ROOT_SELECTOR,
  clearDocumentTheme,
  isTheme,
} from "@meals/lib/theme";

/**
 * Portaled dialogs render under <body>, so they only see tokens set on <html>.
 * Mirror the meals theme there, and clear it when leaving the app.
 */
export function ThemeRoot() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const meals = document.querySelector(THEME_ROOT_SELECTOR);
      const theme = meals?.getAttribute("data-theme");
      if (!isTheme(theme)) return;
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
    };

    sync();
    const meals = document.querySelector(THEME_ROOT_SELECTOR);
    const observer = new MutationObserver(sync);
    if (meals) {
      observer.observe(meals, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }

    return () => {
      observer.disconnect();
      clearDocumentTheme();
    };
  }, []);

  return null;
}
