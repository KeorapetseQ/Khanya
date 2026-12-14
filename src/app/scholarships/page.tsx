import type { Metadata } from "next";
import { Container, PageTitle } from "@/components/ui";
import { ScholarshipList } from "./ScholarshipList";

export const metadata: Metadata = { title: "Scholarships and bursaries" };

export default function ScholarshipsPage() {
  return (
    <Container>
      <PageTitle
        eyebrow="Scholarships & bursaries"
        title={
          <>
            Funding for your <span className="text-sunrise">future</span>
          </>
        }
        intro="Bursaries and scholarships that can help you pay for your studies. Deadlines change every year — always check the official link."
      />
      <ScholarshipList />
    </Container>
  );
}
