import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MetricCard } from "@/components/metric-card";
import { ModeSwitcher, type Mode } from "@/components/mode-switcher";
import { ExplainerCard } from "@/components/explainer-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { RelayChurnPrediction, CapacityForecast } from "@shared/schema";
import { TrendingUp, TrendingDown, AlertTriangle, Clock } from "lucide-react";

export default function PredictiveAnalytics() {
  const [mode, setMode] = useState<Mode>("pulse");

  const { data: latestChurn, isLoading: churnLoading } = useQuery<RelayChurnPrediction>({
    queryKey: ["/api/predictions/churn/latest"],
  });

  const { data: churnPredictions } = useQuery<RelayChurnPrediction[]>({
    queryKey: ["/api/predictions/churn"],
  });

  const { data: capacityForecasts, isLoading: capacityLoading } = useQuery<CapacityForecast[]>({
    queryKey: ["/api/predictions/capacity"],
  });

  if (churnLoading || capacityLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  const churnChartData = churnPredictions?.map((p) => ({
    horizon: `${p.forecastHorizon}h`,
    churnRate: Number((p.predictedChurnRate * 100).toFixed(2)),
    expectedDepartures: p.expectedDepartures,
    highRisk: p.highRiskRelays,
  })) || [];

  const capacityChartData = capacityForecasts?.map((f) => {
    const forecastDate = new Date(f.forecastTime);
    return {
      date: forecastDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      capacity: f.predictedCapacity,
      demand: f.predictedDemand,
      gap: f.capacityGap,
      uncertainty: f.uncertaintyBand,
    };
  }) || [];

  const getAlertColor = (level: string) => {
    switch (level) {
      case "critical":
        return "text-red-600 dark:text-red-400";
      case "warning":
        return "text-amber-600 dark:text-amber-400";
      default:
        return "text-teal-600 dark:text-teal-400";
    }
  };

  const getTrendIcon = (direction: string) => {
    if (direction === "increasing") return <TrendingUp className="h-4 w-4 text-teal-600" />;
    if (direction === "decreasing") return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Clock className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold">Predictive Analytics</h2>
          <p className="text-sm text-muted-foreground">
            ML-powered forecasting and network intelligence
          </p>
        </div>
        <ModeSwitcher mode={mode} onModeChange={setMode} />
      </div>

      {mode === "pulse" && (
        <div className="space-y-6">
          {/* Churn Prediction Summary */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Predicted Churn Rate"
              value={`${((latestChurn?.predictedChurnRate || 0) * 100).toFixed(2)}%`}
              trend={0}
              conceptColor="users"
              data-testid="metric-churn-rate"
            />
            <MetricCard
              title="High Risk Relays"
              value={latestChurn?.highRiskRelays || 0}
              trend={0}
              conceptColor="censorship"
              data-testid="metric-high-risk-relays"
            />
            <MetricCard
              title="Expected Departures (7d)"
              value={latestChurn?.expectedDepartures || 0}
              trend={0}
              conceptColor="performance"
              data-testid="metric-expected-departures"
            />
            <MetricCard
              title="Model Accuracy"
              value={`${((latestChurn?.modelAccuracy || 0) * 100).toFixed(0)}%`}
              trend={0}
              conceptColor="capacity"
              data-testid="metric-model-accuracy"
            />
          </div>

          {/* Churn Rate Forecast by Horizon */}
          <Card data-testid="card-churn-forecast">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">Churn Rate Forecast by Time Horizon</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={churnChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="horizon" className="text-xs" />
                  <YAxis className="text-xs" label={{ value: "Churn Rate (%)", angle: -90, position: "insideLeft" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)}%`, "Churn Rate"]}
                  />
                  <Bar dataKey="churnRate" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Capacity Forecast */}
          <Card data-testid="card-capacity-forecast">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">7-Day Capacity Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={capacityChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" label={{ value: "Bandwidth (GB/s)", angle: -90, position: "insideLeft" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)} GB/s`]}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="capacity" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.3} name="Predicted Capacity" />
                  <Area type="monotone" dataKey="demand" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} name="Predicted Demand" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Forecast Alerts */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {capacityForecasts?.slice(0, 6).map((forecast, idx) => {
              const forecastDate = new Date(forecast.forecastTime);
              return (
                <Card key={idx} data-testid={`card-forecast-${idx}`}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {forecastDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </CardTitle>
                    {getTrendIcon(forecast.trendDirection)}
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Capacity Gap</span>
                      <span className={`text-sm font-medium ${forecast.capacityGap < 0 ? "text-red-600" : "text-teal-600"}`}>
                        {forecast.capacityGap?.toFixed(2)} GB/s
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Alert Level</span>
                      <Badge
                        variant={forecast.alertLevel === "critical" ? "destructive" : forecast.alertLevel === "warning" ? "default" : "outline"}
                        className="text-xs"
                        data-testid={`badge-alert-${idx}`}
                      >
                        {forecast.alertLevel}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Uncertainty</span>
                      <span className="text-xs">±{forecast.uncertaintyBand?.toFixed(2)} GB/s</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {mode === "explain" && (
        <div className="grid grid-cols-1 gap-6">
          <ExplainerCard
            title="Relay Churn Prediction"
            concept="Relay Departure Forecasting"
            conceptColor="users"
            whatItMeans="Machine learning model that forecasts relay availability based on historical uptime patterns using exponential smoothing."
            whyItMatters="Predicting relay churn helps network operators proactively identify capacity risks and allocate resources before critical shortages occur."
            howToInterpret="Churn rate indicates the percentage of relays expected to go offline. Rates above 10% suggest high volatility. High-risk relays have uptime below 80%."
            warnings={["Sudden spikes in predicted churn rate may indicate network instability", "Increasing expected departures may signal coordinated relay shutdowns"]}
          />
          <ExplainerCard
            title="Capacity Forecasting"
            concept="Network Bandwidth Projection"
            conceptColor="capacity"
            whatItMeans="Linear regression model projecting future network bandwidth using time series analysis and trend detection to forecast capacity vs demand."
            whyItMatters="Capacity forecasts enable proactive network scaling decisions. Negative capacity gaps indicate impending bandwidth shortages requiring immediate action."
            howToInterpret="Green alerts indicate healthy headroom (>20 GB/s gap). Yellow warnings suggest low headroom. Red critical alerts mean predicted demand exceeds capacity."
            warnings={["Trend shifts from stable to decreasing may signal network degradation", "Increasing uncertainty bands indicate higher forecast volatility"]}
          />
          <ExplainerCard
            title="Model Confidence & Accuracy"
            concept="Prediction Reliability Metrics"
            conceptColor="performance"
            whatItMeans="Statistical measures of prediction reliability. Model accuracy shows historical validation score. Confidence intervals represent uncertainty ranges."
            whyItMatters="Understanding prediction confidence helps operators make informed decisions. Low accuracy or wide confidence intervals warrant conservative planning."
            howToInterpret="Accuracy above 70% is considered reliable. Confidence intervals below ±15% indicate stable predictions. Higher values suggest greater uncertainty."
            warnings={["Declining model accuracy over time may require model retraining", "Wide confidence intervals warrant conservative capacity planning"]}
          />
        </div>
      )}

      {mode === "investigate" && (
        <div className="space-y-6">
          <Card data-testid="card-detailed-churn">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">Detailed Churn Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={churnChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="horizon" className="text-xs" />
                  <YAxis yAxisId="left" className="text-xs" label={{ value: "Relay Count", angle: -90, position: "insideLeft" }} />
                  <YAxis yAxisId="right" orientation="right" className="text-xs" label={{ value: "Churn Rate (%)", angle: 90, position: "insideRight" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="expectedDepartures" stroke="#ef4444" strokeWidth={2} name="Expected Departures" />
                  <Line yAxisId="left" type="monotone" dataKey="highRisk" stroke="#f59e0b" strokeWidth={2} name="High Risk Relays" />
                  <Line yAxisId="right" type="monotone" dataKey="churnRate" stroke="#8b5cf6" strokeWidth={2} name="Churn Rate (%)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card data-testid="card-capacity-gap-analysis">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-base font-medium">Capacity Gap Trend Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={capacityChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" label={{ value: "Gap (GB/s)", angle: -90, position: "insideLeft" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)} GB/s`, "Capacity Gap"]}
                  />
                  <Bar dataKey="gap" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {mode === "act" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card data-testid="card-action-churn">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                Relay Churn Mitigation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Immediate Actions</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Monitor {latestChurn?.highRiskRelays || 0} high-risk relays for stability issues</li>
                  <li>• Contact operators of relays with uptime &lt; 80%</li>
                  <li>• Prepare fallback capacity for {latestChurn?.expectedDepartures || 0} predicted departures</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Strategic Recommendations</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Incentivize relay operators with high uptime history</li>
                  <li>• Implement automated health checks and alerts</li>
                  <li>• Develop relay recruitment campaigns in underserved regions</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-action-capacity">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal-600" />
                Capacity Planning Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Short-term (1-7 days)</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {capacityForecasts?.filter(f => f.alertLevel === "critical").length ?? 0 > 0 ? (
                    <li className="text-red-600">• CRITICAL: {capacityForecasts?.filter(f => f.alertLevel === "critical").length} days with capacity shortfalls predicted</li>
                  ) : (
                    <li className="text-teal-600">• Capacity headroom adequate for next 7 days</li>
                  )}
                  <li>• Monitor bandwidth trends for early warning signals</li>
                  <li>• Prepare emergency capacity scaling procedures</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Long-term Planning</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Review network growth projections quarterly</li>
                  <li>• Establish capacity reserves of 20%+ above demand</li>
                  <li>• Invest in high-bandwidth relay infrastructure</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
