"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import { SITE } from "@/content/site";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { CloseIcon, ExternalIcon, MailIcon } from "./icons";
import { FOCUS } from "./styles";

/**
 * Small contact card that rises from the footer's Contact button.
 * Content comes from `src/content/site.ts`. Closes on Esc, outside click,
 * or the button again.
 */
export function ContactCard({ anchor }: { anchor: RefObject<HTMLButtonElement | null> }) {
  const open = useWorld((s) => s.contactOpen);
  const setOpen = useWorld((s) => s.setContactOpen);
  const card = useRef<HTMLDivElement>(null);
  const { heading, note, email, links } = SITE.contact;
  const empty = !email && links.length === 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (card.current?.contains(t) || anchor.current?.contains(t)) return;
      setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    const focus = setTimeout(() => card.current?.focus({ preventScroll: true }), 50);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      clearTimeout(focus);
    };
  }, [open, setOpen, anchor]);

  // return focus to the button when the card closes
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) anchor.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open, anchor]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={card}
          role="dialog"
          aria-label="Contact"
          tabIndex={-1}
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-2 z-50 w-[min(340px,calc(100vw-16px))] origin-bottom-right rounded-[28px] border border-white/70 bg-[#fbf8f1]/92 p-6 text-[#2b3530] shadow-[0_24px_60px_-20px_rgba(43,53,48,0.45)] outline-none backdrop-blur-xl sm:right-5"
          style={{ bottom: PANEL.navHeight + 12 }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7fa595]">Contact</p>
              <h2 className="mt-2 font-serif text-3xl uppercase leading-none tracking-[0.08em]">{heading}</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close contact"
              className={`-mr-2 -mt-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#56605a] transition-colors hover:bg-[#2b3530]/5 hover:text-[#2b3530] ${FOCUS}`}
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>

          <p className="mt-4 text-[14px] leading-relaxed text-[#46504a]">{note}</p>

          <div className="mt-5 h-px bg-[#2b3530]/10" />

          {empty ? (
            <p className="mt-4 text-[12px] italic leading-relaxed text-[#7a837e]">
              [Add your email and links in src/content/site.ts]
            </p>
          ) : (
            <ul className="mt-3 space-y-1">
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className={`group -mx-3 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] transition-colors hover:bg-[#2b3530]/5 ${FOCUS}`}
                  >
                    <MailIcon width={16} height={16} className="text-[#7fa595]" />
                    <span className="truncate">{email}</span>
                  </a>
                </li>
              )}
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`group -mx-3 flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-[#2b3530]/5 ${FOCUS}`}
                  >
                    {l.label}
                    <ExternalIcon width={14} height={14} className="text-[#7a837e] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
