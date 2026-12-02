/** Stick a sheet only once its bottom has reached the bottom of the viewport. */
export function sheetStickyTop(index: number, height: number, viewport: number): number {
  const reached = viewport - height;
  if (index === 0) return Math.min(0, reached);
  return reached;
}
