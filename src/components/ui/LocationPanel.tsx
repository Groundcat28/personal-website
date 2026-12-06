"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { CONTENT } from "@/content";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { LOCATIONS } from "@/lib/world/layout";
import { useMediaQuery } from "./hooks";
import { ArrowLeft, ArrowRight, CloseIcon, MapIcon } from "./icons";
import { ImageFrame } from "./ImageFrame";
import { PanelSection } from "./PanelSections";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Content panel for the active location: docked right on desktop, a bottom
 * sheet on mobile. Content cross-fades when switching between locations.
 */
export function LocationPanel() {
  const active = useWorld((s) => s.active);
  const select = useWorld((s) => s.select);
  const side = useMediaQuery(`(min-width: ${PANEL.sideBreakpoint}px)`);

  const index = active ? LOCATIONS.findIndex((l) => l.id === active) : -1;
  const content = active ? CONTENT[active] : null;
  const prev = index >= 0 ? LOCATIONS[(index - 1 + LOCATIONS.length) % LOCATIONS.length] : null;
  const next = index >= 0 ? LOCATIONS[(index + 1) % LOCATIONS.length] : null;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    scrollRef.current?.scrollTo({ top: 0 });
    // move focus into the panel for keyboard / screen-reader users
    const t = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 350);
    return () => clearTimeout(t);
  }, [active]);

  const hidden = side ? { x: "110%", opacity: 0 } : { y: "105%", opacity: 0 };

  return (
    <AnimatePresence>
      {content && (
        <motion.aside
          key="panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="location-title"
          initial={hidden}
          animate={{ x: 0, y: 0, opacity: 1 }}
          exit={hidden}
          transition={{ duration: 0.6, ease: EASE }}
          className="fixed z-30 flex flex-col overflow-hidden border border-white/70 bg-[#fbf8f1]/88 text-[#2b3530] shadow-[0_20px_60px_-20px_rgba(43,53,48,0.35)] backdrop-blur-xl
            inset-x-2 rounded-[28px]
            md:inset-x-auto md:right-5 md:top-5 md:rounded-[32px]"
          style={
            side
              ? { width: `min(440px, 42vw)`, bottom: PANEL.navHeight + 16 }
              : { height: `${PANEL.sheetFraction * 100}dvh`, bottom: PANEL.navHeight + 4 }
          }
        >
          {!side && <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-[#2b3530]/15" aria-hidden />}

          {/* top bar */}
          <div className="flex shrink-0 items-center justify-between px-5 pt-3 md:px-7 md:pt-5">
            <button
              type="button"
              onClick={() => select(null)}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-[#56605a] transition-colors hover:bg-[#2b3530]/5 hover:text-[#2b3530]"
            >
              <MapIcon width={16} height={16} />
              Back to map
            </button>
            <button
              type="button"
              onClick={() => select(null)}
              aria-label="Close panel"
              className="grid h-10 w-10 place-items-center rounded-full text-[#56605a] transition-colors hover:bg-[#2b3530]/5 hover:text-[#2b3530]"
            >
              <CloseIcon />
            </button>
          </div>

          <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:px-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={content.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <header className="pb-6 pt-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7fa595]">
                    {String(index + 1).padStart(2, "0")} · {content.eyebrow}
                  </p>
                  <h2
                    id="location-title"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 font-serif text-4xl uppercase leading-none tracking-[0.08em] outline-none md:text-5xl"
                  >
                    {content.title}
                  </h2>
                  <p className="mt-3 font-serif text-lg italic text-[#6b746f]">{content.tagline}</p>
                  <p className="mt-4 text-[15px] leading-relaxed text-[#46504a]">{content.intro}</p>
                </header>

                {content.hero && (
                  <div className="mb-7">
                    <ImageFrame image={content.hero} aspect="aspect-[16/10]" />
                  </div>
                )}

                <div className="space-y-8">
                  {content.sections.map((s, i) => (
                    <PanelSection key={i} section={s} />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* prev / next */}
          {prev && next && (
            <nav aria-label="Other locations" className="flex shrink-0 items-center justify-between gap-2 border-t border-[#ebe4d6] px-4 py-3 md:px-6">
              <button
                type="button"
                onClick={() => select(prev.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-[#56605a] transition-colors hover:bg-[#2b3530]/5 hover:text-[#2b3530]"
              >
                <ArrowLeft width={15} height={15} />
                {prev.label}
              </button>
              <button
                type="button"
                onClick={() => select(next.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-[#56605a] transition-colors hover:bg-[#2b3530]/5 hover:text-[#2b3530]"
              >
                {next.label}
                <ArrowRight width={15} height={15} />
              </button>
            </nav>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
