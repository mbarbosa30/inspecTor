import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MetricCard } from "@/components/metric-card";
import { HealthScoreGauge } from "@/components/health-score-gauge";
import { RiskRadar } from "@/components/risk-radar";
import { DiversityGauge } from "@/components/diversity-gauge";
import { ModeSwitcher, type Mode } from "@/components/mode-switcher";
import { ExplainerCard } from "@/components/explainer-card";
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
              value={metrics?.guardCapacity?.toFixed(2) || "0"}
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
            <MetricCard
              title="Nakamoto Coefficient"
              value={Math.round((diversity?.concentrationIndex ?? 0) * 100)}
              unit="relays"
              trend={-2.1}
              conceptColor="performance"
              explanation="Minimum number of relays needed to control 51% of network consensus weight."
              whyItMatters="Higher values indicate better decentralization and resistance to single-entity control."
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
                        {diversity?.concentrationIndex?.toFixed(2) || "0.00"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gini Coefficient</span>
                      <span className="font-mono font-medium">
                        {diversity?.giniCoefficient?.toFixed(2) || "0.00"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground pt-2">
                      Higher entropy = healthier distribution. Nakamoto coefficient:{" "}
                      <span className="font-mono font-medium">{Math.round((diversity?.concentrationIndex ?? 0) * 100)} relays</span>{" "}
                      control 51% of consensus weight.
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
          <p className="text-sm text-muted-foreground">
            Educational guides for understanding key Tor network metrics and what they reveal about network health.
          </p>

          <ExplainerCard
            title="Composite Health Score"
            concept="Network Vitality"
            conceptColor="capacity"
            chart={
              <div className="h-64">
                <HealthScoreGauge score={healthScore?.compositeScore || 0} />
              </div>
            }
            whatItMeans="The health score combines five weighted metrics: relay count (20%), exit capacity (30%), bridge availability (15%), diversity (20%), and performance (15%) into a single 0-100 score indicating overall network condition."
            whyItMatters="A high score (80+) signals that the network has sufficient capacity, geographic diversity, and operational reliability to handle current demand securely. Scores below 70 indicate systemic issues requiring attention."
            howToInterpret="Green (80-100): Network operating optimally. Yellow (60-80): Monitor specific components closely. Red (<60): Critical intervention needed. Track trends over weeks—gradual decline more concerning than single-day dips."
            warnings={[
              "Sudden 10+ point drops may signal relay churn or censorship events",
              "Sustained scores below 70 indicate structural network problems",
              "Component scores can be healthy while composite is low—check breakdown"
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <ExplainerCard
              title="Network Diversity"
              concept="Decentralization Metrics"
              conceptColor="performance"
              chart={
                <div className="grid gap-4 sm:grid-cols-2">
                  <DiversityGauge
                    title="Country Entropy"
                    value={diversity?.countryEntropy || 0}
                    maxValue={8}
                  />
                  <DiversityGauge
                    title="Gini Coefficient"
                    value={diversity?.giniCoefficient || 0}
                    maxValue={1}
                  />
                </div>
              }
              whatItMeans="Entropy measures relay distribution across operators using H = -Σ p_i log p_i (max ~8 for perfect distribution). Gini coefficient (0-1) measures bandwidth concentration, adapted from wealth inequality."
              whyItMatters="High diversity (entropy >5, Gini <0.6) prevents single points of failure. Low diversity allows individual operators or ASNs to observe significant traffic portions, compromising anonymity."
              howToInterpret="Entropy >6 with Gini <0.5 is ideal. Entropy declining by 0.3+ or Gini rising 0.1+ over 30 days signals consolidation risks. Monitor family/ASN concentration separately."
              warnings={[
                "Top 5 operators controlling >40% bandwidth enables traffic analysis",
                "Geographic diversity matters—entropy can be high while all in one country",
                "Sudden diversity drops often precede surveillance revelations"
              ]}
            />

            <ExplainerCard
              title="Risk Assessment"
              concept="Multi-Dimensional Threat Analysis"
              conceptColor="censorship"
              chart={
                <div className="h-64">
                  <RiskRadar quadrants={riskQuadrants || []} />
                </div>
              }
              whatItMeans="Four-dimensional risk analysis plotting Censorship, Capacity, Performance, and Diversity on a radar chart. Each dimension scored 0-100; lower scores indicate higher risk."
              whyItMatters="Identifies which network aspects face immediate threats. A single low-scoring dimension can compromise the entire network even if others are healthy. Guides resource allocation and operator recruitment."
              howToInterpret="Balanced quadrants (all >70) ideal. Large variance (>30 points) between dimensions suggests uneven development. Censorship score <50 with high capacity still fails users who can't connect."
              warnings={[
                "Censorship score declining while others rise means users can't access capacity",
                "Performance problems persist even with ample capacity if diversity is low",
                "All scores declining simultaneously indicates network-wide crisis"
              ]}
            />
          </div>

          <ExplainerCard
            title="Capacity vs Demand Trends"
            concept="Supply & Demand Balance"
            conceptColor="users"
            chart={
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={capacityData || []}>
                  <defs>
                    <linearGradient id="capacityGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--capacity))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--capacity))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1">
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
                    label={{ value: "GB/s", angle: -90, position: "insideLeft" }}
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
                    fill="url(#capacityGradient)"
                    strokeWidth={2}
                    name="Advertised Capacity"
                  />
                  <Area
                    type="monotone"
                    dataKey="demand"
                    stroke="hsl(var(--users))"
                    fill="url(#demandGradient)"
                    strokeWidth={2}
                    name="Estimated Demand"
                  />
                </AreaChart>
              </ResponsiveContainer>
            }
            whatItMeans="Time series comparing advertised relay bandwidth (supply) against estimated concurrent user circuits (demand). Gaps reveal whether the network can handle current load."
            whyItMatters="When demand exceeds capacity, users experience connection failures and slowdowns. Persistent oversupply wastes resources. Optimal is 15-25% overhead—enough for spikes without waste."
            howToInterpret="Demand crossing 80% of capacity triggers slow-downs. Seasonal patterns are normal (higher evenings/weekends). Parallel growth is healthy; diverging lines signal imbalance."
            warnings={[
              "Demand spikes from censorship events can outpace capacity by 50%+",
              "Capacity drops from relay churn can't be replaced immediately",
              "User growth without capacity growth leads to degraded experience"
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <ExplainerCard
              title="Relay & Exit Count"
              concept="Network Node Inventory"
              conceptColor="capacity"
              chart={
                <div className="h-48 flex items-end justify-around gap-4">
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-capacity/20 rounded-t-md flex flex-col justify-end" style={{ height: '100%' }}>
                      <div className="bg-capacity rounded-t-md flex items-center justify-center text-white font-mono font-bold text-lg" style={{ height: `${Math.min(100, ((metrics?.relayCount || 0) / 100))}%` }}>
                        {metrics?.relayCount || 0}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">Total Relays</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-capacity/20 rounded-t-md flex flex-col justify-end" style={{ height: '100%' }}>
                      <div className="bg-capacity/60 rounded-t-md flex items-center justify-center text-white font-mono font-bold text-lg" style={{ height: `${Math.min(100, ((metrics?.exitCount || 0) / (metrics?.relayCount || 1)) * 100)}%` }}>
                        {metrics?.exitCount || 0}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">Exit Nodes</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-users/20 rounded-t-md flex flex-col justify-end" style={{ height: '100%' }}>
                      <div className="bg-users rounded-t-md flex items-center justify-center text-white font-mono font-bold text-sm" style={{ height: `${Math.min(100, ((metrics?.exitCount || 0) / (metrics?.relayCount || 1)) * 100)}%` }}>
                        {((metrics?.exitCount || 0) / (metrics?.relayCount || 1) * 100).toFixed(1)}%
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">Exit Ratio</span>
                  </div>
                </div>
              }
              whatItMeans="Total operational relays comprise guard, middle, and exit nodes. Exit count specifically tracks nodes willing to forward traffic to the internet—the network's most critical bottleneck."
              whyItMatters="Each relay adds bandwidth and routing diversity. Exit nodes face legal/abuse challenges, making their count disproportionately important. A 1000-relay network with 50 exits differs fundamentally from one with 500 exits."
              howToInterpret="Relay growth of 2-5% monthly is healthy. Exit:Total ratio should exceed 10%. Sudden 5%+ drops warrant investigation. Geographic distribution matters more than raw count."
              warnings={[
                "Exit churn above 15%/month suggests operator burnout or policy issues",
                "Concentration in a single ASN creates censorship vulnerability",
                "Rapid growth without diversity can indicate botnet infiltration"
              ]}
            />

            <ExplainerCard
              title="Guard & Exit Capacity"
              concept="Bandwidth Throughput"
              conceptColor="capacity"
              chart={
                (() => {
                  const guardCap = metrics?.guardCapacity || 0;
                  const exitCap = healthScore?.exitCapacity || 0;
                  const maxHeight = 160;
                  const baselineCapacity = 100;
                  
                  const guardHeight = Math.max(40, Math.min(maxHeight, (guardCap / baselineCapacity) * maxHeight));
                  const exitHeight = Math.max(40, Math.min(maxHeight, (exitCap / baselineCapacity) * maxHeight));
                  const ratioPercent = guardCap > 0 ? ((exitCap / guardCap) * 100) : 0;
                  const ratioHeight = Math.max(40, (ratioPercent / 100) * maxHeight);
                  
                  return (
                    <div className="h-48 flex items-end justify-around gap-4">
                      <div className="flex flex-col items-center gap-2 flex-1">
                        <div className="w-full rounded-t-md flex items-center justify-center text-white font-mono font-bold text-lg bg-capacity" style={{ height: `${guardHeight}px` }}>
                          {guardCap.toFixed(2)}
                        </div>
                        <span className="text-xs text-muted-foreground">Guard Capacity (GB/s)</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 flex-1">
                        <div className="w-full rounded-t-md flex items-center justify-center text-white font-mono font-bold text-lg bg-performance" style={{ height: `${exitHeight}px` }}>
                          {exitCap.toFixed(2)}
                        </div>
                        <span className="text-xs text-muted-foreground">Exit Capacity</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 flex-1">
                        <div className="w-full rounded-t-md flex items-center justify-center text-white font-mono font-bold text-sm bg-users" style={{ height: `${ratioHeight}px` }}>
                          {ratioPercent.toFixed(1)}%
                        </div>
                        <span className="text-xs text-muted-foreground">Exit:Guard Ratio</span>
                      </div>
                    </div>
                  );
                })()
              }
              whatItMeans="Advertised bandwidth from guard relays (first hop) and exit relays (final hop) measured in GB/s. Guards handle all circuit establishment; exits handle all external traffic."
              whyItMatters="Capacity determines how many circuits the network can support simultaneously. Imbalance between guard/exit capacity creates bottlenecks. Users experience slowdowns when demand exceeds capacity."
              howToInterpret="Exit capacity should be 30-40% of guard capacity (3:1 ratio). Utilization above 80% of advertised capacity suggests congestion. Growth should track user growth—lag indicates future problems."
              warnings={[
                "Exit capacity below 100 GB/s with 2M+ users causes severe slowdowns",
                "Single operators controlling >10% of exit capacity creates censorship risk",
                "Advertised vs. observed capacity gaps indicate relay misconfiguration"
              ]}
            />
          </div>
        </div>
      )}

      {mode === "investigate" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>Data Explorer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Metric Type</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" data-testid="select-metric-type">
                    <option value="capacity">Capacity Metrics</option>
                    <option value="performance">Performance Metrics</option>
                    <option value="diversity">Diversity Metrics</option>
                    <option value="censorship">Censorship Events</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Time Range</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" data-testid="select-time-range">
                    <option value="7">Last 7 Days</option>
                    <option value="14">Last 14 Days</option>
                    <option value="30">Last 30 Days</option>
                    <option value="90">Last 90 Days</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Aggregation</label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" data-testid="select-aggregation">
                    <option value="daily">Daily Average</option>
                    <option value="weekly">Weekly Average</option>
                    <option value="raw">Raw Data</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>Network Capacity Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={capacityData || []}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis
                      dataKey="timestamp"
                      tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <YAxis
                      tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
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
                    <Line
                      type="monotone"
                      dataKey="advertised"
                      stroke="hsl(var(--capacity))"
                      strokeWidth={2}
                      dot={false}
                      name="Advertised"
                    />
                    <Line
                      type="monotone"
                      dataKey="observed"
                      stroke="hsl(var(--performance))"
                      strokeWidth={2}
                      dot={false}
                      name="Observed"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>Summary Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Avg Capacity</div>
                      <div className="font-mono text-lg font-semibold" data-testid="text-avg-capacity">
                        {capacityData && capacityData.length > 0 ? ((capacityData.reduce((sum, d) => sum + d.advertised, 0) / capacityData.length).toFixed(2)) : "0.00"} GB/s
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Peak Capacity</div>
                      <div className="font-mono text-lg font-semibold" data-testid="text-peak-capacity">
                        {Math.max(...(capacityData?.map(d => d.advertised) || [0])).toFixed(2)} GB/s
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Avg Demand</div>
                      <div className="font-mono text-lg font-semibold" data-testid="text-avg-demand">
                        {capacityData && capacityData.length > 0 ? ((capacityData.reduce((sum, d) => sum + d.demand, 0) / capacityData.length).toFixed(2)) : "0.00"} GB/s
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Utilization</div>
                      <div className="font-mono text-lg font-semibold" data-testid="text-utilization">
                        {capacityData && capacityData.length > 0 ? ((capacityData.reduce((sum, d) => sum + d.demand, 0) / capacityData.reduce((sum, d) => sum + d.advertised, 0)) * 100).toFixed(2) : "0.00"}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <div className="text-xs text-muted-foreground mb-2">Data Points</div>
                    <div className="font-mono text-sm">{capacityData?.length || 0} measurements</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>Network Health Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={capacityData || []}>
                  <defs>
                    <linearGradient id="capacityInvestigateGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--capacity))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--capacity))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="demandInvestigateGradient" x1="0" y1="0" x2="0" y2="1">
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
                    label={{ value: "GB/s", angle: -90, position: "insideLeft" }}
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
                    fill="url(#capacityInvestigateGradient)"
                    strokeWidth={2}
                    name="Advertised Capacity"
                  />
                  <Area
                    type="monotone"
                    dataKey="demand"
                    stroke="hsl(var(--users))"
                    fill="url(#demandInvestigateGradient)"
                    strokeWidth={2}
                    name="Estimated Demand"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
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
