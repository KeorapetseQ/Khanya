/**
 * All photos used on the site. To use your own photos:
 *   1. put the file in /public/images
 *   2. change `src` (and `alt`, `credit`) below
 * See the "Images" section in the README for the full list.
 */
export interface SiteImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: string;
  sourceUrl: string;
  /** Set when the license requires attribution (e.g. Creative Commons). Unsplash photos don't need it. */
  license?: { name: string; url: string };
  /** true = a real photo of that institution's campus (not a placeholder). */
  realCampus?: boolean;
}

export const images = {
  nulCampus: {
    src: "/images/nul-admin-block.jpg",
    alt: "The Administration Block of the National University of Lesotho in Roma, a two-storey yellow and sandstone building with a clock tower and the university's name on the front",
    width: 2174,
    height: 1449,
    credit: "K. Kendall",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:National_University_of_Lesotho_Administration_Block.jpg",
    license: { name: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    realCampus: true,
  },
  hero: {
    src: "/images/hero-sehlabathebe.jpg",
    alt: "A hiker with a red backpack walks across bright green highland grassland in Sehlabathebe, Lesotho, with mountains stretching to the horizon under a clear blue sky",
    width: 2000,
    height: 1600,
    credit: "Arthur Hickinbotham",
    sourceUrl: "https://unsplash.com/photos/BtCaXJ8BJjY",
  },
  mountainsLake: {
    src: "/images/lesotho-mountains-lake.jpg",
    alt: "Green mountains in Lesotho glowing in evening light above a long, winding lake",
    width: 1400,
    height: 933,
    credit: "Tatenda Mapigoti",
    sourceUrl: "https://unsplash.com/photos/5wtBRWXCQp8",
  },
  graduatesWalking: {
    src: "/images/graduates-walking.jpg",
    alt: "Two smiling women in green graduation gowns and caps walk together along a tree-lined road",
    width: 1400,
    height: 2098,
    credit: "Raymond Owusu-Afriyie",
    sourceUrl: "https://unsplash.com/photos/PCYPAmfyvvs",
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;

/**
 * How each institution is shown on cards and on its page, in order of preference:
 *   1. a real campus photo (institutionPhotos): needs permission or a free license, plus credit
 *   2. the official logo (institutionLogos)
 *   3. a badge with the initials of the institution name (automatic)
 */
const institutionPhotos: Record<string, ImageKey> = {
  nul: "nulCampus",
};

export interface InstitutionLogo {
  src: string;
  width: number;
  height: number;
  sourceUrl: string;
  /** true for white logos that need a dark plate */
  dark?: boolean;
}

/** Official logos, downloaded from each institution's website (Botho: Wikipedia). Used only to identify the institution. */
export const institutionLogos: Record<string, InstitutionLogo> = {
  luct: { src: "/images/logos/luct.svg", width: 138, height: 42, sourceUrl: "https://limkokwing.net/lesotho-home", dark: true },
  lp: { src: "/images/logos/lp.jpeg", width: 534, height: 526, sourceUrl: "https://www.lp.ac.ls/" },
  botho: { src: "/images/logos/botho.png", width: 273, height: 365, sourceUrl: "https://en.wikipedia.org/wiki/Botho_University" },
  lce: { src: "/images/logos/lce.png", width: 68, height: 74, sourceUrl: "https://www.lce.ac.ls/" },
  nhtc: { src: "/images/logos/nhtc.png", width: 512, height: 512, sourceUrl: "https://www.nhtc.ac.ls/" },
  idm: { src: "/images/logos/idm.png", width: 150, height: 104, sourceUrl: "https://www.idmbls.com/" },
};

export type InstitutionVisual =
  | { kind: "photo"; image: SiteImage }
  | { kind: "logo"; logo: InstitutionLogo }
  | { kind: "initials"; text: string };

const SMALL_WORDS = new Set(["of", "for", "the", "and", "&", "(lesotho)"]);

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => !SMALL_WORDS.has(w.toLowerCase()))
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 4);
}

export function institutionVisual(inst: { id: string; name: string }): InstitutionVisual {
  const photo = institutionPhotos[inst.id];
  if (photo) return { kind: "photo", image: images[photo] };
  const logo = institutionLogos[inst.id];
  if (logo) return { kind: "logo", logo };
  return { kind: "initials", text: initials(inst.name) };
}
