import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface HealthScoreGaugeProps {
  score: number;
  components?: {
    exitCapacity: number;
    guardDiversity: number;
    versionFreshness: number;
    consensusWeightConcentration: number;
    uptime: number;
  };
}

export function HealthScoreGauge({ score, components }: HealthScoreGaugeProps) {
  const getColorClass = (score: number) => {
    if (score >= 71) return "text-green-500";
    if (score >= 41) return "text-yellow-500";
    return "text-red-500";
  };

  const getStrokeColor = (score: number) => {
    if (score >= 71) return "stroke-green-500";
    if (score >= 41) return "stroke-yellow-500";
    return "stroke-red-500";
  };

  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-center">Composite Health Score</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="relative h-64 w-64">
          <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="stroke-muted"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              className={cn("transition-all duration-700", getStrokeColor(score))}
              strokeWidth="12"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={cn("font-mono text-6xl font-bold", getColorClass(score))} data-testid="text-health-score">
              {score?.toFixed(2)}
            </div>
            <div className="text-sm text-muted-foreground">/ 100</div>
          </div>
        </div>
        {components && (
          <div className="mt-6 grid w-full grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Exit Capacity</span>
                <span className="font-mono font-medium">{components.exitCapacity?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Guard Diversity</span>
                <span className="font-mono font-medium">{components.guardDiversity?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version Freshness</span>
                <span className="font-mono font-medium">{components.versionFreshness?.toFixed(2)}</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Weight Concentration</span>
                <span className="font-mono font-medium">{components.consensusWeightConcentration?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Uptime</span>
                <span className="font-mono font-medium">{components.uptime?.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
