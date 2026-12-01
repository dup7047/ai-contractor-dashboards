import { CommandCenterHero } from "@/components/showcase/CommandCenterHero";
import { StoryStepper } from "@/components/showcase/StoryStepper";

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 pb-6">
      <CommandCenterHero />
      <StoryStepper />
    </div>
  );
}
