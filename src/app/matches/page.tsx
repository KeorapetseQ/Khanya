import type { Metadata } from "next";
import { MatchesView } from "./MatchesView";

export const metadata: Metadata = { title: "My matches" };

export default function MatchesPage() {
  return <MatchesView />;
}
