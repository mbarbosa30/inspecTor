import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiversityGaugeProps {
  title: string;
  value: number;
  maxValue?: number;
  trend?: "up" | "down";
  distanceToPeak?: number;
}

export function DiversityGauge({
  title,
  value,
  maxValue = 5,
  trend,
  distanceToPeak,
}: DiversityGaugeProps) {
  const percentage = (value / maxValue) * 100;
  const radius = 60;
  const circumference = Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="relative h-32 w-40">
          <svg className="h-full w-full" viewBox="0 0 120 80">
            <path
              d={`M 10 70 A ${radius} ${radius} 0 0 1 110 70`}
              className="stroke-muted"
              strokeWidth="8"
              fill="none"
            />
            <path
              d={`M 10 70 A ${radius} ${radius} 0 0 1 110 70`}
              className="stroke-capacity transition-all duration-700"
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
            <div className="font-mono text-3xl font-bold" data-testid={`text-diversity-${title.toLowerCase().replace(/\s+/g, "-")}`}>
              {value.toFixed(2)}
            </div>
            {trend && (
              <div className={cn("flex items-center text-xs", trend === "up" ? "text-green-500" : "text-red-500")}>
                {trend === "up" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                <span className="ml-1">
                  {distanceToPeak !== undefined && `${distanceToPeak.toFixed(2)} from peak`}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
