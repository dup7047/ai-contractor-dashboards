import type { Metadata } from "next";
import { OpportunitiesModule } from "@/components/opportunities/OpportunitiesModule";

export const metadata: Metadata = { title: "Opportunities" };

export default function Page() {
  return <OpportunitiesModule />;
}
