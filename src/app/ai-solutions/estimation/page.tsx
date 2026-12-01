import type { Metadata } from "next";
import { EstimationModule } from "@/components/estimation/EstimationModule";

export const metadata: Metadata = { title: "Estimation & Procurement" };

export default function Page() {
  return <EstimationModule />;
}
