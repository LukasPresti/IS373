import { RAGInterface } from "@/components/rag-interface";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "OnboardIQ AI — Department Knowledge Platform",
  description:
    "Grounded department AI platform helping new hires and incoming leaders understand roles, workflows, onboarding, and KPIs with instant handbook citations.",
};

export default function RAGPage() {
  return <RAGInterface />;
}
