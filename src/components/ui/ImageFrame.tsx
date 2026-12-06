import Image from "next/image";
import type { ImageRef } from "@/content/types";
import { asset } from "@/lib/asset";
import { ImageIcon } from "./icons";

/** Image with caption; shows a soft placeholder frame when no `src` is set. */
export function ImageFrame({ image, aspect = "aspect-[4/3]", sizes = "(min-width: 768px) 400px, 90vw" }: { image: ImageRef; aspect?: string; sizes?: string }) {
  return (
    <figure className="space-y-1.5">
      <div className={`relative overflow-hidden rounded-2xl ${aspect} bg-gradient-to-br from-[#eef3ea] via-[#f4efe4] to-[#f6e3e3] ring-1 ring-[#e7e0d2]`}>
        {image.src ? (
          <Image src={asset(image.src)} alt={image.alt} fill sizes={sizes} className="object-cover" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#9aa49d]" role="img" aria-label={`${image.alt} (placeholder)`}>
            <div className="flex flex-col items-center gap-1.5">
              <ImageIcon width={22} height={22} />
              <span className="text-[10px] uppercase tracking-[0.2em]">{image.alt}</span>
            </div>
          </div>
        )}
      </div>
      {image.caption && <figcaption className="text-xs italic text-[#7b847e]">{image.caption}</figcaption>}
    </figure>
  );
}
