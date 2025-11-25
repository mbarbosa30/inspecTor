import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Fingerprint, AlertTriangle, Network, Activity, Eye, Server } from "lucide-react";
import { 
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, ZAxis, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import type { SybilCluster } from "@shared/schema";

const THREAT_COLORS = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#22c55e",
};

function getThreatLevel(score: number): "high" | "medium" | "low" {
  if (score >= 0.8) return "high";
  if (score >= 0.6) return "medium";
  return "low";
}

function ClusterBubbleChart({ clusters }: { clusters: SybilCluster[] }) {
  const data = clusters.map(cluster => ({
    x: cluster.uptimeCorrelation * 100,
    y: cluster.bandwidthSimilarity * 100,
    z: cluster.relayCount * 10,
    suspicionScore: cluster.suspicionScore,
    clusterId: cluster.clusterId,
    relayCount: cluster.relayCount,
    threat: getThreatLevel(cluster.suspicionScore),
  }));

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ScatterChart>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          type="number" 
          dataKey="x" 
          name="Uptime Correlation"
          domain={[0, 100]}
          label={{ value: "Uptime Correlation %", position: "bottom", offset: -5 }}
        />
        <YAxis 
          type="number" 
          dataKey="y" 
          name="Bandwidth Similarity"
          domain={[0, 100]}
          label={{ value: "Bandwidth Similarity %", angle: -90, position: "insideLeft" }}
        />
        <ZAxis type="number" dataKey="z" range={[50, 400]} name="Relay Count" />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-popover border rounded-md p-3 shadow-md">
                <div className="font-semibold flex items-center gap-2">
                  {d.clusterId}
                  <Badge 
                    className="capitalize"
                    style={{ backgroundColor: THREAT_COLORS[d.threat as keyof typeof THREAT_COLORS] }}
                  >
                    {d.threat} risk
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  Suspicion: <span className="font-mono">{(d.suspicionScore * 100)?.toFixed?.(1) ?? "0"}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Relays: <span className="font-mono">{d.relayCount}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Uptime corr: <span className="font-mono">{d.x?.toFixed?.(1) ?? "0"}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Bandwidth sim: <span className="font-mono">{d.y?.toFixed?.(1) ?? "0"}%</span>
                </div>
              </div>
            );
          }}
        />
        <Legend />
        <Scatter 
          name="Clusters" 
          data={data} 
          fill="#8b5cf6"
        >
          {data.map((entry, index) => (
            <circle
              key={`circle-${index}`}
              fill={THREAT_COLORS[entry.threat]}
              opacity={0.7}
            />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function ThreatRadar({ cluster }: { cluster: SybilCluster }) {
  const data = [
    { subject: "Uptime Correlation", value: cluster.uptimeCorrelation * 100, fullMark: 100 },
    { subject: "Bandwidth Similarity", value: cluster.bandwidthSimilarity * 100, fullMark: 100 },
    { subject: "Suspicion Score", value: cluster.suspicionScore * 100, fullMark: 100 },
    { subject: "Join Proximity", value: Math.max(0, 100 - cluster.joinTimeProximity * 2), fullMark: 100 },
    { subject: "Shared ASN", value: cluster.sharedAsn * 100, fullMark: 100 },
  ];

  return (
    <ResponsiveContainer width="100%" height={250}>
      <RadarChart data={data}>
        <PolarGrid className="stroke-muted" />
        <PolarAngleAxis dataKey="subject" className="text-xs" />
        <PolarRadiusAxis angle={90} domain={[0, 100]} />
        <Radar
          name={cluster.clusterId}
          dataKey="value"
          stroke={THREAT_COLORS[getThreatLevel(cluster.suspicionScore)]}
          fill={THREAT_COLORS[getThreatLevel(cluster.suspicionScore)]}
          fillOpacity={0.3}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

function ClusterTable({ clusters }: { clusters: SybilCluster[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-medium">Cluster ID</th>
            <th className="text-right py-3 px-4 font-medium">Relays</th>
            <th className="text-right py-3 px-4 font-medium">Suspicion</th>
            <th className="text-right py-3 px-4 font-medium">Uptime Corr</th>
            <th className="text-right py-3 px-4 font-medium">BW Similarity</th>
            <th className="text-center py-3 px-4 font-medium">Method</th>
            <th className="text-center py-3 px-4 font-medium">Risk</th>
          </tr>
        </thead>
        <tbody>
          {clusters.map((cluster) => {
            const threat = getThreatLevel(cluster.suspicionScore);
            return (
              <tr key={cluster.id} className="border-b hover-elevate" data-testid={`row-cluster-${cluster.clusterId}`}>
                <td className="py-3 px-4 font-mono text-sm">{cluster.clusterId}</td>
                <td className="py-3 px-4 text-right font-mono">{cluster.relayCount}</td>
                <td className="py-3 px-4 text-right font-mono">{(cluster.suspicionScore * 100)?.toFixed?.(1) ?? "0"}%</td>
                <td className="py-3 px-4 text-right font-mono">{(cluster.uptimeCorrelation * 100)?.toFixed?.(1) ?? "0"}%</td>
                <td className="py-3 px-4 text-right font-mono">{(cluster.bandwidthSimilarity * 100)?.toFixed?.(1) ?? "0"}%</td>
                <td className="py-3 px-4 text-center">
                  <Badge variant="outline" className="capitalize">{cluster.detectionMethod}</Badge>
                </td>
                <td className="py-3 px-4 text-center">
                  <Badge 
                    className="capitalize"
                    style={{ backgroundColor: THREAT_COLORS[threat] }}
                  >
                    {threat}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ClusterCards({ clusters }: { clusters: SybilCluster[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {clusters.map((cluster) => {
        const threat = getThreatLevel(cluster.suspicionScore);
        return (
          <Card 
            key={cluster.id} 
            className="overflow-hidden"
            data-testid={`card-cluster-${cluster.clusterId}`}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-mono">{cluster.clusterId}</CardTitle>
                <Badge 
                  className="capitalize"
                  style={{ backgroundColor: THREAT_COLORS[threat] }}
                >
                  {threat} risk
                </Badge>
              </div>
              <CardDescription>
                {cluster.relayCount} relays via {cluster.detectionMethod} detection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ThreatRadar cluster={cluster} />
              <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                <div>
                  <span className="text-muted-foreground">Suspicion:</span>
                  <span className="font-mono ml-2">{(cluster.suspicionScore * 100)?.toFixed?.(1) ?? "0"}%</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Join time:</span>
                  <span className="font-mono ml-2">{cluster.joinTimeProximity?.toFixed?.(1) ?? "0"}h</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Same ASN:</span>
                  <span className="font-mono ml-2">{cluster.sharedAsn === 1 ? "Yes" : "No"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default function SybilDetectionPage() {
  const { data: clusters = [], isLoading } = useQuery<SybilCluster[]>({
    queryKey: ["/api/sybil/clusters"],
  });

  const highRiskClusters = clusters.filter(c => getThreatLevel(c.suspicionScore) === "high");
  const totalSuspiciousRelays = clusters.reduce((sum, c) => sum + c.relayCount, 0);
  const avgSuspicion = clusters.length > 0
    ? clusters.reduce((sum, c) => sum + c.suspicionScore, 0) / clusters.length
    : 0;
  const detectionMethods = Array.from(new Set(clusters.map(c => c.detectionMethod)));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading sybil detection data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-purple-500/10">
          <Fingerprint className="w-6 h-6 text-purple-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Sybil Attack Detection</h1>
          <p className="text-muted-foreground">Identify coordinated relay clusters using correlation analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-clusters-detected">
          <CardHeader className="pb-2">
            <CardDescription>Clusters Detected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{clusters.length}</div>
            <div className="text-sm text-muted-foreground">suspicious groupings</div>
          </CardContent>
        </Card>

        <Card data-testid="card-high-risk">
          <CardHeader className="pb-2">
            <CardDescription>High-Risk Clusters</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold font-mono text-red-500">{highRiskClusters.length}</div>
              {highRiskClusters.length > 0 && (
                <AlertTriangle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="text-sm text-muted-foreground">require investigation</div>
          </CardContent>
        </Card>

        <Card data-testid="card-suspicious-relays">
          <CardHeader className="pb-2">
            <CardDescription>Suspicious Relays</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{totalSuspiciousRelays}</div>
            <div className="text-sm text-muted-foreground">in detected clusters</div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-suspicion">
          <CardHeader className="pb-2">
            <CardDescription>Avg Suspicion Score</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{(avgSuspicion * 100)?.toFixed?.(1) ?? "0"}%</div>
            <div className="text-sm text-muted-foreground">across all clusters</div>
          </CardContent>
        </Card>
      </div>

      {highRiskClusters.length > 0 && (
        <Card className="border-red-500/50 bg-red-500/5" data-testid="card-threat-alert">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="w-5 h-5" />
              High-Risk Cluster Alert
            </CardTitle>
            <CardDescription>
              The following clusters show strong Sybil attack indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {highRiskClusters.map(cluster => (
                <div key={cluster.id} className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Fingerprint className="w-4 h-4" />
                    <span className="font-mono">{cluster.clusterId}</span>
                    <Badge variant="outline" className="capitalize">{cluster.detectionMethod}</Badge>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <span className="font-mono">{cluster.relayCount} relays</span>
                    <span className="font-mono text-red-500">{(cluster.suspicionScore * 100)?.toFixed?.(0) ?? "0"}% suspicion</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="bubble" className="w-full">
        <TabsList data-testid="tabs-view-mode">
          <TabsTrigger value="bubble" data-testid="tab-bubble">
            <Activity className="w-4 h-4 mr-2" />
            Correlation Plot
          </TabsTrigger>
          <TabsTrigger value="cards" data-testid="tab-cards">
            <Eye className="w-4 h-4 mr-2" />
            Radar Analysis
          </TabsTrigger>
          <TabsTrigger value="table" data-testid="tab-table">
            <Server className="w-4 h-4 mr-2" />
            Details
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bubble">
          <Card>
            <CardHeader>
              <CardTitle>Cluster Correlation Analysis</CardTitle>
              <CardDescription>
                Bubble size indicates relay count. Position shows uptime/bandwidth correlation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ClusterBubbleChart clusters={clusters} />
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: THREAT_COLORS.low }} />
                  <span className="text-sm text-muted-foreground">Low Risk</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: THREAT_COLORS.medium }} />
                  <span className="text-sm text-muted-foreground">Medium Risk</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: THREAT_COLORS.high }} />
                  <span className="text-sm text-muted-foreground">High Risk</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cards">
          <ClusterCards clusters={clusters} />
        </TabsContent>

        <TabsContent value="table">
          <Card>
            <CardHeader>
              <CardTitle>Cluster Details</CardTitle>
              <CardDescription>
                Complete list of detected clusters with metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ClusterTable clusters={clusters} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Detection Methods</CardTitle>
          <CardDescription>
            Sybil detection techniques used to identify suspicious clusters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-semibold flex items-center gap-2">
                <Network className="w-4 h-4 text-purple-500" />
                Timing Analysis
              </h4>
              <p className="text-sm text-muted-foreground mt-2">
                Detects relays with highly correlated uptime patterns, suggesting coordinated operation
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-500" />
                Bandwidth Similarity
              </h4>
              <p className="text-sm text-muted-foreground mt-2">
                Identifies relays with unusually similar bandwidth characteristics
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-semibold flex items-center gap-2">
                <Eye className="w-4 h-4 text-purple-500" />
                Geographic Clustering
              </h4>
              <p className="text-sm text-muted-foreground mt-2">
                Flags concentrations of relays in the same ASN or geographic region
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
