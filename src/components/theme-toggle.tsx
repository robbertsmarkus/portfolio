"use client";

import { useEffect, useState } from "react";

export type ThemeName = "light" | "dark";

export function toggleTheme(): ThemeName {
  const next: ThemeName = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  document.cookie = `theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event("themechange"));
  return next;
}

export function useTheme(): ThemeName {
  const [theme, setTheme] = useState<ThemeName>("light");
  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    window.addEventListener("themechange", read);
    return () => window.removeEventListener("themechange", read);
  }, []);
  return theme;
}

export function ThemeToggle() {
  function toggle() {
    toggleTheme();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="nav-link font-medium"
      aria-label="Toggle color theme"
    >
      <span className="only-dark">Light</span>
      <span className="only-light">Dark</span>
    </button>
  );
}
