import type { Card, ContentSection, LinkItem } from "@/content/types";
import { ExternalIcon } from "./icons";
import { ImageFrame } from "./ImageFrame";

function SectionHeading({ children }: { children: string }) {
  return (
    <h3 className="mb-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#6f7a73]">
      <span>{children}</span>
      <span className="h-px flex-1 bg-[#e3dccd]" />
    </h3>
  );
}

function SmartLink({ link, className, children }: { link: LinkItem; className?: string; children: React.ReactNode }) {
  const external = /^https?:\/\//.test(link.href);
  return (
    <a
      href={link.href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

function ProjectCard({ card }: { card: Card }) {
  return (
    <article className="rounded-2xl border border-[#ebe4d6] bg-white/70 p-4 shadow-[0_1px_0_rgba(0,0,0,0.02)] transition-colors hover:bg-white">
      {card.image && (
        <div className="mb-3">
          <ImageFrame image={card.image} aspect="aspect-[16/9]" />
        </div>
      )}
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="font-serif text-lg leading-snug text-[#2b3530]">{card.title}</h4>
        {card.subtitle && <span className="shrink-0 text-[11px] text-[#8a928c]">{card.subtitle}</span>}
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-[#56605a]">{card.description}</p>
      {Boolean(card.tags?.length || card.links?.length) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {card.tags?.map((t) => (
            <span key={t} className="rounded-full bg-[#eef3ec] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#5f7a6b]">
              {t}
            </span>
          ))}
          {card.links?.map((l) => (
            <SmartLink key={l.href + l.label} link={l} className="ml-auto inline-flex items-center gap-1 text-xs text-[#2b3530] underline decoration-[#cfc6b4] underline-offset-4 hover:decoration-[#2b3530]">
              {l.label}
            </SmartLink>
          ))}
        </div>
      )}
    </article>
  );
}

export function PanelSection({ section }: { section: ContentSection }) {
  switch (section.type) {
    case "text":
      return (
        <section>
          <SectionHeading>{section.heading}</SectionHeading>
          <div className="space-y-3 text-[15px] leading-relaxed text-[#46504a]">
            {section.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      );
    case "cards":
      return (
        <section>
          <SectionHeading>{section.heading}</SectionHeading>
          <div className="grid gap-3">
            {section.cards.map((c, i) => (
              <ProjectCard key={i} card={c} />
            ))}
          </div>
        </section>
      );
    case "list":
      return (
        <section>
          <SectionHeading>{section.heading}</SectionHeading>
          <ul className="divide-y divide-[#ece6da]">
            {section.items.map((it, i) => (
              <li key={i} className="py-2.5">
                <p className="font-serif text-base text-[#2b3530]">{it.label}</p>
                {it.detail && <p className="text-sm text-[#6b746f]">{it.detail}</p>}
              </li>
            ))}
          </ul>
        </section>
      );
    case "gallery":
      return (
        <section>
          <SectionHeading>{section.heading}</SectionHeading>
          <div className="grid grid-cols-2 gap-3">
            {section.images.map((img, i) => (
              <ImageFrame key={i} image={img} sizes="(min-width: 768px) 200px, 45vw" />
            ))}
          </div>
        </section>
      );
    case "links":
      return (
        <section>
          <SectionHeading>{section.heading}</SectionHeading>
          <ul className="space-y-2">
            {section.links.map((l, i) => (
              <li key={i}>
                <SmartLink link={l} className="group inline-flex items-center gap-2 text-sm text-[#2b3530] underline decoration-[#cfc6b4] underline-offset-4 hover:decoration-[#2b3530]">
                  {l.label}
                  <ExternalIcon width={14} height={14} className="opacity-50 transition-opacity group-hover:opacity-100" />
                </SmartLink>
              </li>
            ))}
          </ul>
        </section>
      );
  }
}
