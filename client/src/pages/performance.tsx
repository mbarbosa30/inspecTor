import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Performance() {
  const { data: ttfbData, isLoading } = useQuery<Array<{ timestamp: string; p50: number; p95: number }>>({
    queryKey: ["/api/performance/ttfb"],
  });

  const { data: downloadData } = useQuery<Array<{ timestamp: string; p50: number; p95: number; fileSize: string }>>({
    queryKey: ["/api/performance/download"],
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

        <TabsContent value="regression">
          <Card>
            <CardHeader>
              <CardTitle>Regression Finder</CardTitle>
              <p className="text-sm text-muted-foreground">
                Releases correlated with latency changes
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-md border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold">0.4.8.10 Release</div>
                      <div className="text-sm text-muted-foreground">Released 14 days ago</div>
                    </div>
                    <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-xs font-medium text-green-500">
                      +8% Improvement
                    </span>
                  </div>
                  <p className="mt-2 text-sm">
                    Significant latency reduction observed 2 days after rollout began. p95 TTFB decreased from 2.8s to 2.6s.
                  </p>
                </div>
                <div className="rounded-md border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold">0.4.8.9 Release</div>
                      <div className="text-sm text-muted-foreground">Released 45 days ago</div>
                    </div>
                    <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs font-medium text-yellow-500">
                      Minor Impact
                    </span>
                  </div>
                  <p className="mt-2 text-sm">
                    No significant performance change detected during rollout period.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
