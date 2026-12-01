import type { Metadata } from "next";
import { OpportunitiesModule } from "@/components/opportunities/OpportunitiesModule";

export const metadata: Metadata = { title: "Business Development" };

export default function Page() {
  return <OpportunitiesModule />;
}
