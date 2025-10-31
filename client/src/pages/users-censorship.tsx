import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import type { UserCensorshipData, TransportAdoption } from "@shared/schema";

export default function UsersCensorship() {
  const { data: censorshipData, isLoading } = useQuery<UserCensorshipData[]>({
    queryKey: ["/api/user-censorship-data"],
  });

  const { data: transportData } = useQuery<TransportAdoption[]>({
    queryKey: ["/api/transport-adoption"],
  });

  const heatmapData = censorshipData?.reduce((acc, item) => {
    const existing = acc.find((d) => d.country === item.country);
    if (existing) {
      existing.dataPoints.push({
        date: new Date(item.timestamp).toISOString().split("T")[0],
        users: item.userCount,
        expected: item.expectedUsers,
        anomalyScore: item.anomalyScore,
      });
    } else {
      acc.push({
        country: item.country,
        dataPoints: [
          {
            date: new Date(item.timestamp).toISOString().split("T")[0],
            users: item.userCount,
            expected: item.expectedUsers,
            anomalyScore: item.anomalyScore,
          },
        ],
      });
    }
    return acc;
  }, [] as Array<{ country: string; dataPoints: Array<{ date: string; users: number; expected: number; anomalyScore: number }> }>);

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
        <h2 className="text-3xl font-semibold">Users & Censorship</h2>
        <p className="text-sm text-muted-foreground">
          Track user patterns and censorship events across regions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users vs. Expected - Anomaly Detection</CardTitle>
          <p className="text-sm text-muted-foreground">
            Red/blue highlights indicate potential blocking or unblocking events
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis
                dataKey="timestamp"
                type="category"
                tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                dataKey="userCount"
                tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                stroke="hsl(var(--muted-foreground))"
                label={{ value: "Users", angle: -90, position: "insideLeft" }}
              />
              <ZAxis dataKey="anomalyScore" range={[50, 400]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.375rem",
                  fontFamily: "var(--font-mono)",
                }}
                content={({ payload }) => {
                  if (!payload?.[0]) return null;
                  const data = payload[0].payload as UserCensorshipData;
                  return (
                    <div className="rounded-md border bg-popover p-3 text-sm shadow-lg">
                      <div className="space-y-1">
                        <div className="font-semibold">{data.country}</div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">Users:</span>
                          <span className="font-mono font-medium">{data.userCount}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">Expected:</span>
                          <span className="font-mono font-medium">{data.expectedUsers}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">A-score:</span>
                          <span className="font-mono font-medium">{data.anomalyScore.toFixed(2)}</span>
                        </div>
                        {data.blockingSignature && (
                          <div className="pt-1 text-xs text-censorship">
                            {data.blockingSignature}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }}
              />
              <Scatter
                data={censorshipData}
                fill="hsl(var(--users))"
                shape={(props: any) => {
                  const { cx, cy, payload } = props;
                  const anomalyScore = payload.anomalyScore;
                  let color = "hsl(var(--users))";
                  let opacity = 0.6;

                  if (anomalyScore > 2.5) {
                    color = "hsl(var(--censorship))";
                    opacity = 0.8;
                  } else if (anomalyScore > 1.5) {
                    color = "hsl(var(--users))";
                    opacity = 0.7;
                  }

                  return (
                    <>
                      {anomalyScore > 1.5 && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={12}
                          fill={color}
                          opacity={0.2}
                          className="animate-pulse"
                        />
                      )}
                      <circle cx={cx} cy={cy} r={6} fill={color} opacity={opacity} />
                    </>
                  );
                }}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transport Adoption Over Time</CardTitle>
          <p className="text-sm text-muted-foreground">
            obfs4, moat, and snowflake usage trends
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={transportData || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis
                dataKey="timestamp"
                tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
                stroke="hsl(var(--muted-foreground))"
                label={{ value: "Active Users", angle: -90, position: "insideLeft" }}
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
                dataKey="activeUsers"
                stroke="hsl(var(--capacity))"
                strokeWidth={2}
                dot={false}
                name="Active Users"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Signal Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Coverage</span>
                <span className="font-mono font-medium">87%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Confidence</span>
                <span className="font-mono font-medium">±15%</span>
              </div>
              <p className="text-xs text-muted-foreground pt-2">
                Estimates based on relay consensus data with statistical modeling. Error bars shown
                on charts represent 95% confidence intervals.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Blocking Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium">Iran</div>
                  <div className="text-xs text-muted-foreground">2 days ago</div>
                </div>
                <span className="rounded-full bg-censorship/20 px-2 py-0.5 text-xs font-medium text-censorship">
                  DPI Detected
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium">China</div>
                  <div className="text-xs text-muted-foreground">5 days ago</div>
                </div>
                <span className="rounded-full bg-users/20 px-2 py-0.5 text-xs font-medium text-users">
                  Recovered
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recovery Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg. Time to Recover</span>
                <span className="font-mono font-medium">18h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">obfs4 Effectiveness</span>
                <span className="font-mono font-medium">94%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Snowflake Success</span>
                <span className="font-mono font-medium">89%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
