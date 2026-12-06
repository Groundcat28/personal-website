/**
 * Shared interface styling, so every floating control reads as one family:
 * warm translucent "paper" islands with soft blur and a low, diffuse shadow.
 */
export const GLASS =
  "border border-white/70 bg-[#fbf8f1]/78 shadow-[0_10px_40px_-14px_rgba(43,53,48,0.35)] backdrop-blur-xl";

/** Small uppercase interface text. */
export const CAPS = "text-[10.5px] font-medium uppercase tracking-[0.18em] sm:text-[11px]";

/** Focus ring used by every control. */
export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#7fa595]/70";

/** Shared slide easing for controls that move aside when the panel opens. */
export const SLIDE = "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Control height: mobile / ≥sm. Season selector, toggle and footer islands all match. */
export const CONTROL_H = "h-[46px] sm:h-[50px]";
