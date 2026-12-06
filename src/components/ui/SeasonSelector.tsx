"use client";

import { motion } from "framer-motion";
import { useRef, type KeyboardEvent, type SVGProps } from "react";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { SEASONS, type Season } from "@/lib/world/seasons";
import { useMediaQuery } from "./hooks";
import { CAPS, CONTROL_H, FOCUS, GLASS, SLIDE } from "./styles";

const icon = (p: SVGProps<SVGSVGElement>) => ({
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

const ICONS: Record<Season, (p: SVGProps<SVGSVGElement>) => React.ReactElement> = {
  // five-petal blossom
  spring: (p) => (
    <svg {...icon(p)}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="12" cy="7.2" rx="2.9" ry="4" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  ),
  summer: (p) => (
    <svg {...icon(p)}>
      <circle cx="12" cy="12" r="4" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M12 2.5v2.5" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  ),
  autumn: (p) => (
    <svg {...icon(p)}>
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
      <path d="M5 19l8-8M10 14h-3M13 11V8" />
    </svg>
  ),
  winter: (p) => (
    <svg {...icon(p)}>
      {[0, 60, 120].map((a) => (
        <path key={a} d="M12 3v18" transform={`rotate(${a} 12 12)`} />
      ))}
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d="M9.5 4.5L12 6.5l2.5-2" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  ),
};

/**
 * Four-season selector (top centre). A radiogroup with arrow-key support;
 * the active season gets an animated pill.
 */
export function SeasonSelector() {
  const season = useWorld((s) => s.season);
  const setSeason = useWorld((s) => s.setSeason);
  const active = useWorld((s) => s.active);
  const side = useMediaQuery(`(min-width: ${PANEL.sideBreakpoint}px)`);
  const roomy = useMediaQuery("(min-width: 1100px)");
  // names are shown when there's room beside the title; otherwise icons only
  // (with the names kept for screen readers and as tooltips)
  const showLabels = roomy && !(active && side);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const i = SEASONS.findIndex((s) => s.id === season);
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + SEASONS.length) % SEASONS.length;
    setSeason(SEASONS[next].id);
    refs.current[next]?.focus();
  };

  // when the side panel is open, centre the selector over the visible world
  const left = active && side ? `calc((100vw - min(440px, 42vw) - ${PANEL.sideMargin}px) / 2)` : "50%";

  return (
    <div
      // phones: second row under the title; tablets & up: top centre
      className={[
        `pointer-events-none fixed top-[68px] z-40 -translate-x-1/2 transition-[left,opacity] ${SLIDE} md:top-5`,
        // phones: step out of the way while the bottom sheet is open (more room for the building)
        active && !side ? "invisible opacity-0" : "opacity-100",
      ].join(" ")}
      style={{ left }}
    >
      <div
        role="radiogroup"
        aria-label="Season"
        onKeyDown={onKey}
        className={`pointer-events-auto flex items-center gap-0.5 rounded-full p-1 ${CONTROL_H} ${GLASS}`}
      >
        {SEASONS.map((s, i) => {
          const checked = s.id === season;
          const Icon = ICONS[s.id];
          return (
            <button
              key={s.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => setSeason(s.id)}
              title={showLabels ? undefined : s.label}
              className={[
                `group relative flex h-full items-center gap-1.5 rounded-full transition-[color,padding] duration-300 ${CAPS} ${FOCUS}`,
                showLabels ? "px-4" : "px-3 sm:px-3.5",
                checked ? "text-white" : "text-[#5c6660] hover:text-[#2b3530]",
              ].join(" ")}
            >
              {checked && (
                <motion.span
                  layoutId="season-active"
                  className="absolute inset-0 rounded-full bg-[#2b3530]"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                <Icon className="transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                <span className={showLabels ? "" : "sr-only"}>{s.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
