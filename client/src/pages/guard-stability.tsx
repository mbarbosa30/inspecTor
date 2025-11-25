import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck, AlertTriangle, Activity, TrendingDown, Clock, Server } from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, Area, AreaChart,
  ComposedChart, Bar
} from "recharts";
import type { GuardStability, SurvivalCurveData } from "@shared/schema";

const RISK_COLORS = {
  stable: "#22c55e",
  moderate: "#eab308",
  "high-risk": "#ef4444",
};

function SurvivalCurve({ data }: { data: SurvivalCurveData[] }) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="survivalGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          dataKey="daysActive" 
          label={{ value: "Days Active", position: "bottom", offset: -5 }}
        />
        <YAxis 
          domain={[0, 1]}
          tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
          label={{ value: "Survival Rate", angle: -90, position: "insideLeft" }}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-popover border rounded-md p-3 shadow-md">
                <div className="font-semibold">Day {d.daysActive}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  Survival: <span className="font-mono text-green-500">{(d.survivalRate * 100)?.toFixed?.(1) ?? "0"}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  At risk: <span className="font-mono">{d.atRiskCount?.toLocaleString?.() ?? "0"}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Departed: <span className="font-mono text-red-500">{d.departedCount?.toLocaleString?.() ?? "0"}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  95% CI: [{(d.confidenceLower * 100)?.toFixed?.(1) ?? "0"}%, {(d.confidenceUpper * 100)?.toFixed?.(1) ?? "0"}%]
                </div>
              </div>
            );
          }}
        />
        <Legend />
        <Area
          type="stepAfter"
          dataKey="confidenceUpper"
          stroke="none"
          fill="#22c55e"
          fillOpacity={0.1}
          name="Upper CI"
        />
        <Area
          type="stepAfter"
          dataKey="confidenceLower"
          stroke="none"
          fill="white"
          fillOpacity={1}
          name="Lower CI"
        />
        <Line
          type="stepAfter"
          dataKey="survivalRate"
          stroke="#22c55e"
          strokeWidth={2}
          dot={{ fill: "#22c55e", strokeWidth: 2 }}
          name="Survival Rate"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RiskDistribution({ guards }: { guards: GuardStability[] }) {
  const riskCounts = guards.reduce((acc, g) => {
    acc[g.riskCategory] = (acc[g.riskCategory] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(riskCounts).map(([category, count]) => ({
    category,
    count,
    color: RISK_COLORS[category as keyof typeof RISK_COLORS] || RISK_COLORS.moderate,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={chartData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis type="number" />
        <YAxis 
          type="category" 
          dataKey="category" 
          width={100}
          tickFormatter={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-popover border rounded-md p-3 shadow-md">
                <div className="font-semibold capitalize">{d.category}</div>
                <div className="text-sm text-muted-foreground">
                  Guards: <span className="font-mono">{d.count}</span>
                </div>
              </div>
            );
          }}
        />
        <Bar 
          dataKey="count" 
          radius={[0, 4, 4, 0]}
          fill="#22c55e"
        >
          {chartData.map((entry, index) => (
            <rect key={index} fill={entry.color} />
          ))}
        </Bar>
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function GuardTable({ guards }: { guards: GuardStability[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-medium">Fingerprint</th>
            <th className="text-right py-3 px-4 font-medium">Days Active</th>
            <th className="text-right py-3 px-4 font-medium">Survival Prob</th>
            <th className="text-right py-3 px-4 font-medium">Stability Score</th>
            <th className="text-right py-3 px-4 font-medium">Bandwidth</th>
            <th className="text-center py-3 px-4 font-medium">Risk</th>
          </tr>
        </thead>
        <tbody>
          {guards.map((guard) => (
            <tr key={guard.id} className="border-b hover-elevate" data-testid={`row-guard-${guard.fingerprint}`}>
              <td className="py-3 px-4 font-mono text-xs">{guard.fingerprint}</td>
              <td className="py-3 px-4 text-right font-mono">{guard.daysSinceStart}</td>
              <td className="py-3 px-4 text-right font-mono">{(guard.survivalProbability * 100)?.toFixed?.(1) ?? "0"}%</td>
              <td className="py-3 px-4 text-right font-mono">{guard.predictedStabilityScore}</td>
              <td className="py-3 px-4 text-right font-mono">{guard.bandwidthContribution?.toFixed?.(2) ?? "0"} Gbps</td>
              <td className="py-3 px-4 text-center">
                <Badge 
                  className="capitalize"
                  style={{ 
                    backgroundColor: RISK_COLORS[guard.riskCategory as keyof typeof RISK_COLORS] || RISK_COLORS.moderate 
                  }}
                >
                  {guard.riskCategory}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GuardStabilityPage() {
  const { data: guards = [], isLoading: loadingGuards } = useQuery<GuardStability[]>({
    queryKey: ["/api/guard-stability"],
  });

  const { data: survivalData = [], isLoading: loadingSurvival } = useQuery<SurvivalCurveData[]>({
    queryKey: ["/api/survival-curve"],
  });

  const stableGuards = guards.filter(g => g.riskCategory === "stable");
  const highRiskGuards = guards.filter(g => g.riskCategory === "high-risk");
  const avgStability = guards.length > 0
    ? guards.reduce((sum, g) => sum + g.predictedStabilityScore, 0) / guards.length
    : 0;
  const totalBandwidth = guards.reduce((sum, g) => sum + g.bandwidthContribution, 0);

  const isLoading = loadingGuards || loadingSurvival;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading guard stability data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-violet-500/10">
          <ShieldCheck className="w-6 h-6 text-violet-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Guard Stability Predictor</h1>
          <p className="text-muted-foreground">Kaplan-Meier survival analysis for guard relay longevity</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-stable-guards">
          <CardHeader className="pb-2">
            <CardDescription>Stable Guards</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-green-500">{stableGuards.length}</div>
            <div className="text-sm text-muted-foreground">long-term reliable</div>
          </CardContent>
        </Card>

        <Card data-testid="card-high-risk-guards">
          <CardHeader className="pb-2">
            <CardDescription>High-Risk Guards</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold font-mono text-red-500">{highRiskGuards.length}</div>
              {highRiskGuards.length > 0 && (
                <AlertTriangle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="text-sm text-muted-foreground">potential churn</div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-stability">
          <CardHeader className="pb-2">
            <CardDescription>Avg Stability Score</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{avgStability?.toFixed?.(1) ?? "0"}</div>
            <div className="text-sm text-muted-foreground">out of 100</div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-bandwidth">
          <CardHeader className="pb-2">
            <CardDescription>Guard Bandwidth</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{totalBandwidth?.toFixed?.(1) ?? "0"}</div>
            <div className="text-sm text-muted-foreground">Gbps total capacity</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="survival" className="w-full">
        <TabsList data-testid="tabs-view-mode">
          <TabsTrigger value="survival" data-testid="tab-survival">
            <TrendingDown className="w-4 h-4 mr-2" />
            Survival Curve
          </TabsTrigger>
          <TabsTrigger value="distribution" data-testid="tab-distribution">
            <Activity className="w-4 h-4 mr-2" />
            Risk Distribution
          </TabsTrigger>
          <TabsTrigger value="table" data-testid="tab-table">
            <Server className="w-4 h-4 mr-2" />
            Guard Details
          </TabsTrigger>
        </TabsList>

        <TabsContent value="survival">
          <Card>
            <CardHeader>
              <CardTitle>Kaplan-Meier Survival Curve</CardTitle>
              <CardDescription>
                Probability of guard relay survival over time with 95% confidence intervals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SurvivalCurve data={survivalData} />
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <h4 className="font-semibold mb-2">Interpretation Guide</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>The curve shows the probability that a guard relay remains active over time</li>
                  <li>Steep drops indicate periods of high churn risk</li>
                  <li>The shaded area represents the 95% confidence interval</li>
                  <li>Guards that survive past 365 days typically have strong long-term stability</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution">
          <Card>
            <CardHeader>
              <CardTitle>Risk Category Distribution</CardTitle>
              <CardDescription>
                Number of guards in each risk category based on stability predictions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RiskDistribution guards={guards} />
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: RISK_COLORS.stable }} />
                  <span className="text-sm text-muted-foreground">Stable</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: RISK_COLORS.moderate }} />
                  <span className="text-sm text-muted-foreground">Moderate</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: RISK_COLORS["high-risk"] }} />
                  <span className="text-sm text-muted-foreground">High-Risk</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="table">
          <Card>
            <CardHeader>
              <CardTitle>Guard Relay Details</CardTitle>
              <CardDescription>
                Individual guard stability metrics and risk assessments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GuardTable guards={guards} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {highRiskGuards.length > 0 && (
        <Card className="border-amber-500/50" data-testid="card-risk-alert">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-500">
              <AlertTriangle className="w-5 h-5" />
              High-Risk Guards Monitor
            </CardTitle>
            <CardDescription>
              Guards with elevated churn probability requiring monitoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {highRiskGuards.map((guard) => (
                <div key={guard.id} className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/20">
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-xs truncate max-w-[150px]">{guard.fingerprint}</div>
                    <Badge variant="destructive">
                      {guard.predictedStabilityScore} score
                    </Badge>
                  </div>
                  <div className="mt-2 text-sm space-y-1">
                    <div>
                      <Clock className="w-3 h-3 inline mr-1" />
                      Active: <span className="font-mono">{guard.daysSinceStart}</span> days
                    </div>
                    <div>
                      Survival: <span className="font-mono">{(guard.survivalProbability * 100)?.toFixed?.(0) ?? "0"}%</span>
                    </div>
                    <div>
                      Bandwidth: <span className="font-mono">{guard.bandwidthContribution?.toFixed?.(2) ?? "0"}</span> Gbps
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
