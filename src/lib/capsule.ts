export type CapsuleSegment = "craft" | "work" | "theme" | "book";

export const capsuleHomeHref = "/";

export const capsuleSegments = ["craft", "work", "theme", "book"] as const;

export function activeCapsuleSegment(pathname: string): "craft" | "work" | null {
  if (pathname.startsWith("/craft")) return "craft";
  if (pathname.startsWith("/work")) return "work";
  return null;
}

export function capsuleHighlightIndex(pathname: string): number | null {
  const segment = activeCapsuleSegment(pathname);
  if (segment === "craft") return 0;
  if (segment === "work") return 1;
  return null;
}

export function themeToggleLabel(theme: "light" | "dark"): string {
  return theme === "dark" ? "Switch to light" : "Switch to dark";
}
