"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SITE } from "@/content/site";
import { useWorld } from "@/lib/store";

/**
 * Covers the page while the 3D code downloads and the first frame renders,
 * then dissolves into the world (no flash of an empty canvas).
 */
export function Loader() {
  const ready = useWorld((s) => s.ready);
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.1, ease: [0.4, 0, 0.2, 1] } }}
          className="fixed inset-0 z-[60] grid place-items-center bg-[radial-gradient(ellipse_at_50%_40%,#eef4ef_0%,#dcebef_55%,#cfe0e6_100%)]"
        >
          <div className="flex flex-col items-center text-[#2b3530]">
            <p className="font-serif text-[26px] font-medium uppercase tracking-[0.24em] sm:text-[34px]">{SITE.title}</p>
            <div className="relative mt-6 h-px w-40 overflow-hidden bg-[#2b3530]/10">
              <motion.span
                className="absolute inset-y-0 w-1/3 bg-[#2b3530]/50"
                animate={{ x: ["-100%", "300%"] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.4em] text-[#6f7f78]">Growing the world</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
