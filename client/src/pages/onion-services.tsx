import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function OnionServices() {
  const { data: descriptorData, isLoading } = useQuery<Array<{ timestamp: string; count: number; failures: number }>>({
    queryKey: ["/api/onion-descriptors"],
  });

  const { data: reachabilityData } = useQuery<Array<{ timestamp: string; reachabilityPercent: number; avgResponseTime: number }>>({
    queryKey: ["/api/onion-reachability"],
  });

  const currentDescriptors = descriptorData?.[descriptorData.length - 1]?.count || 0;
  const prevDescriptors = descriptorData?.[descriptorData.length - 8]?.count || 0;
  const trend = prevDescriptors > 0 ? ((currentDescriptors - prevDescriptors) / prevDescriptors) * 100 : 0;
  
  const currentReachability = reachabilityData?.[reachabilityData.length - 1]?.reachabilityPercent || 0;
  const currentResponseTime = reachabilityData?.[reachabilityData.length - 1]?.avgResponseTime || 0;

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
        <h2 className="text-3xl font-semibold">Onion Services</h2>
        <p className="text-sm text-muted-foreground">
          Descriptor counts and reachability metrics
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Descriptors
            </CardTitle>
            {trend > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold" data-testid="text-descriptor-count">
              {currentDescriptors.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {isFinite(trend) && (
                <>
                  <span className={trend > 0 ? "text-green-500" : trend < 0 ? "text-red-500" : "text-muted-foreground"}>
                    {trend > 0 ? "+" : ""}{trend.toFixed(2)}%
                  </span>{" "}
                  from last week
                </>
              )}
              {!isFinite(trend) && "Baseline week"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Fetch Failures
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold">
              {descriptorData?.[descriptorData.length - 1]?.failures || 0}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              In the last hour
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reachability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold text-green-500" data-testid="text-reachability">
              {(currentReachability * 100).toFixed(2)}%
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Descriptor success rate
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Descriptor Count Over Time</CardTitle>
            <p className="text-sm text-muted-foreground">
              Tracked onion service descriptors
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={descriptorData || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                  stroke="hsl(var(--muted-foreground))"
                />
                <YAxis
                  tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                  stroke="hsl(var(--muted-foreground))"
                  label={{ value: "Descriptors", angle: -90, position: "insideLeft" }}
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
                  dataKey="count"
                  stroke="hsl(var(--performance))"
                  strokeWidth={2}
                  dot={false}
                  name="Active Descriptors"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Descriptor Reachability</CardTitle>
            <p className="text-sm text-muted-foreground">
              Service availability percentage over time
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={reachabilityData || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                  stroke="hsl(var(--muted-foreground))"
                />
                <YAxis
                  tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                  stroke="hsl(var(--muted-foreground))"
                  label={{ value: "Reachability %", angle: -90, position: "insideLeft" }}
                  domain={[0.9, 1]}
                  tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.375rem",
                    fontFamily: "var(--font-mono)",
                  }}
                  formatter={(value: number) => [`${(value * 100).toFixed(2)}%`, "Reachability"]}
                />
                <Line
                  type="monotone"
                  dataKey="reachabilityPercent"
                  stroke="hsl(var(--capacity))"
                  strokeWidth={2}
                  dot={false}
                  name="Reachability"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Operator Tips</AlertTitle>
          <AlertDescription className="mt-2 space-y-2 text-sm">
            <p>
              <strong>Descriptor Rotation:</strong> Consider rotating your onion service keys every
              3-6 months to maintain security while preserving uptime.
            </p>
            <p>
              <strong>Reachability Monitoring:</strong> Set up automated health checks to detect
              descriptor fetch failures early. Common causes include HSDir exhaustion or network
              partitions.
            </p>
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Turning Points</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium">Descriptor Spike Detected</div>
                  <div className="text-xs text-muted-foreground">3 days ago</div>
                </div>
                <span className="rounded-full bg-users/20 px-2 py-0.5 text-xs font-medium text-users">
                  +18%
                </span>
              </div>
              <p className="text-muted-foreground">
                Likely due to increased onion service deployment following directory improvements.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
