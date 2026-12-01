import type { Metadata } from "next";
import { ModuleStub } from "@/components/module/ModuleStub";

export const metadata: Metadata = { title: "Assistant" };

export default function Page() {
  return <ModuleStub moduleKey="assistant" />;
}
