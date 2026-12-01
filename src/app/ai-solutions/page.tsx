import { CommandCenterHero } from "@/components/showcase/CommandCenterHero";
import { StoryStepper } from "@/components/showcase/StoryStepper";

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <CommandCenterHero />
      <StoryStepper />
    </div>
  );
}
