"use client";

import { SITE } from "@/content/site";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { useMediaQuery } from "./hooks";

/**
 * Site title (top left): large serif capitals with wide tracking, set directly
 * on the landscape. Its ink flips to moonlit cream at night. When the desktop
 * panel is open and space is tight, it steps back so the controls can recentre.
 */
export function Header() {
  const night = useWorld((s) => s.night);
  const active = useWorld((s) => s.active);
  const side = useMediaQuery(`(min-width: ${PANEL.sideBreakpoint}px)`);
  const wide = useMediaQuery("(min-width: 1280px)");
  const hidden = active !== null && side && !wide;

  return (
    <>
      {/* phones, panel open: a soft wash behind the title row so it reads over close-up scenery */}
      <div
        aria-hidden
        className={[
          "pointer-events-none fixed inset-x-0 top-0 z-30 h-28 transition-opacity duration-700 md:hidden",
          active ? "opacity-100" : "opacity-0",
          night
            ? "bg-gradient-to-b from-[#141c30]/70 to-transparent"
            : "bg-gradient-to-b from-[#fbf8f1]/75 to-transparent",
        ].join(" ")}
      />
      <header
        className={[
          "pointer-events-none fixed isolate left-4 top-3.5 z-40 max-w-[calc(100vw-130px)] select-none transition-all duration-700 sm:left-6 sm:top-5 md:max-w-[calc(50vw-120px)]",
          active && side ? "xl:max-w-[290px]" : "",
          hidden ? "-translate-y-2 opacity-0" : "opacity-100",
          night
            ? "text-[#f6f1e4] [text-shadow:0_1px_14px_rgba(10,16,32,0.55)]"
            : "text-[#26302b] [text-shadow:0_1px_16px_rgba(251,248,241,0.7)]",
        ].join(" ")}
        aria-hidden={hidden}
      >
        {/* faint wash so the title reads over snow, trees or sky */}
        <span
          aria-hidden
          className={[
            "absolute -inset-x-10 -inset-y-8 -z-10 transition-colors duration-700",
            night
              ? "bg-[radial-gradient(ellipse_at_center,rgba(18,26,46,0.5)_0%,rgba(18,26,46,0.28)_45%,transparent_72%)]"
              : "bg-[radial-gradient(ellipse_at_center,rgba(251,248,241,0.85)_0%,rgba(251,248,241,0.5)_45%,transparent_72%)]",
          ].join(" ")}
        />
        <h1 className="font-serif text-[21px] font-medium uppercase leading-[1.05] tracking-[0.2em] sm:text-[26px] lg:text-[32px] lg:tracking-[0.24em]">
          {SITE.title}
        </h1>
        <p
          className={[
            "mt-1.5 flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.34em] transition-colors duration-700 sm:mt-2 sm:text-[10px]",
            night ? "text-[#c9d2e6]/85" : "text-[#55625b]",
          ].join(" ")}
        >
          <span aria-hidden className="h-px w-5 bg-current opacity-60 sm:w-7" />
          {SITE.subtitle}
        </p>
      </header>
    </>
  );
}
