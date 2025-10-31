import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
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

export default function Snowflake() {
  const { data: snowflakeData, isLoading } = useQuery<
    Array<{ timestamp: string; proxiesOnline: number; activeSessions: number }>
  >({
    queryKey: ["/api/snowflake-metrics"],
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Utilization Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-semibold text-performance">
              {utilizationRate.toFixed(1)}%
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

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-l-4 border-l-censorship">
          <CardHeader>
            <CardTitle className="text-base">Regional Need Map</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Iran</div>
                  <div className="text-xs text-muted-foreground">High demand, low supply</div>
                </div>
                <span className="rounded-full bg-censorship/20 px-2 py-0.5 text-xs font-medium text-censorship">
                  Need: +340
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">China</div>
                  <div className="text-xs text-muted-foreground">Growing demand</div>
                </div>
                <span className="rounded-full bg-users/20 px-2 py-0.5 text-xs font-medium text-users">
                  Need: +180
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Russia</div>
                  <div className="text-xs text-muted-foreground">Moderate demand</div>
                </div>
                <span className="rounded-full bg-performance/20 px-2 py-0.5 text-xs font-medium text-performance">
                  Need: +75
                </span>
              </div>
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
