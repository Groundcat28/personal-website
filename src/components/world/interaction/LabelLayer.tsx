"use client";

import { useWorld } from "@/lib/store";
import { LOCATIONS } from "@/lib/world/layout";
import { labelElements as elements } from "./labelRegistry";

/** DOM overlay with one label per location. */
export function LabelLayer() {
  const active = useWorld((s) => s.active);
  const hovered = useWorld((s) => s.hovered);
  const select = useWorld((s) => s.select);
  const setHovered = useWorld((s) => s.setHovered);
  const unhover = useWorld((s) => s.unhover);
  const hidden = active !== null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden={hidden}>
      {LOCATIONS.map((loc) => {
        const highlighted = hovered === loc.id;
        return (
          <div
            key={loc.id}
            ref={(el) => {
              if (el) elements.set(loc.id, el);
              else elements.delete(loc.id);
            }}
            className="absolute left-0 top-0 will-change-transform"
            style={{ visibility: "hidden" }}
          >
            <button
              type="button"
              onClick={() => select(loc.id)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(loc.id)}
              onPointerLeave={() => unhover(loc.id)}
              onFocus={() => setHovered(loc.id)}
              onBlur={() => unhover(loc.id)}
              tabIndex={hidden ? -1 : 0}
              aria-label={`Visit ${loc.label}`}
              className={[
                "group flex flex-col items-center select-none whitespace-nowrap transition-all duration-500 ease-out",
                hidden ? "pointer-events-none translate-y-2 opacity-0" : "pointer-events-auto opacity-100",
                highlighted && !hidden ? "-translate-y-1.5" : "",
              ].join(" ")}
            >
              {/* the pill may slide sideways (--dx) to stay on screen; the stem stretches (--stem) to avoid neighbours */}
              <span
                data-pill
                style={{ transform: "translateX(var(--dx, 0px))" }}
                className={[
                  "rounded-full px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.2em] text-white shadow-[0_6px_20px_-6px_rgba(15,22,20,0.45)] backdrop-blur-md transition-colors duration-300 sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.22em]",
                  highlighted ? "bg-[#2b3530]/90" : "bg-[#2b3530]/60 group-hover:bg-[#2b3530]/85",
                ].join(" ")}
              >
                {loc.label}
              </span>
              <span className="w-px bg-white/70" style={{ height: "var(--stem, 12px)" }} />
              <span className={`h-1.5 w-1.5 rounded-full bg-white shadow transition-transform duration-300 ${highlighted ? "scale-150" : ""}`} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
