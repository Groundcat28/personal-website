"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { LOCATIONS } from "@/lib/world/layout";
import { MapIcon } from "./icons";

/** Bottom navigation: overview + one entry per location. Hover mirrors into the 3D world. */
export function BottomNav() {
  const active = useWorld((s) => s.active);
  const hovered = useWorld((s) => s.hovered);
  const select = useWorld((s) => s.select);
  const setHovered = useWorld((s) => s.setHovered);
  const unhover = useWorld((s) => s.unhover);
  const listRef = useRef<HTMLUListElement>(null);

  // keep the current item visible when the bar scrolls horizontally (mobile)
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  return (
    <nav
      aria-label="Locations"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-2 pb-[max(10px,env(safe-area-inset-bottom))]"
      style={{ minHeight: PANEL.navHeight }}
    >
      <ul ref={listRef} className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/70 bg-[#fbf8f1]/80 p-1.5 shadow-[0_10px_40px_-12px_rgba(43,53,48,0.35)] backdrop-blur-xl">
        <li>
          <NavButton
            label="Overview"
            current={active === null}
            onClick={() => select(null)}
            icon={<MapIcon width={15} height={15} />}
          />
        </li>
        <li aria-hidden className="mx-1 h-5 w-px shrink-0 bg-[#2b3530]/10" />
        {LOCATIONS.map((loc) => (
          <li key={loc.id}>
            <NavButton
              label={loc.label}
              current={active === loc.id}
              highlighted={hovered === loc.id}
              onClick={() => select(loc.id)}
              onEnter={() => setHovered(loc.id)}
              onLeave={() => unhover(loc.id)}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function NavButton({
  label,
  current,
  highlighted,
  icon,
  onClick,
  onEnter,
  onLeave,
}: {
  label: string;
  current: boolean;
  highlighted?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
  onEnter?: () => void;
  onLeave?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={(e) => e.pointerType === "mouse" && onEnter?.()}
      onPointerLeave={() => onLeave?.()}
      onFocus={onEnter}
      onBlur={onLeave}
      aria-current={current ? "page" : undefined}
      className={[
        "relative flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[10.5px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 sm:px-4 sm:text-[11px]",
        current ? "text-white" : highlighted ? "text-[#2b3530]" : "text-[#5c6660] hover:text-[#2b3530]",
      ].join(" ")}
    >
      {current && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-full bg-[#2b3530]"
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
        />
      )}
      {!current && highlighted && <span className="absolute inset-0 rounded-full bg-[#2b3530]/[0.06]" />}
      <span className="relative flex items-center gap-1.5">
        {icon}
        {label}
      </span>
    </button>
  );
}
