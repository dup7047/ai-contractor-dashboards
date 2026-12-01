import { SecondaryButton } from "@/components/ui/PrimaryAction";

export function QuickReplies({ options, onPick }: { options: string[]; onPick: (o: string) => void }) {
  if (options.length === 0) return null;
  return (
    <div role="group" aria-label="Quick replies" className="flex flex-wrap gap-2">
      {options.map((o, i) => (
        <SecondaryButton key={o} data-testid={`call-option-${i + 1}`} onClick={() => onPick(o)}>{o}</SecondaryButton>
      ))}
    </div>
  );
}
