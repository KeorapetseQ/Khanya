import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { AdvisorChat } from "./AdvisorChat";

export const metadata: Metadata = { title: "AI Advisor" };

export default function AdvisorPage() {
  return (
    <Container className="max-w-3xl pt-10">
      <AdvisorChat />
    </Container>
  );
}
