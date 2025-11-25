import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ModeSwitcher } from "@/components/mode-switcher";
import { MetricCard } from "@/components/metric-card";
import { ExplainerCard } from "@/components/explainer-card";
import {
  ResponsiveContainer,
  Treemap,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  UsersRound,
  AlertTriangle,
  TrendingUp,
  Globe,
  Server,
} from "lucide-react";
import type { Mode } from "@/components/mode-switcher";
import type { OperatorFamily } from "@shared/schema";

const COLORS = [
  "hsl(var(--capacity))",
  "hsl(var(--users))",
  "hsl(var(--performance))",
  "hsl(var(--censorship))",
  "#6366f1",
  "#ec4899",
  "#8b5cf6",
  "#f97316",
];

export default function OperatorFamilies() {
  const [mode, setMode] = useState<Mode>("pulse");

  const { data: families, isLoading } = useQuery<OperatorFamily[]>({
    queryKey: ["/api/operator-families"],
  });

  const { data: concentrationMetrics } = useQuery<{
    giniCoefficient: number;
    top5Share: number;
    top10Share: number;
    totalFamilies: number;
    totalBandwidth: number;
  }>({
    queryKey: ["/api/operator-families/concentration"],
  });

  const defaultFamilies: OperatorFamily[] = [
    { id: "1", familyId: "torservers", operatorName: "TorServers.net", relayCount: 45, totalBandwidth: 8.5, networkShare: 0.085, countries: ["DE", "NL", "FR", "US"], asnCount: 12, avgUptime: 0.98, concentrationRisk: "medium" },
    { id: "2", familyId: "nusenu", operatorName: "Nusenu", relayCount: 38, totalBandwidth: 7.2, networkShare: 0.072, countries: ["DE", "NL"], asnCount: 8, avgUptime: 0.96, concentrationRisk: "low" },
    { id: "3", familyId: "calyx", operatorName: "Calyx Institute", relayCount: 28, totalBandwidth: 5.8, networkShare: 0.058, countries: ["US", "NL"], asnCount: 5, avgUptime: 0.99, concentrationRisk: "low" },
    { id: "4", familyId: "digitalcourage", operatorName: "Digitalcourage", relayCount: 22, totalBandwidth: 4.2, networkShare: 0.042, countries: ["DE"], asnCount: 3, avgUptime: 0.97, concentrationRisk: "low" },
    { id: "5", familyId: "riseup", operatorName: "Riseup Networks", relayCount: 18, totalBandwidth: 3.5, networkShare: 0.035, countries: ["US", "NL"], asnCount: 4, avgUptime: 0.95, concentrationRisk: "low" },
    { id: "6", familyId: "noname-family1", operatorName: "Anonymous Family 1", relayCount: 85, totalBandwidth: 15.2, networkShare: 0.152, countries: ["DE", "FR"], asnCount: 2, avgUptime: 0.89, concentrationRisk: "high" },
    { id: "7", familyId: "noname-family2", operatorName: "Anonymous Family 2", relayCount: 62, totalBandwidth: 11.8, networkShare: 0.118, countries: ["NL"], asnCount: 1, avgUptime: 0.91, concentrationRisk: "high" },
    { id: "8", familyId: "independent", operatorName: "Independent Operators", relayCount: 2500, totalBandwidth: 43.8, networkShare: 0.438, countries: ["Multiple"], asnCount: 450, avgUptime: 0.85, concentrationRisk: "low" },
  ];

  const displayFamilies = families?.length ? families : defaultFamilies;

  const treemapData = displayFamilies.map(f => ({
    name: f.operatorName || f.familyId,
    size: f.totalBandwidth,
    relays: f.relayCount,
    share: (f.networkShare * 100).toFixed(1),
    risk: f.concentrationRisk,
  }));

  const pieData = displayFamilies.slice(0, 7).map(f => ({
    name: f.operatorName || f.familyId,
    value: f.networkShare * 100,
  }));

  const riskDistribution = [
    { risk: "Low", count: displayFamilies.filter(f => f.concentrationRisk === "low").length, color: "hsl(var(--capacity))" },
    { risk: "Medium", count: displayFamilies.filter(f => f.concentrationRisk === "medium").length, color: "hsl(var(--users))" },
    { risk: "High", count: displayFamilies.filter(f => f.concentrationRisk === "high").length, color: "hsl(var(--censorship))" },
  ];

  if (isLoading) {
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
          <h2 className="text-3xl font-semibold">Operator Families</h2>
          <p className="text-sm text-muted-foreground">
            Analyze relay family concentration and operator diversity
          </p>
        </div>
        <ModeSwitcher mode={mode} onModeChange={setMode} />
      </div>

      {mode === "pulse" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Total Families"
              value={concentrationMetrics?.totalFamilies ?? displayFamilies.length}
              trend={2}
              conceptColor="capacity"
              data-testid="metric-total-families"
            />
            <MetricCard
              title="Top 5 Share"
              value={`${(concentrationMetrics?.top5Share ?? 48.5).toFixed(1)}%`}
              trend={-1.2}
              conceptColor="users"
              data-testid="metric-top5-share"
            />
            <MetricCard
              title="Gini Coefficient"
              value={(concentrationMetrics?.giniCoefficient ?? 0.62).toFixed(2)}
              trend={0.5}
              conceptColor="censorship"
              data-testid="metric-gini-coefficient"
            />
            <MetricCard
              title="High Risk Families"
              value={riskDistribution.find(r => r.risk === "High")?.count ?? 2}
              trend={1}
              conceptColor="censorship"
              data-testid="metric-high-risk-families"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-family-treemap">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Family Bandwidth Distribution</CardTitle>
                <UsersRound className="h-4 w-4 text-users" />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <Treemap
                    data={treemapData}
                    dataKey="size"
                    aspectRatio={4 / 3}
                    stroke="hsl(var(--border))"
                    fill="hsl(var(--capacity))"
                    content={<CustomTreemapContent />}
                  >
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.375rem",
                      }}
                      formatter={(value: number, name: string, props: any) => {
                        const item = props.payload;
                        return [
                          <div key="tooltip" className="space-y-1">
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {item.size?.toFixed(1)} GB/s ({item.share}%)
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {item.relays} relays
                            </div>
                          </div>,
                          "",
                        ];
                      }}
                    />
                  </Treemap>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="card-family-pie">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Network Share by Family</CardTitle>
                <Globe className="h-4 w-4 text-performance" />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, value }) => `${name.substring(0, 12)}${name.length > 12 ? "..." : ""}: ${value.toFixed(1)}%`}
                      labelLine={false}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.375rem",
                      }}
                      formatter={(value: number) => [`${value.toFixed(1)}%`, "Network Share"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-chord-diagram">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">Family Interconnections</CardTitle>
              <Server className="h-4 w-4 text-capacity" />
            </CardHeader>
            <CardContent>
              <ChordDiagram families={displayFamilies.slice(0, 8)} />
            </CardContent>
          </Card>
        </div>
      )}

      {mode === "explain" && (
        <div className="space-y-6">
          <p className="text-sm text-muted-foreground">
            Understanding operator family metrics and their impact on network decentralization.
          </p>

          <ExplainerCard
            title="Operator Families"
            concept="Relay Grouping"
            conceptColor="users"
            chart={
              <div className="h-32 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-4">
                  {riskDistribution.map(r => (
                    <div key={r.risk} className="text-center">
                      <div className="text-2xl font-mono font-bold" style={{ color: r.color }}>{r.count}</div>
                      <div className="text-xs text-muted-foreground">{r.risk} Risk</div>
                    </div>
                  ))}
                </div>
              </div>
            }
            whatItMeans="Operator families are groups of relays run by the same entity. Tor uses the MyFamily configuration to identify related relays, preventing circuits from using multiple relays from the same family (which would compromise anonymity)."
            whyItMatters="While families improve transparency, concentration in few families undermines decentralization. If a large family goes offline or is compromised, it could significantly impact network capacity or security."
            howToInterpret="Healthy networks have many small families with no single family exceeding 5% network share. High concentration (Gini > 0.7) indicates too much traffic flowing through few operators."
            warnings={[
              "Families controlling >10% of exit capacity are critical dependencies",
              "Anonymous families (no contact info) require extra monitoring",
              "Sudden family size increases may indicate Sybil attempts",
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <ExplainerCard
              title="Chord Diagram"
              concept="Family Interconnections"
              conceptColor="capacity"
              whatItMeans="The chord diagram shows relationships between operator families based on shared infrastructure (ASNs, countries). Thicker arcs indicate stronger connections—families that share more infrastructure."
              whyItMatters="Interconnected families may share common failure modes. If families share the same AS or country, a single infrastructure failure could affect multiple families simultaneously."
              howToInterpret="Dense interconnections suggest hidden concentration risk. Ideally, families should be independent with minimal shared infrastructure."
              warnings={[
                "Multiple families in single AS creates correlated failure risk",
                "Geographic clustering reduces censorship resistance",
                "Strong interconnections may indicate undisclosed coordination",
              ]}
            />

            <ExplainerCard
              title="Gini Coefficient"
              concept="Concentration Metric"
              conceptColor="censorship"
              whatItMeans="The Gini coefficient measures inequality in bandwidth distribution across families. 0 = perfect equality (all families equal), 1 = maximum inequality (one family has everything)."
              whyItMatters="Higher Gini values indicate concentration risk. Networks with Gini > 0.7 are vulnerable to targeted attacks or failures affecting dominant families."
              howToInterpret="Gini < 0.4: Healthy distribution. 0.4-0.6: Moderate concentration, monitor closely. > 0.6: High concentration, action needed to diversify."
              warnings={[
                "Gini trending upward indicates growing concentration",
                "May underestimate risk if families are interconnected",
                "Independent operators often provide better resilience than family relays",
              ]}
            />
          </div>
        </div>
      )}

      {mode === "investigate" && (
        <div className="space-y-6">
          <Card data-testid="card-family-details">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">Family Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium">Family</th>
                      <th className="text-right py-2 px-3 font-medium">Relays</th>
                      <th className="text-right py-2 px-3 font-medium">Bandwidth</th>
                      <th className="text-right py-2 px-3 font-medium">Share</th>
                      <th className="text-center py-2 px-3 font-medium">Countries</th>
                      <th className="text-right py-2 px-3 font-medium">ASNs</th>
                      <th className="text-right py-2 px-3 font-medium">Uptime</th>
                      <th className="text-center py-2 px-3 font-medium">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayFamilies.map((family, idx) => (
                      <tr key={family.id} className="border-b hover:bg-muted/50" data-testid={`row-family-${idx}`}>
                        <td className="py-2 px-3 font-medium">{family.operatorName || family.familyId}</td>
                        <td className="py-2 px-3 text-right font-mono">{family.relayCount}</td>
                        <td className="py-2 px-3 text-right font-mono">{family.totalBandwidth.toFixed(1)} GB/s</td>
                        <td className="py-2 px-3 text-right font-mono">{(family.networkShare * 100).toFixed(1)}%</td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-xs">{Array.isArray(family.countries) ? family.countries.join(", ") : family.countries}</span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono">{family.asnCount}</td>
                        <td className="py-2 px-3 text-right font-mono">{(family.avgUptime * 100).toFixed(0)}%</td>
                        <td className="py-2 px-3 text-center">
                          <Badge
                            variant={
                              family.concentrationRisk === "high" ? "destructive" :
                              family.concentrationRisk === "medium" ? "secondary" : "outline"
                            }
                            className="text-xs"
                          >
                            {family.concentrationRisk}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-risk-distribution">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={riskDistribution}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="risk" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.375rem",
                      }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--users))" radius={[4, 4, 0, 0]}>
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="card-concentration-gauge">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-base font-medium">Concentration Index</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center h-[250px]">
                  <div className="relative h-40 w-40">
                    <svg viewBox="0 0 100 100" className="transform -rotate-90">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="hsl(var(--muted))"
                        strokeWidth="12"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={(concentrationMetrics?.giniCoefficient ?? 0.62) > 0.7 ? "hsl(var(--censorship))" : (concentrationMetrics?.giniCoefficient ?? 0.62) > 0.5 ? "hsl(var(--users))" : "hsl(var(--capacity))"}
                        strokeWidth="12"
                        strokeDasharray={`${(concentrationMetrics?.giniCoefficient ?? 0.62) * 251} 251`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono text-3xl font-bold">
                        {(concentrationMetrics?.giniCoefficient ?? 0.62).toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground">Gini</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-capacity" />
                      <span className="text-muted-foreground">&lt; 0.5</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-users" />
                      <span className="text-muted-foreground">0.5-0.7</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-3 w-3 rounded-full bg-censorship" />
                      <span className="text-muted-foreground">&gt; 0.7</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {mode === "act" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-l-4 border-l-censorship hover-elevate cursor-pointer" data-testid="card-action-large-families">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Monitor Large Anonymous Families</CardTitle>
                <Badge variant="destructive" className="text-xs">Critical</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                2 anonymous families control 27% of network capacity without contact information.
                Establish communication channels.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-family-policy">
                  Family Policy →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-users hover-elevate cursor-pointer" data-testid="card-action-concentration">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Reduce Exit Concentration</CardTitle>
                <Badge className="bg-users/20 text-users text-xs">Important</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Top 3 families provide 35% of exit capacity. Recruit new exit operators to improve diversity.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-exit-recruitment">
                  Exit Recruitment →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-capacity hover-elevate cursor-pointer" data-testid="card-action-independent-operators">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Support Independent Operators</CardTitle>
                <Badge variant="outline" className="text-xs">Proactive</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Independent operators (non-family relays) provide 43.8% of bandwidth. Develop support programs.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-operator-support">
                  Support Programs →
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-performance hover-elevate cursor-pointer" data-testid="card-action-geographic-diversity">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">Improve Family Geographic Diversity</CardTitle>
                <Badge variant="outline" className="text-xs">Strategic</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Most families concentrated in DE/NL/US. Encourage expansion to underrepresented regions.
              </p>
              <div className="flex gap-2">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-geographic-guide">
                  Geographic Guide →
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function CustomTreemapContent({ x, y, width, height, name, size, share, risk }: any) {
  if (width < 50 || height < 30) return null;
  
  const riskColors: Record<string, string> = {
    low: "hsl(var(--capacity))",
    medium: "hsl(var(--users))",
    high: "hsl(var(--censorship))",
  };

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={riskColors[risk] || "hsl(var(--muted))"}
        fillOpacity={0.8}
        stroke="hsl(var(--background))"
        strokeWidth={2}
      />
      {width > 80 && height > 40 && (
        <>
          <text
            x={x + width / 2}
            y={y + height / 2 - 8}
            textAnchor="middle"
            fill="hsl(var(--foreground))"
            fontSize={11}
            fontWeight={500}
          >
            {name?.substring(0, 15)}{name?.length > 15 ? "..." : ""}
          </text>
          <text
            x={x + width / 2}
            y={y + height / 2 + 8}
            textAnchor="middle"
            fill="hsl(var(--muted-foreground))"
            fontSize={10}
            fontFamily="var(--font-mono)"
          >
            {size?.toFixed(1)} GB/s
          </text>
        </>
      )}
    </g>
  );
}

function ChordDiagram({ families }: { families: OperatorFamily[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 350 });

  useEffect(() => {
    if (svgRef.current?.parentElement) {
      const { width } = svgRef.current.parentElement.getBoundingClientRect();
      setDimensions({ width: Math.min(width, 500), height: 350 });
    }
  }, []);

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;
  const radius = Math.min(centerX, centerY) - 60;

  const totalShare = families.reduce((sum, f) => sum + f.networkShare, 0);
  let currentAngle = 0;
  
  const arcs = families.map((family, i) => {
    const angle = (family.networkShare / totalShare) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;
    
    const midAngle = (startAngle + endAngle) / 2;
    const labelRadius = radius + 25;
    
    return {
      family,
      startAngle,
      endAngle,
      midAngle,
      color: COLORS[i % COLORS.length],
      labelX: centerX + Math.cos(midAngle - Math.PI / 2) * labelRadius,
      labelY: centerY + Math.sin(midAngle - Math.PI / 2) * labelRadius,
    };
  });

  const connections: { source: number; target: number; strength: number }[] = [];
  for (let i = 0; i < families.length; i++) {
    for (let j = i + 1; j < families.length; j++) {
      const f1Countries = new Set(families[i].countries);
      const f2Countries = families[j].countries;
      const sharedCountries = f2Countries.filter(c => f1Countries.has(c)).length;
      
      if (sharedCountries > 0) {
        connections.push({
          source: i,
          target: j,
          strength: sharedCountries / Math.max(families[i].countries.length, families[j].countries.length),
        });
      }
    }
  }

  const describeArc = (startAngle: number, endAngle: number, r: number) => {
    const start = {
      x: centerX + Math.cos(startAngle - Math.PI / 2) * r,
      y: centerY + Math.sin(startAngle - Math.PI / 2) * r,
    };
    const end = {
      x: centerX + Math.cos(endAngle - Math.PI / 2) * r,
      y: centerY + Math.sin(endAngle - Math.PI / 2) * r,
    };
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  return (
    <svg ref={svgRef} width="100%" height={dimensions.height} viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}>
      {connections.map((conn, i) => {
        const sourceArc = arcs[conn.source];
        const targetArc = arcs[conn.target];
        const sourceMid = (sourceArc.startAngle + sourceArc.endAngle) / 2;
        const targetMid = (targetArc.startAngle + targetArc.endAngle) / 2;
        
        const sourceX = centerX + Math.cos(sourceMid - Math.PI / 2) * (radius - 10);
        const sourceY = centerY + Math.sin(sourceMid - Math.PI / 2) * (radius - 10);
        const targetX = centerX + Math.cos(targetMid - Math.PI / 2) * (radius - 10);
        const targetY = centerY + Math.sin(targetMid - Math.PI / 2) * (radius - 10);
        
        return (
          <path
            key={`conn-${i}`}
            d={`M ${sourceX} ${sourceY} Q ${centerX} ${centerY} ${targetX} ${targetY}`}
            fill="none"
            stroke={sourceArc.color}
            strokeWidth={conn.strength * 8 + 1}
            strokeOpacity={0.3}
          />
        );
      })}

      {arcs.map((arc, i) => (
        <g key={`arc-${i}`}>
          <path
            d={describeArc(arc.startAngle, arc.endAngle, radius)}
            fill="none"
            stroke={arc.color}
            strokeWidth={18}
            strokeLinecap="round"
          />
          <text
            x={arc.labelX}
            y={arc.labelY}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={9}
            fill="hsl(var(--foreground))"
          >
            {arc.family.operatorName?.substring(0, 10) || arc.family.familyId.substring(0, 10)}
          </text>
        </g>
      ))}
    </svg>
  );
}
