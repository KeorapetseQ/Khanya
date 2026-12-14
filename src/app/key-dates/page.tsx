import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { KeyDatesView } from "./KeyDatesView";

export const metadata: Metadata = { title: "Key dates" };

export default function KeyDatesPage() {
  return (
    <Container>
      <KeyDatesView />
    </Container>
  );
}
