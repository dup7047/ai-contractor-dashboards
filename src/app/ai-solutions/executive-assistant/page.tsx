import type { Metadata } from "next";
import { AssistantModule } from "@/components/assistant/AssistantModule";

export const metadata: Metadata = { title: "Executive Assistant" };

export default function Page() {
  return <AssistantModule />;
}
