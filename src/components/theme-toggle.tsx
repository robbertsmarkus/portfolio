"use client";

export function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.cookie = `theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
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
