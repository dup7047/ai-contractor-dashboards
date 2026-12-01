import type { Metadata } from "next";
import { RoiCalculator } from "@/components/roi/RoiCalculator";

export const metadata: Metadata = { title: "Business Analytics (ROI)" };

export default function Page() {
  return <RoiCalculator />;
}
