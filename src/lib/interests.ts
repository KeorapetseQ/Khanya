import type { Interest } from "./types";

export const INTERESTS: { id: Interest; label: string }[] = [
  { id: "health", label: "Health & medicine" },
  { id: "engineering", label: "Engineering & building" },
  { id: "technology", label: "Computers & IT" },
  { id: "business", label: "Business & money" },
  { id: "education", label: "Teaching" },
  { id: "agriculture", label: "Farming & animals" },
  { id: "science", label: "Science" },
  { id: "law", label: "Law" },
  { id: "social-sciences", label: "People & society" },
  { id: "humanities", label: "Languages & history" },
  { id: "arts-design", label: "Art & design" },
  { id: "media", label: "Media & film" },
  { id: "hospitality-tourism", label: "Hotels & tourism" },
];

export function interestLabel(id: Interest): string {
  return INTERESTS.find((i) => i.id === id)?.label ?? id;
}
