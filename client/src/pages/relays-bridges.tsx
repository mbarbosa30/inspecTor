import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { RelayData } from "@shared/schema";

export default function RelaysBridges() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRelay, setSelectedRelay] = useState<RelayData | null>(null);

  const { data: relays, isLoading } = useQuery<RelayData[]>({
    queryKey: ["/api/relays"],
  });

  const { data: bandwidthDistribution } = useQuery<Array<{ range: string; count: number }>>({
    queryKey: ["/api/bandwidth-distribution"],
  });

  const filteredRelays = relays?.filter(
    (relay) =>
      relay.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      relay.fingerprint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      relay.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (relays && relays.length > 0 && !selectedRelay) {
      setSelectedRelay(relays[0]);
    }
  }, [relays, selectedRelay]);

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
        <h2 className="text-3xl font-semibold">Relays & Bridges</h2>
        <p className="text-sm text-muted-foreground">
          Operator insights and relay health metrics
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[350px,1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Relay Search</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by nickname, fingerprint..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-relay-search"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="max-h-[600px] overflow-auto">
            <CardHeader className="sticky top-0 bg-card z-10">
              <CardTitle className="text-base">Relays ({filteredRelays?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredRelays?.slice(0, 50).map((relay) => (
                  <div
                    key={relay.fingerprint}
                    className={`p-3 cursor-pointer hover-elevate ${
                      selectedRelay?.fingerprint === relay.fingerprint ? "bg-accent" : ""
                    }`}
                    onClick={() => setSelectedRelay(relay)}
                    data-testid={`relay-item-${relay.fingerprint}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{relay.nickname}</div>
                        <div className="text-xs text-muted-foreground font-mono truncate">
                          {relay.fingerprint.slice(0, 16)}...
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {relay.role}
                      </Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{relay.country}</span>
                      <span>•</span>
                      <span className="font-mono">{relay.observedBandwidth.toFixed(2)} MB/s</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {selectedRelay ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{selectedRelay.nickname}</CardTitle>
                      <p className="text-sm text-muted-foreground font-mono mt-1">
                        {selectedRelay.fingerprint}
                      </p>
                    </div>
                    <Badge className="text-sm">{selectedRelay.role}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Country</span>
                        <span className="font-medium">{selectedRelay.country}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ASN</span>
                        <span className="font-mono">{selectedRelay.asn}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Version</span>
                        <span className="font-mono">{selectedRelay.version}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Family</span>
                        <span className="font-mono text-xs">
                          {selectedRelay.family || "None"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uptime</span>
                        <span className="font-mono">{selectedRelay.uptime.toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Observed BW</span>
                        <span className="font-mono">
                          {selectedRelay.observedBandwidth.toFixed(2)} MB/s
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Advertised BW</span>
                        <span className="font-mono">
                          {selectedRelay.advertisedBandwidth.toFixed(2)} MB/s
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Last Seen</span>
                        <span className="text-xs">
                          {new Date(selectedRelay.lastSeen).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  {selectedRelay.contact && (
                    <div className="mt-4 pt-4 border-t text-sm">
                      <span className="text-muted-foreground">Contact: </span>
                      <span className="font-mono text-xs">{selectedRelay.contact}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Bandwidth Utilization</span>
                        <span className="font-mono font-medium">
                          {((selectedRelay.observedBandwidth / selectedRelay.advertisedBandwidth) * 100).toFixed(2)}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-capacity transition-all"
                          style={{
                            width: `${Math.min(
                              (selectedRelay.observedBandwidth / selectedRelay.advertisedBandwidth) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Uptime</span>
                        <span className="font-mono font-medium">{selectedRelay.uptime.toFixed(2)}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-performance transition-all"
                          style={{ width: `${selectedRelay.uptime}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="flex h-96 items-center justify-center">
              <div className="text-center text-muted-foreground">
                <p>Select a relay to view details</p>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Exit Capacity Health - Bandwidth Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={bandwidthDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis
                    dataKey="range"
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
                  <Bar dataKey="count" fill="hsl(var(--capacity))" name="Relay Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
