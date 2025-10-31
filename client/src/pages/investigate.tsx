import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilterChipsContainer, type FilterChipData } from "@/components/filter-chip";
import { Download, Plus } from "lucide-react";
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

export default function Investigate() {
  const [filters, setFilters] = useState<FilterChipData[]>([]);
  const [filterType, setFilterType] = useState<FilterChipData["type"]>("country");
  const [filterValue, setFilterValue] = useState("");

  const addFilter = () => {
    if (filterValue.trim()) {
      setFilters([
        ...filters,
        {
          id: `${filterType}-${filterValue}-${Date.now()}`,
          type: filterType,
          value: filterValue.trim(),
        },
      ]);
      setFilterValue("");
    }
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter((f) => f.id !== id));
  };

  const clearAllFilters = () => {
    setFilters([]);
  };

  const mockData = [
    { timestamp: "2024-10-01", value: 5200, expected: 5100 },
    { timestamp: "2024-10-08", value: 5350, expected: 5150 },
    { timestamp: "2024-10-15", value: 5100, expected: 5200 },
    { timestamp: "2024-10-22", value: 5500, expected: 5250 },
    { timestamp: "2024-10-29", value: 5600, expected: 5300 },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-3xl font-semibold">Investigate</h2>
        <p className="text-sm text-muted-foreground">
          Data lab with faceted exploration
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Filters</CardTitle>
          <p className="text-sm text-muted-foreground">
            Build complex queries by combining filters
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[150px,1fr,auto]">
            <div className="space-y-2">
              <Label htmlFor="filter-type">Filter Type</Label>
              <Select value={filterType} onValueChange={(v) => setFilterType(v as FilterChipData["type"])}>
                <SelectTrigger id="filter-type" data-testid="select-filter-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="country">Country</SelectItem>
                  <SelectItem value="transport">Transport</SelectItem>
                  <SelectItem value="role">Role</SelectItem>
                  <SelectItem value="asn">ASN</SelectItem>
                  <SelectItem value="version">Version</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="filter-value">Value</Label>
              <Input
                id="filter-value"
                placeholder="e.g., IR, obfs4, Exit, AS12345, 0.4.8.10"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addFilter()}
                data-testid="input-filter-value"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addFilter} data-testid="button-add-filter">
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </div>
          </div>

          <FilterChipsContainer
            chips={filters}
            onRemoveChip={removeFilter}
            onClearAll={clearAllFilters}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Query Results</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {filters.length > 0
                  ? `Filtered by ${filters.length} condition${filters.length > 1 ? "s" : ""}`
                  : "No filters applied - showing all data"}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-export-csv">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" data-testid="button-show-query">
                Show Query
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={mockData}>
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
                dataKey="value"
                stroke="hsl(var(--users))"
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Observed"
              />
              <Line
                type="monotone"
                dataKey="expected"
                stroke="hsl(var(--capacity))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Expected"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Query Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md bg-muted p-4 font-mono text-sm">
            <pre className="text-xs overflow-x-auto">
              {`{
  "dimensions": ${JSON.stringify(
    filters.reduce((acc, f) => {
      acc[f.type] = [...(acc[f.type] || []), f.value];
      return acc;
    }, {} as Record<string, string[]>),
    null,
    2
  )},
  "timeRange": "last_30_days",
  "metrics": ["user_count", "expected_count"]
}`}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
