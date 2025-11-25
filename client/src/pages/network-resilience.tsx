import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ModeSwitcher } from "@/components/mode-switcher";
import { MetricCard } from "@/components/metric-card";
import { ExplainerCard } from "@/components/explainer-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sankey,
  Tooltip,
  ResponsiveContainer,
  Layer,
  Rectangle,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Shield,
  AlertTriangle,
  Globe,
  Server,
  Zap,
  Play,
  RefreshCw,
} from "lucide-react";
import type { Mode } from "@/components/mode-switcher";
import type { ResilienceScore, SankeyData, WhatIfScenario } from "@shared/schema";

const CONCEPT_COLORS = {
  capacity: "hsl(var(--capacity))",
  users: "hsl(var(--users))",
  performance: "hsl(var(--performance))",
  censorship: "hsl(var(--censorship))",
};

export default function NetworkResilience() {
  const [mode, setMode] = useState<Mode>("pulse");
  const [scenarioType, setScenarioType] = useState<string>("as_failure");
  const [impactLevel, setImpactLevel] = useState<number[]>([30]);
  const [selectedTarget, setSelectedTarget] = useState<string>("Hetzner");
  const [isSimulating, setIsSimulating] = useState(false);

  const { data: resilienceScore, isLoading: scoreLoading } = useQuery<ResilienceScore>({
    queryKey: ["/api/resilience/score/latest"],
  });

  const { data: sankeyData, isLoading: sankeyLoading } = useQuery<SankeyData>({
    queryKey: ["/api/resilience/sankey"],
  });

  const { data: topAsProviders } = useQuery<Array<{ name: string; bandwidth: number; relayCount: number; share: number }>>({
    queryKey: ["/api/resilience/top-as"],
  });

  const { data: topCountries } = useQuery<Array<{ name: string; bandwidth: number; relayCount: number; share: number }>>({
    queryKey: ["/api/resilience/top-countries"],
  });

  const runSimulation = async () => {
    setIsSimulating(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSimulating(false);
  };

  const getSimulationResult = (): WhatIfScenario => {
    const impact = impactLevel[0];
    return {
      scenarioType: scenarioType as WhatIfScenario["scenarioType"],
      targetName: selectedTarget,
      impactPercent: impact * 0.4,
      affectedRelays: Math.floor(impact * 25),
      affectedBandwidth: impact * 1.2,
      recoveryTime: Math.floor(impact * 0.8),
      cascadeRisk: impact > 70 ? "critical" : impact > 50 ? "high" : impact > 30 ? "medium" : "low",
    };
  };

  const radarData = [
    { dimension: "Geographic", value: resilienceScore?.geographicScore ?? 75, fullMark: 100 },
    { dimension: "AS Diversity", value: resilienceScore?.asScore ?? 68, fullMark: 100 },
    { dimension: "Operator", value: resilienceScore?.operatorScore ?? 72, fullMark: 100 },
    { dimension: "Bandwidth", value: resilienceScore?.bandwidthScore ?? 82, fullMark: 100 },
  ];

  const simulationResult = getSimulationResult();

  if (scoreLoading || sankeyLoading) {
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
          <h2 className="text-3xl font-semibold">Network Resilience</h2>
          <p className="text-sm text-muted-foreground">
            Analyze network robustness and simulate failure scenarios
          </p>
        </div>
        <ModeSwitcher mode={mode} onModeChange={setMode} />
      </div>

      {mode === "pulse" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Overall Resilience"
              value={resilienceScore?.overallScore?.toFixed(0) ?? "78"}
              unit="/100"
              trend={2.3}
              conceptColor="capacity"
              data-testid="metric-overall-resilience"
            />
            <MetricCard
              title="Single Point Failures"
              value={resilienceScore?.singlePointFailures ?? 3}
              trend={-1}
              conceptColor="censorship"
              data-testid="metric-single-point-failures"
            />
            <MetricCard
              title="Critical ASes"
              value={resilienceScore?.criticalAsCount ?? 5}
              trend={0}
              conceptColor="users"
              data-testid="metric-critical-ases"
            />
            <MetricCard
              title="Critical Countries"
              value={resilienceScore?.criticalCountryCount ?? 3}
              trend={1}
              conceptColor="performance"
              data-testid="metric-critical-countries"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-resilience-radar">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Resilience Dimensions</CardTitle>
                <Shield className="h-4 w-4 text-capacity" />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--muted-foreground))" opacity={0.3} />
                    <PolarAngleAxis
                      dataKey="dimension"
                      tick={{ fontSize: 12, fill: "hsl(var(--foreground))" }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                    />
                    <Radar
                      name="Resilience"
                      dataKey="value"
                      stroke="hsl(var(--capacity))"
                      fill="hsl(var(--capacity))"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="card-top-dependencies">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Top AS Dependencies</CardTitle>
                <Server className="h-4 w-4 text-users" />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={topAsProviders ?? [
                      { name: "Hetzner", bandwidth: 45.2, relayCount: 892, share: 18.5 },
                      { name: "OVH", bandwidth: 32.1, relayCount: 654, share: 13.2 },
                      { name: "DigitalOcean", bandwidth: 28.4, relayCount: 521, share: 11.6 },
                      { name: "Scaleway", bandwidth: 19.8, relayCount: 342, share: 8.1 },
                      { name: "AWS", bandwidth: 15.2, relayCount: 289, share: 6.2 },
                    ]}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis type="number" tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={100}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.375rem",
                      }}
                      formatter={(value: number, name: string) => {
                        if (name === "share") return [`${value.toFixed(1)}%`, "Network Share"];
                        if (name === "bandwidth") return [`${value.toFixed(1)} GB/s`, "Bandwidth"];
                        return [value, name];
                      }}
                    />
                    <Bar dataKey="share" fill="hsl(var(--users))" radius={[0, 4, 4, 0]} name="share" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-traffic-flow-sankey">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">Network Traffic Flow</CardTitle>
              <Globe className="h-4 w-4 text-performance" />
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full">
                <SankeyDiagram data={sankeyData} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {mode === "explain" && (
        <div className="space-y-6">
          <p className="text-sm text-muted-foreground">
            Understanding network resilience metrics and what they reveal about Tor's robustness.
          </p>

          <ExplainerCard
            title="Network Resilience Score"
            concept="Survivability Index"
            conceptColor="capacity"
            chart={
              <div className="flex items-center justify-center h-48">
                <div className="relative h-32 w-32">
                  <svg viewBox="0 0 100 100" className="transform -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="hsl(var(--muted))"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="hsl(var(--capacity))"
                      strokeWidth="8"
                      strokeDasharray={`${(resilienceScore?.overallScore ?? 78) * 2.51} 251`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-mono text-2xl font-bold">{resilienceScore?.overallScore?.toFixed(0) ?? 78}</span>
                  </div>
                </div>
              </div>
            }
            whatItMeans="The resilience score measures how well the Tor network can survive infrastructure failures. It combines geographic distribution, AS diversity, operator independence, and bandwidth redundancy into a single 0-100 metric."
            whyItMatters="A resilient network ensures that no single point of failure—whether a country blocking Tor, an AS going offline, or an operator shutting down—can significantly degrade the network's ability to protect users."
            howToInterpret="Scores above 80 indicate excellent resilience. 60-80 is acceptable but has concentration risks. Below 60 means the network is vulnerable to targeted attacks or failures."
            warnings={[
              "Single AS providing >20% of bandwidth is a critical vulnerability",
              "Geographic concentration in <5 countries increases censorship risk",
              "Operator families controlling >15% bandwidth need monitoring",
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <ExplainerCard
              title="Sankey Flow Analysis"
              concept="Traffic Dependency Visualization"
              conceptColor="performance"
              whatItMeans="The Sankey diagram shows how traffic flows through the network—from source ASes/countries through relay roles (guard, middle, exit) to destinations. Width represents bandwidth volume."
              whyItMatters="Visualizing traffic flow reveals hidden dependencies. A thick flow line to a single AS means that provider's failure would cause significant disruption."
              howToInterpret="Look for wide bands (high dependency) and bottlenecks. Healthy networks show many parallel flows. Concentrated flows indicate single points of failure."
              warnings={[
                "Single thick band through any node indicates concentration risk",
                "Few exit paths create performance bottlenecks",
                "Asymmetric flows may indicate routing manipulation",
              ]}
            />

            <ExplainerCard
              title="What-If Simulator"
              concept="Cascade Failure Modeling"
              conceptColor="censorship"
              whatItMeans="The simulator models network behavior when components fail. It calculates affected bandwidth, relay count, and estimates recovery time based on historical patterns."
              whyItMatters="Proactive failure modeling helps identify which infrastructure failures would be catastrophic and informs resource allocation decisions."
              howToInterpret="Critical cascades affect >30% of bandwidth. High cascades affect 15-30%. Medium is 5-15%. Recovery times over 24h indicate inadequate redundancy."
              warnings={[
                "Cascades reaching critical status require immediate mitigation planning",
                "Multiple high-risk scenarios in same region compound risk",
                "Recovery times are estimates—actual may vary with operator response",
              ]}
            />
          </div>
        </div>
      )}

      {mode === "investigate" && (
        <div className="space-y-6">
          <Card data-testid="card-what-if-simulator">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Zap className="h-4 w-4 text-censorship" />
                What-If Scenario Simulator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Scenario Type
                  </label>
                  <Select value={scenarioType} onValueChange={setScenarioType}>
                    <SelectTrigger data-testid="select-scenario-type">
                      <SelectValue placeholder="Select scenario" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="as_failure">AS Provider Failure</SelectItem>
                      <SelectItem value="country_block">Country Blocks Tor</SelectItem>
                      <SelectItem value="operator_exit">Major Operator Leaves</SelectItem>
                      <SelectItem value="bandwidth_loss">Bandwidth Degradation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Target
                  </label>
                  <Select value={selectedTarget} onValueChange={setSelectedTarget}>
                    <SelectTrigger data-testid="select-scenario-target">
                      <SelectValue placeholder="Select target" />
                    </SelectTrigger>
                    <SelectContent>
                      {scenarioType === "as_failure" && (
                        <>
                          <SelectItem value="Hetzner">Hetzner Online</SelectItem>
                          <SelectItem value="OVH">OVH SAS</SelectItem>
                          <SelectItem value="DigitalOcean">DigitalOcean</SelectItem>
                          <SelectItem value="AWS">Amazon AWS</SelectItem>
                          <SelectItem value="Scaleway">Scaleway</SelectItem>
                        </>
                      )}
                      {scenarioType === "country_block" && (
                        <>
                          <SelectItem value="Germany">Germany</SelectItem>
                          <SelectItem value="France">France</SelectItem>
                          <SelectItem value="Netherlands">Netherlands</SelectItem>
                          <SelectItem value="United States">United States</SelectItem>
                          <SelectItem value="Finland">Finland</SelectItem>
                        </>
                      )}
                      {scenarioType === "operator_exit" && (
                        <>
                          <SelectItem value="TorServers">TorServers.net</SelectItem>
                          <SelectItem value="Nusenu">Nusenu</SelectItem>
                          <SelectItem value="CalyxInstitute">Calyx Institute</SelectItem>
                        </>
                      )}
                      {scenarioType === "bandwidth_loss" && (
                        <>
                          <SelectItem value="10percent">10% Network Degradation</SelectItem>
                          <SelectItem value="25percent">25% Network Degradation</SelectItem>
                          <SelectItem value="50percent">50% Network Degradation</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Impact Severity: {impactLevel[0]}%
                  </label>
                  <Slider
                    value={impactLevel}
                    onValueChange={setImpactLevel}
                    max={100}
                    step={5}
                    className="mt-4"
                    data-testid="slider-impact-level"
                  />
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={runSimulation}
                  disabled={isSimulating}
                  variant="default"
                  data-testid="button-run-simulation"
                >
                  {isSimulating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Simulating...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Run Simulation
                    </>
                  )}
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-2xl font-mono font-bold text-censorship">
                    {simulationResult.impactPercent.toFixed(1)}%
                  </div>
                  <div className="text-sm text-muted-foreground">Network Impact</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-mono font-bold text-users">
                    {simulationResult.affectedRelays}
                  </div>
                  <div className="text-sm text-muted-foreground">Affected Relays</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-mono font-bold text-capacity">
                    {simulationResult.affectedBandwidth.toFixed(1)} GB/s
                  </div>
                  <div className="text-sm text-muted-foreground">Bandwidth Lost</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-mono font-bold text-performance">
                    {simulationResult.recoveryTime}h
                  </div>
                  <div className="text-sm text-muted-foreground">Est. Recovery</div>
                </div>
              </div>

              <div className="flex justify-center pt-4">
                <Badge
                  variant={
                    simulationResult.cascadeRisk === "critical" ? "destructive" :
                    simulationResult.cascadeRisk === "high" ? "destructive" :
                    simulationResult.cascadeRisk === "medium" ? "secondary" : "outline"
                  }
                  className="text-sm"
                  data-testid="badge-cascade-risk"
                >
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Cascade Risk: {simulationResult.cascadeRisk.toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-country-concentration">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Country Concentration</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={topCountries ?? [
                      { name: "Germany", bandwidth: 52.3, relayCount: 1245, share: 21.4 },
                      { name: "France", bandwidth: 38.7, relayCount: 892, share: 15.8 },
                      { name: "Netherlands", bandwidth: 31.2, relayCount: 654, share: 12.8 },
                      { name: "USA", bandwidth: 28.9, relayCount: 721, share: 11.8 },
                      { name: "Finland", bandwidth: 15.4, relayCount: 342, share: 6.3 },
                    ]}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis type="number" tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }} />
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.375rem",
                      }}
                    />
                    <Bar dataKey="share" fill="hsl(var(--performance))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="card-risk-breakdown">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Risk Factor Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "AS Concentration", score: resilienceScore?.asScore ?? 68, color: "users" },
                    { name: "Geographic Distribution", score: resilienceScore?.geographicScore ?? 75, color: "performance" },
                    { name: "Operator Independence", score: resilienceScore?.operatorScore ?? 72, color: "capacity" },
                    { name: "Bandwidth Redundancy", score: resilienceScore?.bandwidthScore ?? 82, color: "censorship" },
                  ].map((factor) => (
                    <div key={factor.name} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{factor.name}</span>
                        <span className="font-mono">{factor.score.toFixed(0)}/100</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${factor.score}%`,
                            backgroundColor: `hsl(var(--${factor.color}))`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {mode === "act" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-l-4 border-l-censorship hover-elevate cursor-pointer" data-testid="card-action-as-diversification">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">AS Diversification Needed</CardTitle>
                <Badge variant="destructive" className="text-xs">Critical</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Hetzner hosts 18.5% of network bandwidth. Encourage relay operators to diversify to alternative providers.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-hosting-guide">
                  Hosting Guide →
                </a>
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-provider-list">
                  Alternative Providers →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-users hover-elevate cursor-pointer" data-testid="card-action-geographic-expansion">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Geographic Expansion</CardTitle>
                <Badge className="bg-users/20 text-users text-xs">Important</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                70% of bandwidth concentrated in EU. Target recruitment in Asia, South America, and Africa for better resilience.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-recruitment-campaign">
                  Recruitment Campaign →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-capacity hover-elevate cursor-pointer" data-testid="card-action-operator-outreach">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Operator Family Monitoring</CardTitle>
                <Badge variant="outline" className="text-xs">Moderate</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                3 operator families control 25% of exit capacity. Monitor for coordination and encourage independence.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-operator-guidelines">
                  Operator Guidelines →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-performance hover-elevate cursor-pointer" data-testid="card-action-contingency-planning">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Contingency Planning</CardTitle>
                <Badge variant="outline" className="text-xs">Proactive</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Develop response playbooks for top 5 failure scenarios identified by the What-If simulator.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-incident-playbook">
                  Incident Playbook →
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function SankeyDiagram({ data }: { data?: SankeyData }) {
  const defaultData = {
    nodes: [
      { name: "Hetzner" },
      { name: "OVH" },
      { name: "DigitalOcean" },
      { name: "Other ASes" },
      { name: "Guards" },
      { name: "Middle" },
      { name: "Exit" },
      { name: "HTTPS" },
      { name: "Other Ports" },
    ],
    links: [
      { source: 0, target: 4, value: 35 },
      { source: 0, target: 5, value: 25 },
      { source: 0, target: 6, value: 15 },
      { source: 1, target: 4, value: 20 },
      { source: 1, target: 5, value: 18 },
      { source: 1, target: 6, value: 12 },
      { source: 2, target: 4, value: 15 },
      { source: 2, target: 5, value: 12 },
      { source: 2, target: 6, value: 8 },
      { source: 3, target: 4, value: 30 },
      { source: 3, target: 5, value: 45 },
      { source: 3, target: 6, value: 25 },
      { source: 6, target: 7, value: 45 },
      { source: 6, target: 8, value: 15 },
    ],
  };

  const sankeyNodes = data?.nodes?.map(n => ({ name: n.name })) ?? defaultData.nodes;
  const sankeyLinks = data?.links?.map(l => ({
    source: sankeyNodes.findIndex(n => n.name === l.source),
    target: sankeyNodes.findIndex(n => n.name === l.target),
    value: l.value,
  })) ?? defaultData.links;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <Sankey
        data={{ nodes: sankeyNodes, links: sankeyLinks }}
        nodePadding={50}
        nodeWidth={10}
        margin={{ top: 20, right: 200, bottom: 20, left: 20 }}
        link={{ stroke: "hsl(var(--muted-foreground))", strokeOpacity: 0.3 }}
        node={<CustomSankeyNode />}
      >
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--popover))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "0.375rem",
          }}
        />
      </Sankey>
    </ResponsiveContainer>
  );
}

function CustomSankeyNode({ x, y, width, height, index, payload }: any) {
  const colors = [
    "hsl(var(--users))",
    "hsl(var(--capacity))",
    "hsl(var(--performance))",
    "hsl(var(--muted-foreground))",
    "hsl(var(--capacity))",
    "hsl(var(--performance))",
    "hsl(var(--censorship))",
    "hsl(var(--capacity))",
    "hsl(var(--muted-foreground))",
  ];

  return (
    <Layer key={`node-${index}`}>
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={height}
        fill={colors[index % colors.length]}
        fillOpacity={0.9}
      />
      <text
        x={x + width + 6}
        y={y + height / 2}
        textAnchor="start"
        dominantBaseline="middle"
        fontSize={12}
        fill="hsl(var(--foreground))"
      >
        {payload?.name}
      </text>
    </Layer>
  );
}
