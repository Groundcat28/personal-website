/**
 * Layout constants shared by the HTML panel and the 3D camera, so the camera
 * can frame the focused building in the part of the screen left uncovered.
 */
export const PANEL = {
  /** At or above this width the panel docks to the right; below, it's a bottom sheet. */
  sideBreakpoint: 768,
  sideWidth: (viewportWidth: number) => Math.min(440, viewportWidth * 0.42),
  sideMargin: 20,
  /** Bottom sheet height as a fraction of the viewport. */
  sheetFraction: 0.56,
  /** Height reserved for the footer bar (px). */
  navHeight: 78,
  /** Mobile: height of the title/toggle row kept clear above a focused building (px). */
  mobileTopInset: 64,
} as const;

export const isSidePanel = (viewportWidth: number) => viewportWidth >= PANEL.sideBreakpoint;
