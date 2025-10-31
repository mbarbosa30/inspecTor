import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface FilterChipData {
  id: string;
  type: "country" | "transport" | "role" | "asn" | "version";
  value: string;
}

interface FilterChipProps {
  chip: FilterChipData;
  onRemove: (id: string) => void;
}

const chipColors = {
  country: "bg-capacity/20 text-capacity border-capacity/40",
  transport: "bg-users/20 text-users border-users/40",
  role: "bg-performance/20 text-performance border-performance/40",
  asn: "bg-primary/20 text-primary border-primary/40",
  version: "bg-secondary/80 text-secondary-foreground border-secondary",
};

export function FilterChip({ chip, onRemove }: FilterChipProps) {
  return (
    <Badge
      variant="outline"
      className={`${chipColors[chip.type]} gap-1 px-2 py-1`}
      data-testid={`chip-${chip.type}-${chip.value}`}
    >
      <span className="text-xs font-medium">
        {chip.type}={chip.value}
      </span>
      <span
        role="button"
        tabIndex={0}
        aria-label={`Remove ${chip.type} filter ${chip.value}`}
        className="ml-1 cursor-pointer rounded"
        onClick={() => onRemove(chip.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onRemove(chip.id);
          }
        }}
        data-testid={`button-remove-chip-${chip.id}`}
      >
        <X className="h-3 w-3" />
      </span>
    </Badge>
  );
}

interface FilterChipsContainerProps {
  chips: FilterChipData[];
  onRemoveChip: (id: string) => void;
  onClearAll?: () => void;
}

export function FilterChipsContainer({
  chips,
  onRemoveChip,
  onClearAll,
}: FilterChipsContainerProps) {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border bg-card p-3">
      <span className="text-sm text-muted-foreground">Filters:</span>
      {chips.map((chip) => (
        <FilterChip key={chip.id} chip={chip} onRemove={onRemoveChip} />
      ))}
      {onClearAll && chips.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          data-testid="button-clear-all-filters"
        >
          Clear all
        </Button>
      )}
    </div>
  );
}
