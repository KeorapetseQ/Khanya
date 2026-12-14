import type { Metadata } from "next";
import { Container, PageTitle } from "@/components/ui";
import { ResultsEntry } from "./ResultsEntry";

export const metadata: Metadata = { title: "Find courses" };

export default function ResultsPage() {
  return (
    <Container className="max-w-3xl">
      <PageTitle
        eyebrow="Find courses"
        title={
          <>
            Enter your <span className="text-sunrise">LGCSE results</span>
          </>
        }
        intro="Add each subject you wrote and the grade you got. Your results are saved on this device only."
      />
      <div className="rounded-[2rem] border border-line bg-surface p-4 shadow-[0_20px_60px_-30px_rgb(0_32_159/0.35)] sm:p-8">
        <ResultsEntry />
      </div>
    </Container>
  );
}
