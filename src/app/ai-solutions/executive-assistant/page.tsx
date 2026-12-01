import type { Metadata } from "next";
import { AssistantModule } from "@/components/assistant/AssistantModule";

export const metadata: Metadata = { title: "Assistant" };

export default function Page() {
  return <AssistantModule />;
}
