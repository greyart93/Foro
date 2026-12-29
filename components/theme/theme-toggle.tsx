"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "aurelia-theme";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle({ className, label = false }: { className?: string; label?: boolean }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next: Theme = event.newValue === "light" ? "light" : "dark";
      applyTheme(next);
      setTheme(next);
    };
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onMedia = (event: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        // storage blocked; follow system changes
      }
      const next: Theme = event.matches ? "light" : "dark";
      applyTheme(next);
      setTheme(next);
    };

    window.addEventListener("storage", onStorage);
    media.addEventListener("change", onMedia);
    return () => {
      window.removeEventListener("storage", onStorage);
      media.removeEventListener("change", onMedia);
    };
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // storage blocked; the choice lasts for this page view
    }
    setTheme(next);
  }

  const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={nextLabel}
      title={nextLabel}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line-2 bg-transparent px-2.5 text-[13px] text-fg transition-colors hover:border-line-2 hover:bg-ghost",
        !label && "w-9 px-0",
        className,
      )}
    >
      <Sun aria-hidden="true" className="size-4 light:hidden" />
      <Moon aria-hidden="true" className="hidden size-4 light:block" />
      {label ? <span className="hidden sm:inline">{theme === "dark" ? "Light mode" : "Dark mode"}</span> : null}
    </button>
  );
}
