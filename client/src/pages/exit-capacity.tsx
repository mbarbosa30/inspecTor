import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, AlertTriangle, Server, Activity, TrendingUp, TrendingDown } from "lucide-react";
import { Treemap, ResponsiveContainer, Tooltip, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import type { ExitCapacity } from "@shared/schema";

const COLORS = {
  underserved: "#ef4444",
  high: "#f97316",
  moderate: "#eab308",
  healthy: "#22c55e",
};

function getUtilizationColor(utilization: number, isUnderserved: number): string {
  if (isUnderserved) return COLORS.underserved;
  if (utilization > 85) return COLORS.high;
  if (utilization > 70) return COLORS.moderate;
  return COLORS.healthy;
}

function CustomTreemapNode(props: any) {
  const { x, y, width, height, name, size, utilization, isUnderserved } = props;
  if (width < 50 || height < 30) return null;
  const color = getUtilizationColor(utilization, isUnderserved);
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={color}
        stroke="hsl(var(--border))"
        strokeWidth={2}
        rx={4}
        style={{ opacity: 0.9 }}
      />
      <text
        x={x + width / 2}
        y={y + height / 2 - 10}
        textAnchor="middle"
        fill="white"
        className="text-sm font-medium"
      >
        {name}
      </text>
      <text
        x={x + width / 2}
        y={y + height / 2 + 10}
        textAnchor="middle"
        fill="white"
        className="text-xs font-mono"
      >
        {size?.toFixed?.(1) ?? "0"} Gbps
      </text>
      {isUnderserved === 1 && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 28}
          textAnchor="middle"
          fill="white"
          className="text-xs font-bold"
        >
          UNDERSERVED
        </text>
      )}
    </g>
  );
}

function TreemapContent({ data }: { data: ExitCapacity[] }) {
  const treemapData = data.map(item => ({
    name: item.serviceName,
    size: item.bandwidthCapacity,
    utilization: item.utilizationPercent,
    relayCount: item.relayCount,
    isUnderserved: item.isUnderserved,
    port: item.port,
  }));

  return (
    <ResponsiveContainer width="100%" height={400}>
      <Treemap
        data={treemapData}
        dataKey="size"
        stroke="hsl(var(--border))"
        content={<CustomTreemapNode />}
      />
    </ResponsiveContainer>
  );
}

function UtilizationChart({ data }: { data: ExitCapacity[] }) {
  const chartData = data.map(item => ({
    name: item.serviceName,
    utilization: item.utilizationPercent,
    relays: item.relayCount,
    isUnderserved: item.isUnderserved,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
        <YAxis type="category" dataKey="name" width={80} />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <div className="bg-popover border rounded-md p-3 shadow-md">
                <div className="font-semibold">{d.name}</div>
                <div className="text-sm text-muted-foreground">
                  Utilization: <span className="font-mono">{d.utilization?.toFixed?.(1) ?? "0"}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Relays: <span className="font-mono">{d.relays?.toLocaleString?.() ?? "0"}</span>
                </div>
              </div>
            );
          }}
        />
        <Bar dataKey="utilization" radius={[0, 4, 4, 0]}>
          {chartData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`}
              fill={getUtilizationColor(entry.utilization, entry.isUnderserved)}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function PortTable({ data }: { data: ExitCapacity[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-medium">Port</th>
            <th className="text-left py-3 px-4 font-medium">Service</th>
            <th className="text-right py-3 px-4 font-medium">Capacity</th>
            <th className="text-right py-3 px-4 font-medium">Relays</th>
            <th className="text-right py-3 px-4 font-medium">Utilization</th>
            <th className="text-center py-3 px-4 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b hover-elevate" data-testid={`row-exit-capacity-${item.port}`}>
              <td className="py-3 px-4 font-mono">{item.port}</td>
              <td className="py-3 px-4">{item.serviceName}</td>
              <td className="py-3 px-4 text-right font-mono">{item.bandwidthCapacity?.toFixed?.(1) ?? "0"} Gbps</td>
              <td className="py-3 px-4 text-right font-mono">{item.relayCount?.toLocaleString?.() ?? "0"}</td>
              <td className="py-3 px-4 text-right font-mono">{item.utilizationPercent?.toFixed?.(1) ?? "0"}%</td>
              <td className="py-3 px-4 text-center">
                {item.isUnderserved ? (
                  <Badge variant="destructive" className="gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Underserved
                  </Badge>
                ) : item.utilizationPercent > 85 ? (
                  <Badge className="gap-1 bg-orange-500">
                    <TrendingUp className="w-3 h-3" />
                    High
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="gap-1">
                    <TrendingDown className="w-3 h-3" />
                    Healthy
                  </Badge>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ExitCapacityPage() {
  const { data: exitCapacity = [], isLoading } = useQuery<ExitCapacity[]>({
    queryKey: ["/api/exit-capacity"],
  });

  const totalCapacity = exitCapacity.reduce((sum, item) => sum + item.bandwidthCapacity, 0);
  const totalRelays = exitCapacity.reduce((sum, item) => sum + item.relayCount, 0);
  const underservedPorts = exitCapacity.filter(item => item.isUnderserved);
  const avgUtilization = exitCapacity.length > 0 
    ? exitCapacity.reduce((sum, item) => sum + item.utilizationPercent, 0) / exitCapacity.length 
    : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading exit capacity data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-teal-500/10">
          <LogOut className="w-6 h-6 text-teal-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Exit Capacity Analysis</h1>
          <p className="text-muted-foreground">Port-level capacity distribution and utilization metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-capacity">
          <CardHeader className="pb-2">
            <CardDescription>Total Capacity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{totalCapacity?.toFixed?.(1) ?? "0"}</div>
            <div className="text-sm text-muted-foreground">Gbps exit bandwidth</div>
          </CardContent>
        </Card>

        <Card data-testid="card-exit-relays">
          <CardHeader className="pb-2">
            <CardDescription>Exit Relays</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{totalRelays?.toLocaleString?.() ?? "0"}</div>
            <div className="text-sm text-muted-foreground">serving exit traffic</div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-utilization">
          <CardHeader className="pb-2">
            <CardDescription>Avg Utilization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{avgUtilization?.toFixed?.(1) ?? "0"}%</div>
            <div className="text-sm text-muted-foreground">across all ports</div>
          </CardContent>
        </Card>

        <Card data-testid="card-underserved-ports">
          <CardHeader className="pb-2">
            <CardDescription>Underserved Ports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold font-mono text-red-500">{underservedPorts.length}</div>
              {underservedPorts.length > 0 && (
                <AlertTriangle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="text-sm text-muted-foreground">need more capacity</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="treemap" className="w-full">
        <TabsList data-testid="tabs-view-mode">
          <TabsTrigger value="treemap" data-testid="tab-treemap">
            <Activity className="w-4 h-4 mr-2" />
            Treemap
          </TabsTrigger>
          <TabsTrigger value="utilization" data-testid="tab-utilization">
            <TrendingUp className="w-4 h-4 mr-2" />
            Utilization
          </TabsTrigger>
          <TabsTrigger value="table" data-testid="tab-table">
            <Server className="w-4 h-4 mr-2" />
            Details
          </TabsTrigger>
        </TabsList>

        <TabsContent value="treemap">
          <Card>
            <CardHeader>
              <CardTitle>Capacity Distribution by Port</CardTitle>
              <CardDescription>
                Size represents bandwidth capacity. Color indicates utilization level.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TreemapContent data={exitCapacity} />
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.healthy }} />
                  <span className="text-sm text-muted-foreground">Healthy</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.moderate }} />
                  <span className="text-sm text-muted-foreground">Moderate</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.high }} />
                  <span className="text-sm text-muted-foreground">High</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.underserved }} />
                  <span className="text-sm text-muted-foreground">Underserved</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="utilization">
          <Card>
            <CardHeader>
              <CardTitle>Port Utilization Comparison</CardTitle>
              <CardDescription>
                Horizontal bar chart showing utilization percentage for each service
              </CardDescription>
            </CardHeader>
            <CardContent>
              <UtilizationChart data={exitCapacity} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="table">
          <Card>
            <CardHeader>
              <CardTitle>Port Details</CardTitle>
              <CardDescription>
                Complete list of exit ports with capacity and utilization metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PortTable data={exitCapacity} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {underservedPorts.length > 0 && (
        <Card className="border-red-500/50" data-testid="card-underserved-alert">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="w-5 h-5" />
              Underserved Ports Alert
            </CardTitle>
            <CardDescription>
              The following ports need additional exit capacity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {underservedPorts.map((port) => (
                <div key={port.id} className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{port.serviceName}</div>
                      <div className="text-sm text-muted-foreground">Port {port.port}</div>
                    </div>
                    <Badge variant="destructive">
                      {port.utilizationPercent?.toFixed?.(0) ?? "0"}% utilized
                    </Badge>
                  </div>
                  <div className="mt-2 text-sm">
                    <span className="font-mono">{port.relayCount}</span> relays, {" "}
                    <span className="font-mono">{port.bandwidthCapacity?.toFixed?.(1) ?? "0"}</span> Gbps
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
