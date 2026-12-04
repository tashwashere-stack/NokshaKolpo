import type { Metadata } from "next";
import { PlannerApp } from "@/components/planner/PlannerApp";

export const metadata: Metadata = {
  title: "Planner",
  description: "Generate, validate and stress-test factory floor layouts. Round 1 interactive prototype with mock data.",
};

export default function PlannerPage() {
  return <PlannerApp />;
}
