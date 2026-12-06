"use client";

import { motion } from "framer-motion";
import type { SVGProps } from "react";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { useMediaQuery } from "./hooks";
import { CONTROL_H, FOCUS, SLIDE } from "./styles";

const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

const Sun = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4.2" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} d="M12 2.3v2.4" transform={`rotate(${a} 12 12)`} />
    ))}
  </svg>
);

const Moon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M19.5 14.5A7.8 7.8 0 019.5 4.5a7.8 7.8 0 1010 10z" />
  </svg>
);

/**
 * Pill-shaped sun/moon switch (top right). The knob slides to the active
 * side and the track turns to a starry night blue.
 */
export function DayNightToggle() {
  const night = useWorld((s) => s.night);
  const setNight = useWorld((s) => s.setNight);
  const active = useWorld((s) => s.active);
  const side = useMediaQuery(`(min-width: ${PANEL.sideBreakpoint}px)`);

  // step aside when the desktop panel occupies the right edge
  const right = active && side ? `calc(min(440px, 42vw) + ${PANEL.sideMargin + 12}px)` : undefined;

  return (
    <div
      className={`fixed right-3 top-3 z-40 transition-[right] ${SLIDE} sm:right-5 sm:top-5`}
      style={right ? { right } : undefined}
    >
      <button
        type="button"
        role="switch"
        aria-checked={night}
        aria-label="Night mode"
        title={night ? "Switch to day" : "Switch to night"}
        onClick={() => setNight(!night)}
        className={[
          `group relative flex w-[86px] items-center rounded-full border p-1 shadow-[0_10px_40px_-14px_rgba(43,53,48,0.35)] backdrop-blur-xl transition-colors duration-700 sm:w-[94px] ${CONTROL_H} ${FOCUS}`,
          night ? "border-white/15 bg-[#1d2944]/82 hover:bg-[#243152]/90" : "border-white/70 bg-[#fbf8f1]/78 hover:bg-[#fbf8f1]/92",
        ].join(" ")}
      >
        {/* tiny stars on the night track */}
        <span aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${night ? "opacity-100" : "opacity-0"}`}>
          <span className="absolute left-[18%] top-[30%] h-0.5 w-0.5 rounded-full bg-white/80" />
          <span className="absolute left-[30%] top-[62%] h-[3px] w-[3px] rounded-full bg-white/60" />
          <span className="absolute left-[42%] top-[38%] h-0.5 w-0.5 rounded-full bg-white/70" />
        </span>

        <span className="relative z-10 flex w-full justify-between px-[10px] sm:px-3">
          <Sun className={`transition-[color,transform] duration-500 ${night ? "text-white/50 group-hover:rotate-45 group-hover:text-white/80" : "text-white"}`} />
          <Moon className={`transition-[color,transform] duration-500 ${night ? "text-[#1d2944]" : "text-[#5c6660] group-hover:-rotate-12 group-hover:text-[#2b3530]"}`} />
        </span>

        <motion.span
          aria-hidden
          className={`absolute top-1 h-9 w-9 rounded-full shadow-md transition-colors duration-500 sm:h-10 sm:w-10 ${night ? "bg-[#f3eedc] shadow-[0_0_18px_rgba(243,238,220,0.45)]" : "bg-[#2b3530]"}`}
          initial={false}
          animate={{ left: night ? "calc(100% - 4px)" : "4px", x: night ? "-100%" : "0%" }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        />
      </button>
    </div>
  );
}
