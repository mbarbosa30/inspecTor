import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: number;
  conceptColor?: "capacity" | "users" | "performance" | "censorship";
  sparklineData?: number[];
  explanation?: string;
  whyItMatters?: string;
}

export function MetricCard({
  title,
  value,
  unit,
  trend,
  conceptColor,
  explanation,
  whyItMatters,
}: MetricCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const colorClasses = {
    capacity: "border-l-capacity text-capacity",
    users: "border-l-users text-users",
    performance: "border-l-performance text-performance",
    censorship: "border-l-censorship text-censorship",
  };

  const colorClass = conceptColor ? colorClasses[conceptColor] : "border-l-primary text-primary";

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className={cn("border-l-4 transition-all hover-elevate", colorClass)}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          {(explanation || whyItMatters) && (
            <CollapsibleTrigger asChild>
              <button
                className="rounded p-1 hover-elevate"
                data-testid={`button-expand-${title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </CollapsibleTrigger>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <div className="font-mono text-3xl font-semibold" data-testid={`text-metric-${title.toLowerCase().replace(/\s+/g, "-")}`}>
              {value}
            </div>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
          </div>
          {trend !== undefined && (
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant={trend > 0 ? "default" : "secondary"}
                className="text-xs"
              >
                {trend > 0 ? "+" : ""}
                {trend}%
              </Badge>
              <span className="text-xs text-muted-foreground">vs. last week</span>
            </div>
          )}
          <CollapsibleContent className="mt-4 space-y-2 text-sm">
            {explanation && (
              <div>
                <p className="font-medium">What this means:</p>
                <p className="text-muted-foreground">{explanation}</p>
              </div>
            )}
            {whyItMatters && (
              <div>
                <p className="font-medium">Why it matters:</p>
                <p className="text-muted-foreground">{whyItMatters}</p>
              </div>
            )}
          </CollapsibleContent>
        </CardContent>
      </Card>
    </Collapsible>
  );
}
