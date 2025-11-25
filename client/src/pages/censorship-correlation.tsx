import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, AlertTriangle, Globe, Clock, TrendingUp, Activity } from "lucide-react";
import { 
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, ReferenceLine, Area 
} from "recharts";
import type { CensorshipEvent } from "@shared/schema";
import { format, formatDistanceToNow } from "date-fns";

const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
};

function getSeverityColor(severity: string): string {
  return SEVERITY_COLORS[severity as keyof typeof SEVERITY_COLORS] || SEVERITY_COLORS.low;
}

function DualAxisTimeline({ events }: { events: CensorshipEvent[] }) {
  const chartData = events.map(event => ({
    date: format(new Date(event.timestamp), "MMM dd"),
    bridgeSpike: event.bridgeUsageSpike,
    snowflakeSpike: event.snowflakeUsageSpike,
    country: event.country,
    severity: event.severity,
    ongoing: event.isOngoing,
  })).reverse();

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ComposedChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" />
        <YAxis 
          yAxisId="left" 
          label={{ value: "Bridge Usage Spike %", angle: -90, position: "insideLeft" }}
        />
        <YAxis 
          yAxisId="right" 
          orientation="right"
          label={{ value: "Snowflake Usage Spike %", angle: 90, position: "insideRight" }}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-popover border rounded-md p-3 shadow-md">
                <div className="font-semibold flex items-center gap-2">
                  {d.country}
                  {d.ongoing === 1 && (
                    <Badge variant="destructive" className="text-xs">ONGOING</Badge>
                  )}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  Bridge spike: <span className="font-mono text-amber-500">+{d.bridgeSpike?.toFixed?.(0) ?? "0"}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Snowflake spike: <span className="font-mono text-blue-500">+{d.snowflakeSpike?.toFixed?.(0) ?? "0"}%</span>
                </div>
              </div>
            );
          }}
        />
        <Legend />
        <Bar 
          yAxisId="left" 
          dataKey="bridgeSpike" 
          fill="#f59e0b" 
          name="Bridge Usage Spike %" 
          radius={[4, 4, 0, 0]}
          opacity={0.8}
        />
        <Line 
          yAxisId="right" 
          type="monotone" 
          dataKey="snowflakeSpike" 
          stroke="#3b82f6" 
          name="Snowflake Usage Spike %"
          strokeWidth={2}
          dot={{ fill: "#3b82f6", strokeWidth: 2 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function CorrelationHeatmap({ events }: { events: CensorshipEvent[] }) {
  const countries = Array.from(new Set(events.map(e => e.country)));
  const eventTypes = Array.from(new Set(events.map(e => e.eventType)));

  const getIntensity = (country: string, eventType: string) => {
    const matching = events.filter(e => e.country === country && e.eventType === eventType);
    if (matching.length === 0) return 0;
    const avgSeverity = matching.reduce((sum, e) => {
      const scores = { critical: 4, high: 3, medium: 2, low: 1 };
      return sum + (scores[e.severity as keyof typeof scores] || 1);
    }, 0) / matching.length;
    return avgSeverity / 4;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-medium">Country</th>
            {eventTypes.map(type => (
              <th key={type} className="text-center py-3 px-4 font-medium capitalize">{type}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {countries.map(country => (
            <tr key={country} className="border-b">
              <td className="py-3 px-4 font-medium">{country}</td>
              {eventTypes.map(type => {
                const intensity = getIntensity(country, type);
                return (
                  <td key={type} className="py-3 px-4 text-center">
                    <div 
                      className="w-8 h-8 rounded mx-auto"
                      style={{ 
                        backgroundColor: intensity > 0 
                          ? `rgba(239, 68, 68, ${intensity})` 
                          : "var(--muted)"
                      }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EventTimeline({ events }: { events: CensorshipEvent[] }) {
  return (
    <div className="space-y-4">
      {events.map((event) => (
        <div 
          key={event.id} 
          className="flex gap-4 p-4 rounded-lg border hover-elevate"
          data-testid={`row-censorship-event-${event.id}`}
        >
          <div 
            className="w-1 rounded-full self-stretch"
            style={{ backgroundColor: getSeverityColor(event.severity) }}
          />
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                <span className="font-semibold">{event.country}</span>
                <Badge variant="outline" className="capitalize">
                  {event.eventType}
                </Badge>
                <Badge 
                  className="capitalize"
                  style={{ backgroundColor: getSeverityColor(event.severity) }}
                >
                  {event.severity}
                </Badge>
                {event.isOngoing === 1 && (
                  <Badge variant="destructive" className="animate-pulse gap-1">
                    <Activity className="w-3 h-3" />
                    ONGOING
                  </Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                <Clock className="w-3 h-3 inline mr-1" />
                {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{event.description}</p>
            <div className="flex gap-4 text-sm">
              <div>
                Bridge spike: <span className="font-mono text-amber-500">+{event.bridgeUsageSpike?.toFixed?.(0) ?? "0"}%</span>
              </div>
              <div>
                Snowflake spike: <span className="font-mono text-blue-500">+{event.snowflakeUsageSpike?.toFixed?.(0) ?? "0"}%</span>
              </div>
              <div>
                Duration: <span className="font-mono">{event.duration}h</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CensorshipCorrelationPage() {
  const { data: events = [], isLoading } = useQuery<CensorshipEvent[]>({
    queryKey: ["/api/censorship-events"],
  });

  const ongoingEvents = events.filter(e => e.isOngoing === 1);
  const criticalEvents = events.filter(e => e.severity === "critical");
  const avgBridgeSpike = events.length > 0
    ? events.reduce((sum, e) => sum + (e.bridgeUsageSpike ?? 0), 0) / events.length
    : 0;
  const avgSnowflakeSpike = events.length > 0
    ? events.reduce((sum, e) => sum + (e.snowflakeUsageSpike ?? 0), 0) / events.length
    : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading censorship data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-red-500/10">
          <Shield className="w-6 h-6 text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Censorship Correlation Engine</h1>
          <p className="text-muted-foreground">Detect and analyze censorship events with usage correlations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-ongoing-events">
          <CardHeader className="pb-2">
            <CardDescription>Ongoing Events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold font-mono text-red-500">{ongoingEvents.length}</div>
              {ongoingEvents.length > 0 && (
                <Activity className="w-5 h-5 text-red-500 animate-pulse" />
              )}
            </div>
            <div className="text-sm text-muted-foreground">active censorship</div>
          </CardContent>
        </Card>

        <Card data-testid="card-critical-events">
          <CardHeader className="pb-2">
            <CardDescription>Critical Events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{criticalEvents.length}</div>
            <div className="text-sm text-muted-foreground">severe incidents</div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-bridge-spike">
          <CardHeader className="pb-2">
            <CardDescription>Avg Bridge Spike</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-amber-500">+{avgBridgeSpike?.toFixed?.(1) ?? "0"}%</div>
            <div className="text-sm text-muted-foreground">during events</div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-snowflake-spike">
          <CardHeader className="pb-2">
            <CardDescription>Avg Snowflake Spike</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-blue-500">+{avgSnowflakeSpike?.toFixed?.(1) ?? "0"}%</div>
            <div className="text-sm text-muted-foreground">during events</div>
          </CardContent>
        </Card>
      </div>

      {ongoingEvents.length > 0 && (
        <Card className="border-red-500/50 bg-red-500/5" data-testid="card-active-alert">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              Active Censorship Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ongoingEvents.map(event => (
                <div key={event.id} className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4" />
                    <span className="font-semibold">{event.country}</span>
                    <Badge variant="outline" className="capitalize">{event.eventType}</Badge>
                  </div>
                  <div className="flex gap-4 text-sm font-mono">
                    <span className="text-amber-500">Bridge +{event.bridgeUsageSpike}%</span>
                    <span className="text-blue-500">Snowflake +{event.snowflakeUsageSpike}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="timeline" className="w-full">
        <TabsList data-testid="tabs-view-mode">
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            <TrendingUp className="w-4 h-4 mr-2" />
            Dual-Axis Chart
          </TabsTrigger>
          <TabsTrigger value="events" data-testid="tab-events">
            <Clock className="w-4 h-4 mr-2" />
            Event Timeline
          </TabsTrigger>
          <TabsTrigger value="heatmap" data-testid="tab-heatmap">
            <Globe className="w-4 h-4 mr-2" />
            Correlation Matrix
          </TabsTrigger>
        </TabsList>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Bridge & Snowflake Usage Correlation</CardTitle>
              <CardDescription>
                Dual-axis visualization showing bridge and snowflake usage spikes during censorship events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DualAxisTimeline events={events} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle>Censorship Event Timeline</CardTitle>
              <CardDescription>
                Chronological list of detected censorship events with details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EventTimeline events={events} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="heatmap">
          <Card>
            <CardHeader>
              <CardTitle>Country-Event Type Correlation</CardTitle>
              <CardDescription>
                Intensity matrix showing censorship patterns by country and event type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CorrelationHeatmap events={events} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
