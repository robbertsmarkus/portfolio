export type SheetKind = "hero" | "content";

export type SheetPlacement = {
  position: "sticky" | "relative";
  top: "0px" | "auto";
};

/**
 * The hero pins at the top so the first sheet can glide over it.
 * Content sheets stay in normal flow and are never covered by the next one.
 * Reduced motion releases the hero so the page scrolls as one column.
 */
export function sheetPlacement(kind: SheetKind, reducedMotion: boolean): SheetPlacement {
  if (kind === "hero" && !reducedMotion) {
    return { position: "sticky", top: "0px" };
  }
  return { position: "relative", top: "auto" };
}
