import { CommandCenterHero } from "@/components/showcase/CommandCenterHero";
import { StoryStepper } from "@/components/showcase/StoryStepper";
import { WebsiteShowcase } from "@/components/showcase/WebsiteShowcase";
import { AiApplications } from "@/components/showcase/AiApplications";
import { RoiBand } from "@/components/showcase/RoiBand";

export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <CommandCenterHero />
      <StoryStepper />
      <div className="grid gap-4 lg:grid-cols-2">
        <WebsiteShowcase />
        <AiApplications />
      </div>
      <RoiBand />
    </div>
  );
}
