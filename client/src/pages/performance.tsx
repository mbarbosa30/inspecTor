import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingDown, TrendingUp, Minus, AlertCircle } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ComposedChart,
} from "recharts";

export default function Performance() {
  const { data: ttfbData, isLoading } = useQuery<Array<{ timestamp: string; p50: number; p95: number }>>({
    queryKey: ["/api/performance/ttfb"],
  });

  const { data: downloadData } = useQuery<Array<{ timestamp: string; p50: number; p95: number; fileSize: string }>>({
    queryKey: ["/api/performance/download"],
  });

  const { data: pathInsights } = useQuery<Array<{ hopCount: number; avgLatency: number; successRate: number; sampleSize: number }>>({
    queryKey: ["/api/performance/path-insights"],
  });

  const { data: regressions } = useQuery<Array<{ version: string; releaseDate: string; impactScore: number; latencyChange: number; description: string }>>({
    queryKey: ["/api/performance/regressions"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-3xl font-semibold">Performance</h2>
        <p className="text-sm text-muted-foreground">
          OnionPerf and Torperf metrics
        </p>
      </div>

      <Tabs defaultValue="ttfb" className="w-full">
        <TabsList>
          <TabsTrigger value="ttfb" data-testid="tab-ttfb">Time to First Byte</TabsTrigger>
          <TabsTrigger value="download" data-testid="tab-download">Download Time</TabsTrigger>
          <TabsTrigger value="path" data-testid="tab-path">Path Insights</TabsTrigger>
          <TabsTrigger value="regression" data-testid="tab-regression">Regression Finder</TabsTrigger>
        </TabsList>

        <TabsContent value="ttfb" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Time to First Byte (TTFB)</CardTitle>
              <p className="text-sm text-muted-foreground">
                p50 and p95 latency across measurement vantage points
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={ttfbData || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="timestamp"
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                    label={{ value: "Latency (ms)", angle: -90, position: "insideLeft" }}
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
                  <Line
                    type="monotone"
                    dataKey="p50"
                    stroke="hsl(var(--performance))"
                    strokeWidth={2}
                    dot={false}
                    name="p50 TTFB"
                  />
                  <Line
                    type="monotone"
                    dataKey="p95"
                    stroke="hsl(var(--censorship))"
                    strokeWidth={2}
                    dot={false}
                    name="p95 TTFB"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Current p50</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-bold text-performance" data-testid="text-p50-ttfb">
                  {ttfbData?.[ttfbData.length - 1]?.p50.toFixed(0) || "0"}ms
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Median time to first byte
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Current p95</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-bold text-censorship" data-testid="text-p95-ttfb">
                  {ttfbData?.[ttfbData.length - 1]?.p95.toFixed(0) || "0"}ms
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  95th percentile latency
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">7-Day Change</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-bold text-green-500">
                  -8.2%
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Performance improvement
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="download" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Total Download Time</CardTitle>
              <p className="text-sm text-muted-foreground">
                Performance by file size
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={downloadData || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="timestamp"
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                    label={{ value: "Time (s)", angle: -90, position: "insideLeft" }}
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
                  <Line
                    type="monotone"
                    dataKey="p50"
                    stroke="hsl(var(--users))"
                    strokeWidth={2}
                    dot={false}
                    name="p50 Download"
                  />
                  <Line
                    type="monotone"
                    dataKey="p95"
                    stroke="hsl(var(--capacity))"
                    strokeWidth={2}
                    dot={false}
                    name="p95 Download"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="path" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Circuit Performance by Hop Count</CardTitle>
              <p className="text-sm text-muted-foreground">
                Latency and success rates across different path lengths
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={pathInsights || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="hopCount"
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                    label={{ value: "Hop Count", position: "insideBottom", offset: -5 }}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                    label={{ value: "Latency (ms)", angle: -90, position: "insideLeft" }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                    stroke="hsl(var(--muted-foreground))"
                    label={{ value: "Success Rate", angle: 90, position: "insideRight" }}
                    domain={[0.9, 1]}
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
                  <Bar
                    yAxisId="left"
                    dataKey="avgLatency"
                    fill="hsl(var(--performance))"
                    name="Avg Latency (ms)"
                    opacity={0.8}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="successRate"
                    stroke="hsl(var(--capacity))"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    name="Success Rate"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Optimal Path</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-bold text-capacity" data-testid="text-optimal-hops">
                  3 hops
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Best latency/reliability balance
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Avg Path Latency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-bold text-performance" data-testid="text-avg-path-latency">
                  1.7s
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Across all circuit lengths
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Long Path Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-3xl font-bold text-censorship" data-testid="text-long-path-impact">
                  +353%
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  7-hop vs 3-hop latency increase
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="regression">
          <Card>
            <CardHeader>
              <CardTitle>Regression Finder</CardTitle>
              <p className="text-sm text-muted-foreground">
                Tor releases correlated with performance changes
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {regressions?.map((reg, idx) => {
                  const isImprovement = reg.impactScore > 0;
                  const isRegression = reg.impactScore < -2;
                  const Icon = isImprovement ? TrendingDown : isRegression ? TrendingUp : Minus;
                  const colorClass = isImprovement 
                    ? "text-green-500" 
                    : isRegression 
                    ? "text-red-500" 
                    : "text-yellow-500";
                  const bgClass = isImprovement 
                    ? "bg-green-500/20" 
                    : isRegression 
                    ? "bg-red-500/20" 
                    : "bg-yellow-500/20";
                  
                  return (
                    <div key={idx} className="rounded-md border p-4" data-testid={`regression-${reg.version}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold font-mono">{reg.version}</div>
                            <Icon className={`h-4 w-4 ${colorClass}`} />
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Released {new Date(reg.releaseDate).toLocaleDateString()}
                          </div>
                        </div>
                        <span className={`rounded-full ${bgClass} px-3 py-1 text-sm font-medium font-mono ${colorClass} whitespace-nowrap`}>
                          {isImprovement ? '+' : ''}{Math.abs(reg.impactScore).toFixed(2)}% {isImprovement ? 'Better' : isRegression ? 'Worse' : 'Impact'}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed">
                        {reg.description}
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <AlertCircle className="h-3 w-3" />
                        <span className="font-mono">
                          Latency change: {reg.latencyChange > 0 ? '+' : ''}{(reg.latencyChange * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
