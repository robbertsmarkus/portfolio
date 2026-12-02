export type HeroPlacement = {
  position: "sticky" | "relative";
  top: "0px" | "auto";
};

/**
 * Only the hero pins, so the overview sheet can glide over it.
 * Reduced motion lets the hero scroll away with the rest of the page.
 */
export function heroPlacement(reducedMotion: boolean): HeroPlacement {
  if (reducedMotion) return { position: "relative", top: "auto" };
  return { position: "sticky", top: "0px" };
}
