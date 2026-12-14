import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { WhatIfView } from "./WhatIfView";

export const metadata: Metadata = { title: "What if I improve a grade?" };

export default function WhatIfPage() {
  return (
    <Container>
      <WhatIfView />
    </Container>
  );
}
