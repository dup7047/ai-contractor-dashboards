import type { Metadata } from "next";
import { RoiCalculator } from "@/components/roi/RoiCalculator";

export const metadata: Metadata = { title: "ROI calculator" };

export default function Page() {
  return <RoiCalculator />;
}
