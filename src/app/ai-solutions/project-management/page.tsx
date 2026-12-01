import type { Metadata } from "next";
import { ProjectsModule } from "@/components/projects/ProjectsModule";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <ProjectsModule />;
}
