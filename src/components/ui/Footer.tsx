"use client";

import { motion } from "framer-motion";
import { Fragment, useEffect, useRef } from "react";
import { useWorld } from "@/lib/store";
import { PANEL } from "@/lib/ui";
import { LOCATIONS } from "@/lib/world/layout";
import { ContactCard } from "./ContactCard";
import { CompassIcon, MailIcon } from "./icons";
import { CAPS, FOCUS, GLASS } from "./styles";

/** Footer island height (px): 44px buttons + padding + border. */
const ISLAND = "h-[54px] sm:h-[58px]";

/**
 * Footer: Map (back to the overview) · the six locations · Contact.
 * One row on every screen size; the location list scrolls sideways on
 * narrow screens, and the side buttons collapse to round icons.
 */
export function Footer() {
  const active = useWorld((s) => s.active);
  const select = useWorld((s) => s.select);
  const contactOpen = useWorld((s) => s.contactOpen);
  const setContactOpen = useWorld((s) => s.setContactOpen);
  const contactButton = useRef<HTMLButtonElement>(null);

  return (
    <>
      <footer
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-between gap-2 px-2 pb-[max(10px,env(safe-area-inset-bottom))] sm:gap-3 sm:px-5 sm:pb-5"
        style={{ minHeight: PANEL.navHeight }}
      >
        <div className="flex shrink-0 justify-start wide:w-[148px]">
          <SideButton
            label="Map"
            ariaLabel="Map overview"
            icon={<CompassIcon width={17} height={17} />}
            pressed={active === null}
            onClick={() => select(null)}
          />
        </div>

        <LocationNav />

        <div className="flex shrink-0 justify-end wide:w-[148px]">
          <SideButton
            ref={contactButton}
            label="Contact"
            ariaLabel="Contact"
            icon={<MailIcon width={17} height={17} />}
            pressed={contactOpen}
            expanded={contactOpen}
            onClick={() => setContactOpen(!contactOpen)}
          />
        </div>
      </footer>
      <ContactCard anchor={contactButton} />
    </>
  );
}

function SideButton({
  ref,
  label,
  ariaLabel,
  icon,
  pressed,
  expanded,
  onClick,
}: {
  ref?: React.Ref<HTMLButtonElement>;
  label: string;
  ariaLabel: string;
  icon: React.ReactNode;
  pressed: boolean;
  expanded?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={expanded === undefined ? pressed : undefined}
      aria-expanded={expanded}
      title={label}
      className={[
        "group pointer-events-auto flex shrink-0 items-center justify-center gap-2 rounded-full transition-colors duration-300",
        ISLAND,
        "w-[54px] sm:w-[58px] wide:w-auto wide:px-5",
        CAPS,
        FOCUS,
        GLASS,
        pressed ? "text-[#2b3530]" : "text-[#5c6660] hover:text-[#2b3530]",
      ].join(" ")}
    >
      <span className="transition-transform duration-500 group-hover:rotate-[20deg]">{icon}</span>
      <span className="hidden wide:inline">{label}</span>
      {/* small indicator dot when this view is the current one */}
      <span
        aria-hidden
        className={`hidden h-1 w-1 rounded-full bg-[#7fa595] transition-opacity duration-300 wide:block ${pressed ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
}

/** The six locations. Hover mirrors into the 3D world. */
function LocationNav() {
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
    <nav aria-label="Locations" className="flex min-w-0 flex-1 justify-center">
      <ul
        ref={listRef}
        className={`no-scrollbar nav-fade pointer-events-auto flex max-w-full items-center overflow-x-auto rounded-full p-[5px] sm:p-1.5 ${ISLAND} ${GLASS}`}
      >
        {LOCATIONS.map((loc, i) => (
          <Fragment key={loc.id}>
            {i > 0 && (
              <li aria-hidden className="hidden h-[3px] w-[3px] shrink-0 rounded-full bg-[#2b3530]/20 lg:block" />
            )}
            <li className="h-full shrink-0">
              <NavButton
                label={loc.label}
                current={active === loc.id}
                highlighted={hovered === loc.id}
                onClick={() => select(loc.id)}
                onEnter={() => setHovered(loc.id)}
                onLeave={() => unhover(loc.id)}
              />
            </li>
          </Fragment>
        ))}
      </ul>
    </nav>
  );
}

function NavButton({
  label,
  current,
  highlighted,
  onClick,
  onEnter,
  onLeave,
}: {
  label: string;
  current: boolean;
  highlighted?: boolean;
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
        "relative flex h-full shrink-0 items-center whitespace-nowrap rounded-full px-3.5 transition-colors duration-300 sm:px-4",
        CAPS,
        FOCUS,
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
      <span className="relative">{label}</span>
    </button>
  );
}
