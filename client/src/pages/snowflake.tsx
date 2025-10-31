import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ExternalLink, TrendingUp, TrendingDown } from "lucide-react";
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
  Cell,
  ComposedChart,
} from "recharts";

export default function Snowflake() {
  const { data: snowflakeData, isLoading } = useQuery<
    Array<{ timestamp: string; proxiesOnline: number; activeSessions: number }>
  >({
    queryKey: ["/api/snowflake-metrics"],
  });

  const { data: proxyGeoData } = useQuery<
    Array<{ country: string; proxyCount: number; demandCount: number; gap: number }>
  >({
    queryKey: ["/api/proxy-geographic"],
  });

  const { data: transportPerf } = useQuery<
    Array<{ transport: string; avgLatency: number; successRate: number; userCount: number }>
  >({
    queryKey: ["/api/transport-performance"],
  });

  const currentProxies = snowflakeData?.[snowflakeData.length - 1]?.proxiesOnline || 0;
  const currentSessions = snowflakeData?.[snowflakeData.length - 1]?.activeSessions || 0;
  const utilizationRate = currentProxies > 0 ? (currentSessions / currentProxies) * 100 : 0;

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
        <h2 className="text-3xl font-semibold">Snowflake & Pluggable Transports</h2>
        <p className="text-sm text-muted-foreground">
          Proxy availability and regional needs
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Proxies Online
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold text-capacity" data-testid="text-proxies-online">
              {currentProxies.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Available Snowflake proxies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold text-users" data-testid="text-active-sessions">
              {currentSessions.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Users connected via Snowflake
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Utilization Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold text-performance">
              {utilizationRate.toFixed(2)}%
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Proxy-to-session ratio
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Proxies vs. Sessions Over Time</CardTitle>
          <p className="text-sm text-muted-foreground">
            Supply and demand for Snowflake proxies
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={snowflakeData || []}>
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
              <Line
                type="monotone"
                dataKey="proxiesOnline"
                stroke="hsl(var(--capacity))"
                strokeWidth={2}
                dot={false}
                name="Proxies Online"
              />
              <Line
                type="monotone"
                dataKey="activeSessions"
                stroke="hsl(var(--users))"
                strokeWidth={2}
                dot={false}
                name="Active Sessions"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Proxy Geographic Distribution</CardTitle>
          <p className="text-sm text-muted-foreground">
            Supply vs. demand by country (gap shows deficit/surplus)
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={proxyGeoData || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis type="number" tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }} stroke="hsl(var(--muted-foreground))" />
              <YAxis
                type="category"
                dataKey="country"
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
                width={120}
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
              <Bar dataKey="proxyCount" fill="hsl(var(--capacity))" name="Supply (Proxies)" />
              <Bar dataKey="demandCount" fill="hsl(var(--users))" name="Demand (Sessions)" />
              <Line
                type="monotone"
                dataKey="gap"
                stroke="hsl(var(--censorship))"
                strokeWidth={2}
                name="Gap"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transport Protocol Performance</CardTitle>
          <p className="text-sm text-muted-foreground">
            Latency, success rates, and user counts by pluggable transport
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transportPerf?.map((t, idx) => {
              const latencyColor = t.avgLatency < 1600 ? "text-green-500" : t.avgLatency < 2200 ? "text-yellow-500" : "text-red-500";
              const successColor = t.successRate > 0.96 ? "text-green-500" : t.successRate > 0.94 ? "text-yellow-500" : "text-red-500";
              
              return (
                <div key={idx} className="flex items-center justify-between gap-4 rounded-md border p-4">
                  <div className="flex-1">
                    <div className="font-semibold font-mono text-base">{t.transport}</div>
                    <div className="flex gap-4 mt-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Latency: </span>
                        <span className={`font-mono font-medium ${latencyColor}`}>{t.avgLatency.toFixed(0)}ms</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Success: </span>
                        <span className={`font-mono font-medium ${successColor}`}>{(t.successRate * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-2xl font-bold text-users" data-testid={`text-${t.transport}-users`}>
                      {t.userCount.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">users</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-l-4 border-l-censorship">
          <CardHeader>
            <CardTitle className="text-base">High-Need Regions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {proxyGeoData
                ?.filter((c) => c.gap < 0)
                .slice(0, 3)
                .map((country, idx) => {
                  const severity = Math.abs(country.gap) > 200 ? "censorship" : Math.abs(country.gap) > 100 ? "users" : "performance";
                  return (
                    <div key={idx} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{country.country}</div>
                        <div className="text-xs text-muted-foreground">
                          {country.demandCount} demand, {country.proxyCount} supply
                        </div>
                      </div>
                      <span className={`rounded-full bg-${severity}/20 px-2 py-0.5 text-xs font-medium font-mono text-${severity}`}>
                        {country.gap}
                      </span>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-capacity">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-base">Start a Snowflake Proxy</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Help users in censored regions by running a Snowflake proxy. It's lightweight, runs in
              your browser, and makes a real difference.
            </p>
            <div className="flex flex-col gap-2">
              <Button className="w-full justify-between" data-testid="button-browser-extension">
                Browser Extension
                <ExternalLink className="h-4 w-4" />
              </Button>
              <Button variant="outline" className="w-full justify-between" data-testid="button-standalone-proxy">
                Standalone Proxy
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Each proxy can help ~4 users. Current gap: <span className="font-mono font-medium">595 proxies</span> needed
              to meet demand.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
