import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Mode = "pulse" | "explain" | "investigate" | "act";

interface ModeSwitcherProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

const modes: { value: Mode; label: string }[] = [
  { value: "pulse", label: "Pulse" },
  { value: "explain", label: "Explain" },
  { value: "investigate", label: "Investigate" },
  { value: "act", label: "Act" },
];

export function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-md bg-muted p-1">
      {modes.map((m) => (
        <Button
          key={m.value}
          variant={mode === m.value ? "secondary" : "ghost"}
          size="sm"
          className={cn(
            "h-8 px-4 text-sm transition-all",
            mode === m.value && "shadow-sm"
          )}
          onClick={() => onModeChange(m.value)}
          data-testid={`button-mode-${m.value}`}
        >
          {m.label}
        </Button>
      ))}
    </div>
  );
}
