import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MetricCard } from "@/components/metric-card";
import { HealthScoreGauge } from "@/components/health-score-gauge";
import { RiskRadar } from "@/components/risk-radar";
import { DiversityGauge } from "@/components/diversity-gauge";
import { ModeSwitcher, type Mode } from "@/components/mode-switcher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { NetworkMetrics, HealthScore, DiversityMetrics, RiskQuadrant } from "@shared/schema";

export default function NetworkHealth() {
  const [mode, setMode] = useState<Mode>("pulse");

  const { data: metrics, isLoading: metricsLoading } = useQuery<NetworkMetrics>({
    queryKey: ["/api/network-metrics/latest"],
  });

  const { data: healthScore, isLoading: healthLoading } = useQuery<HealthScore>({
    queryKey: ["/api/health-score/latest"],
  });

  const { data: diversity, isLoading: diversityLoading } = useQuery<DiversityMetrics>({
    queryKey: ["/api/diversity-metrics/latest"],
  });

  const { data: riskQuadrants, isLoading: riskLoading } = useQuery<RiskQuadrant[]>({
    queryKey: ["/api/risk-quadrants"],
  });

  const { data: capacityData } = useQuery<Array<{ timestamp: string; advertised: number; observed: number; demand: number }>>({
    queryKey: ["/api/capacity-demand"],
  });

  if (metricsLoading || healthLoading || diversityLoading || riskLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold">Network Health</h2>
          <p className="text-sm text-muted-foreground">
            Real-time overview of Tor network status
          </p>
        </div>
        <ModeSwitcher mode={mode} onModeChange={setMode} />
      </div>

      {mode === "pulse" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Active Relays"
              value={metrics?.relayCount || 0}
              trend={3.2}
              conceptColor="capacity"
              explanation="Total number of relays currently running in the Tor network."
              whyItMatters="More relays mean better capacity and resilience for users."
            />
            <MetricCard
              title="Exit Nodes"
              value={metrics?.exitCount || 0}
              trend={-1.5}
              conceptColor="capacity"
              explanation="Relays that allow traffic to exit the Tor network."
              whyItMatters="Exit capacity is often the bottleneck for network performance."
            />
            <MetricCard
              title="Guard Capacity"
              value={metrics?.guardCapacity?.toFixed(1) || "0"}
              unit="GB/s"
              trend={2.8}
              conceptColor="capacity"
              explanation="Total bandwidth available from guard relays."
              whyItMatters="Guards are the first hop in Tor circuits - adequate capacity ensures fast connections."
            />
            <MetricCard
              title="Bridge Users"
              value={metrics?.bridgeUsers?.toLocaleString() || "0"}
              trend={15.4}
              conceptColor="users"
              explanation="Users connecting via bridges to circumvent censorship."
              whyItMatters="Bridge usage indicates censorship levels and the need for pluggable transports."
            />
            <MetricCard
              title="P95 Latency"
              value={metrics?.p95Latency?.toFixed(0) || "0"}
              unit="ms"
              trend={-5.2}
              conceptColor="performance"
              explanation="95th percentile latency across the network."
              whyItMatters="Lower latency means better user experience and faster page loads."
            />
            <MetricCard
              title="Censorship Alerts"
              value={metrics?.censorshipAlerts || 0}
              trend={23.1}
              conceptColor="censorship"
              explanation="Detected blocking events in the last 24 hours."
              whyItMatters="Spikes indicate new censorship attempts that need response."
            />
            <MetricCard
              title="Version Rollout"
              value="0.4.8.10"
              conceptColor="performance"
              explanation="Latest stable Tor version in wide deployment."
              whyItMatters="Version freshness ensures security patches are deployed."
            />
            <MetricCard
              title="Network Health"
              value={healthScore?.compositeScore?.toFixed(0) || "0"}
              unit="/100"
              trend={1.3}
              conceptColor="capacity"
              explanation="Composite score based on capacity, diversity, and uptime."
              whyItMatters="Overall network resilience indicator for operators and users."
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <HealthScoreGauge
                score={healthScore?.compositeScore ?? 0}
                components={
                  healthScore
                    ? {
                        exitCapacity: healthScore.exitCapacity ?? 0,
                        guardDiversity: healthScore.guardDiversity ?? 0,
                        versionFreshness: healthScore.versionFreshness ?? 0,
                        consensusWeightConcentration: healthScore.consensusWeightConcentration ?? 0,
                        uptime: healthScore.uptime ?? 0,
                      }
                    : undefined
                }
              />
            </div>

            <div className="lg:col-span-2">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Capacity vs. Demand</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={capacityData || []}>
                      <defs>
                        <linearGradient id="advertised" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--capacity))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--capacity))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="observed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--users))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--users))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis
                        dataKey="timestamp"
                        tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                        stroke="hsl(var(--muted-foreground))"
                      />
                      <YAxis
                        tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                        stroke="hsl(var(--muted-foreground))"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "0.375rem",
                          fontFamily: "var(--font-mono)",
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="advertised"
                        stroke="hsl(var(--capacity))"
                        fill="url(#advertised)"
                        strokeWidth={2}
                        name="Advertised Bandwidth"
                      />
                      <Area
                        type="monotone"
                        dataKey="observed"
                        stroke="hsl(var(--users))"
                        fill="url(#observed)"
                        strokeWidth={2}
                        name="Observed Bandwidth"
                      />
                      <Line
                        type="monotone"
                        dataKey="demand"
                        stroke="hsl(var(--performance))"
                        strokeWidth={2}
                        dot={false}
                        name="Estimated Demand"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Diversity Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <DiversityGauge
                      title="Country"
                      value={diversity?.countryEntropy || 0}
                      trend="up"
                      distanceToPeak={0.12}
                    />
                    <DiversityGauge
                      title="ASN"
                      value={diversity?.asnEntropy || 0}
                      trend="up"
                      distanceToPeak={0.08}
                    />
                    <DiversityGauge
                      title="Version"
                      value={diversity?.versionEntropy || 0}
                      trend="down"
                      distanceToPeak={0.34}
                    />
                  </div>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Concentration Index</span>
                      <span className="font-mono font-medium">
                        {diversity?.concentrationIndex?.toFixed(3) || "0.000"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gini Coefficient</span>
                      <span className="font-mono font-medium">
                        {diversity?.giniCoefficient?.toFixed(3) || "0.000"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground pt-2">
                      Higher entropy = healthier distribution. Top 10 operators hold{" "}
                      <span className="font-mono font-medium">42%</span> of consensus weight.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <RiskRadar quadrants={riskQuadrants || []} />
            </div>
          </div>
        </div>
      )}

      {mode === "explain" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Network Capacity Trends</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 lg:grid-cols-[3fr,2fr]">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={capacityData || []}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis
                      dataKey="timestamp"
                      tick={{ fontSize: 12 }}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="advertised"
                      stroke="hsl(var(--capacity))"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold mb-1">What changed</h4>
                  <p className="text-sm text-muted-foreground">
                    Exit capacity increased by 12% over the past week, primarily driven by new
                    operators in Western Europe.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Why it changed</h4>
                  <p className="text-sm text-muted-foreground">
                    Recent operator recruitment campaign and streamlined setup documentation led to
                    5 new high-capacity exits joining the network.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">What to watch next</h4>
                  <p className="text-sm text-muted-foreground">
                    Monitor uptime of new relays over next 30 days. Early churn patterns may
                    indicate configuration issues.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {mode === "investigate" && (
        <Card>
          <CardHeader>
            <CardTitle>Data Explorer</CardTitle>
            <p className="text-sm text-muted-foreground">
              Navigate to the Investigate page for advanced filtering and analysis
            </p>
          </CardHeader>
        </Card>
      )}

      {mode === "act" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-l-4 border-l-censorship hover-elevate cursor-pointer" data-testid="card-bridge-capacity-action">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Bridge Capacity Needed</CardTitle>
                <span className="rounded-full bg-censorship/20 px-2 py-0.5 text-xs font-medium text-censorship">
                  Critical
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Bridge users in Iran, China increased by 20% but capacity unchanged. Add bridge
                capacity in these regions.
              </p>
              <div className="flex gap-2">
                <a
                  href="#"
                  className="text-sm text-primary hover:underline"
                  data-testid="link-operator-docs"
                >
                  Operator Docs →
                </a>
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-community-call">
                  Community Call →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-users hover-elevate cursor-pointer" data-testid="card-version-upgrade-action">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Version Upgrade Recommended</CardTitle>
                <span className="rounded-full bg-users/20 px-2 py-0.5 text-xs font-medium text-users">
                  Important
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                15% of guards still on 0.4.7.x. Encourage upgrade to 0.4.8.10 - guard churn
                increasing.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-release-notes">
                  Release Notes →
                </a>
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-migration-guide">
                  Migration Guide →
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
