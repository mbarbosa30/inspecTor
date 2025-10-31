import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Book, TrendingUp, AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";

interface ExplainerCardProps {
  title: string;
  concept: string;
  whatItMeans: string;
  whyItMatters: string;
  howToInterpret: string;
  chart?: ReactNode;
  conceptColor?: "capacity" | "users" | "performance" | "censorship";
  warnings?: string[];
}

export function ExplainerCard({
  title,
  concept,
  whatItMeans,
  whyItMatters,
  howToInterpret,
  chart,
  conceptColor = "capacity",
  warnings = [],
}: ExplainerCardProps) {
  const colorMap = {
    capacity: "text-capacity",
    users: "text-users",
    performance: "text-performance",
    censorship: "text-censorship",
  };

  return (
    <Card className="hover-elevate" data-testid={`explainer-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-lg">{title}</CardTitle>
            <Badge variant="outline" className="mt-2">
              {concept}
            </Badge>
          </div>
          <Book className={`h-5 w-5 ${colorMap[conceptColor]}`} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {chart && (
          <div className="mb-6 -mx-6 px-6 pb-6 border-b" data-testid={`chart-${title.toLowerCase().replace(/\s+/g, "-")}`}>
            {chart}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Info className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-semibold text-sm">What It Means</h4>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {whatItMeans}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-semibold text-sm">Why It Matters</h4>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {whyItMatters}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Book className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-semibold text-sm">How to Interpret</h4>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {howToInterpret}
          </p>
        </div>

        {warnings.length > 0 && (
          <div className="border-l-4 border-l-censorship bg-censorship/5 p-3 rounded-md">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-censorship mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-sm text-censorship mb-1">Watch For</h4>
                <ul className="space-y-1">
                  {warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground">
                      • {warning}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
