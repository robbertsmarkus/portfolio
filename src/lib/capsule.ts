export type CapsuleSegment = "home" | "craft" | "work" | "theme" | "book";

export const capsuleHomeHref = "/";

export const capsuleSegments = ["home", "craft", "work", "theme", "book"] as const;

export function activeCapsuleSegment(pathname: string): "home" | "craft" | "work" | null {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/craft")) return "craft";
  if (pathname.startsWith("/work")) return "work";
  return null;
}

export function capsuleHighlightIndex(pathname: string): number | null {
  const segment = activeCapsuleSegment(pathname);
  if (segment === "home") return 0;
  if (segment === "craft") return 1;
  if (segment === "work") return 2;
  return null;
}

export function themeToggleLabel(theme: "light" | "dark"): string {
  return theme === "dark" ? "Switch to light" : "Switch to dark";
}
