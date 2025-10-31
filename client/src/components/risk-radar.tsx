import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { RiskQuadrant } from "@shared/schema";

interface RiskRadarProps {
  quadrants: RiskQuadrant[];
}

export function RiskRadar({ quadrants }: RiskRadarProps) {
  const getSeverityColor = (severity: "low" | "medium" | "high") => {
    switch (severity) {
      case "low":
        return "bg-green-500/20 border-green-500";
      case "medium":
        return "bg-yellow-500/20 border-yellow-500";
      case "high":
        return "bg-red-500/20 border-red-500";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Risk Radar</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {quadrants.map((quadrant) => (
            <div
              key={quadrant.name}
              className={cn(
                "rounded-md border-2 p-4 transition-all hover-elevate cursor-pointer",
                getSeverityColor(quadrant.severity)
              )}
              data-testid={`risk-quadrant-${quadrant.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <h4 className="font-semibold text-sm mb-1">{quadrant.name}</h4>
              <div className="font-mono text-2xl font-bold mb-2">
                {quadrant.score}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {quadrant.description}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
