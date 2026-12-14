import Image from "next/image";
import { institutionVisual } from "@/config/images";
import type { Institution } from "@/lib/types";

/**
 * Fills its (relative, sized) parent with the institution's real campus photo,
 * its official logo on a glowing plate, or an initials badge.
 */
export function InstitutionCover({
  institution,
  sizes,
  size = "md",
  decorative = true,
  priority = false,
}: {
  institution: Pick<Institution, "id" | "name">;
  sizes: string;
  size?: "sm" | "md" | "lg";
  /** true on cards where the name is written next to it */
  decorative?: boolean;
  priority?: boolean;
}) {
  const v = institutionVisual(institution);

  if (v.kind === "photo") {
    return (
      <>
        <Image
          src={v.image.src}
          alt={decorative ? "" : v.image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 group-hover:scale-110 group-hover/card:scale-110"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-950/75 via-transparent" />
      </>
    );
  }

  const plate = { sm: "h-[62%]", md: "h-[64%]", lg: "h-32 sm:h-40" }[size];
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-brand-800 via-brand-600 to-leaf-700">
      {/* soft sunrise glow behind the plate */}
      <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun-400/35 blur-2xl" />
      <div aria-hidden="true" className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
      <div aria-hidden="true" className="absolute -bottom-8 -left-4 h-20 w-20 rounded-full bg-white/10" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={`relative flex aspect-square ${plate} items-center justify-center rounded-3xl p-3 ${v.kind === "logo" && v.logo.dark ? "bg-brand-950" : "bg-white"} shadow-[0_10px_40px_-8px_rgb(0_0_0/0.45)] ring-4 ring-white/30 transition-transform duration-500 group-hover:scale-105 group-hover/card:scale-105`}
        >
          {v.kind === "logo" ? (
            <div className="relative h-full w-full">
              <Image
                src={v.logo.src}
                alt={decorative ? "" : `${institution.name} logo`}
                fill
                sizes="160px"
                priority={priority}
                unoptimized={v.logo.src.endsWith(".svg")}
                className="object-contain"
              />
            </div>
          ) : (
            <span
              aria-hidden={decorative || undefined}
              className={`bg-gradient-to-br from-brand-700 to-leaf-600 bg-clip-text font-display font-extrabold tracking-tight text-transparent ${
                size === "lg" ? "text-4xl sm:text-5xl" : v.text.length > 3 ? "text-xl" : "text-2xl sm:text-3xl"
              }`}
            >
              {v.text}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
