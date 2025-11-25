import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Network Metrics Schema
export const networkMetrics = pgTable("network_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  relayCount: integer("relay_count").notNull(),
  exitCount: integer("exit_count").notNull(),
  guardCapacity: real("guard_capacity").notNull(),
  bridgeUsers: integer("bridge_users").notNull(),
  p95Latency: real("p95_latency").notNull(),
  versionDistribution: jsonb("version_distribution").$type<Record<string, number>>().notNull(),
  censorshipAlerts: integer("censorship_alerts").notNull(),
});

export const insertNetworkMetricsSchema = createInsertSchema(networkMetrics).omit({ id: true, timestamp: true });
export type InsertNetworkMetrics = z.infer<typeof insertNetworkMetricsSchema>;
export type NetworkMetrics = typeof networkMetrics.$inferSelect;

// Health Score Schema
export const healthScores = pgTable("health_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  compositeScore: real("composite_score").notNull(),
  exitCapacity: real("exit_capacity").notNull(),
  guardDiversity: real("guard_diversity").notNull(),
  versionFreshness: real("version_freshness").notNull(),
  consensusWeightConcentration: real("consensus_weight_concentration").notNull(),
  uptime: real("uptime").notNull(),
});

export const insertHealthScoreSchema = createInsertSchema(healthScores).omit({ id: true, timestamp: true });
export type InsertHealthScore = z.infer<typeof insertHealthScoreSchema>;
export type HealthScore = typeof healthScores.$inferSelect;

// User & Censorship Data Schema
export const userCensorshipData = pgTable("user_censorship_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  country: text("country").notNull(),
  userCount: integer("user_count").notNull(),
  expectedUsers: integer("expected_users").notNull(),
  anomalyScore: real("anomaly_score").notNull(),
  transport: text("transport").notNull(),
  blockingSignature: text("blocking_signature"),
});

export const insertUserCensorshipDataSchema = createInsertSchema(userCensorshipData).omit({ id: true, timestamp: true });
export type InsertUserCensorshipData = z.infer<typeof insertUserCensorshipDataSchema>;
export type UserCensorshipData = typeof userCensorshipData.$inferSelect;

// Relay & Bridge Data Schema
export const relayData = pgTable("relay_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fingerprint: text("fingerprint").notNull().unique(),
  nickname: text("nickname").notNull(),
  role: text("role").notNull(),
  family: text("family"),
  contact: text("contact"),
  uptime: real("uptime").notNull(),
  observedBandwidth: real("observed_bandwidth").notNull(),
  advertisedBandwidth: real("advertised_bandwidth").notNull(),
  country: text("country").notNull(),
  asn: text("asn").notNull(),
  version: text("version").notNull(),
  lastSeen: timestamp("last_seen").notNull(),
});

export const insertRelayDataSchema = createInsertSchema(relayData).omit({ id: true });
export type InsertRelayData = z.infer<typeof insertRelayDataSchema>;
export type RelayData = typeof relayData.$inferSelect;

// Diversity Metrics Schema
export const diversityMetrics = pgTable("diversity_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  countryEntropy: real("country_entropy").notNull(),
  asnEntropy: real("asn_entropy").notNull(),
  versionEntropy: real("version_entropy").notNull(),
  concentrationIndex: real("concentration_index").notNull(),
  giniCoefficient: real("gini_coefficient").notNull(),
  nakamotoCoefficient: integer("nakamoto_coefficient"),  // Raw integer (e.g., 1288 relays)
});

export const insertDiversityMetricsSchema = createInsertSchema(diversityMetrics).omit({ id: true, timestamp: true });
export type InsertDiversityMetrics = z.infer<typeof insertDiversityMetricsSchema>;
export type DiversityMetrics = typeof diversityMetrics.$inferSelect;

// Transport Adoption Schema
export const transportAdoption = pgTable("transport_adoption", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  transport: text("transport").notNull(),
  activeUsers: integer("active_users").notNull(),
  successRate: real("success_rate").notNull(),
  avgRecoveryTime: real("avg_recovery_time"),
});

export const insertTransportAdoptionSchema = createInsertSchema(transportAdoption).omit({ id: true, timestamp: true });
export type InsertTransportAdoption = z.infer<typeof insertTransportAdoptionSchema>;
export type TransportAdoption = typeof transportAdoption.$inferSelect;

// Time Series Data for Charts
export interface TimeSeriesDataPoint {
  timestamp: string;
  value: number;
  expected?: number;
  anomalyScore?: number;
  uncertainty?: number;
}

// Filter Options for Investigate Mode
export interface FilterOptions {
  countries?: string[];
  transports?: string[];
  timeRange?: { start: Date; end: Date };
  roles?: string[];
  asns?: string[];
  versions?: string[];
}

// Annotations Schema
export const annotations = pgTable("annotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  pageId: text("page_id").notNull(),
  metric: text("metric").notNull(),
  content: text("content").notNull(),
  userId: text("user_id"),
  isPublic: integer("is_public").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAnnotationSchema = createInsertSchema(annotations).omit({ id: true, timestamp: true, createdAt: true });
export type InsertAnnotation = z.infer<typeof insertAnnotationSchema>;
export type Annotation = typeof annotations.$inferSelect;

// Risk Quadrant Data
export interface RiskQuadrant {
  name: "Censorship" | "Concentration" | "Performance" | "Aging Nodes";
  severity: "low" | "medium" | "high";
  score: number;
  description: string;
}

// Capacity Demand Data (time-series for charts)
export const capacityDemand = pgTable("capacity_demand", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  advertised: real("advertised").notNull(),
  observed: real("observed").notNull(),
  demand: real("demand").notNull(),
});

export const insertCapacityDemandSchema = createInsertSchema(capacityDemand).omit({ id: true });
export type InsertCapacityDemand = z.infer<typeof insertCapacityDemandSchema>;
export type CapacityDemand = typeof capacityDemand.$inferSelect;

// Performance TTFB Data
export const ttfbData = pgTable("ttfb_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  p50: real("p50").notNull(),
  p95: real("p95").notNull(),
});

export const insertTTFBDataSchema = createInsertSchema(ttfbData).omit({ id: true });
export type InsertTTFBData = z.infer<typeof insertTTFBDataSchema>;
export type TTFBData = typeof ttfbData.$inferSelect;

// Download Performance Data
export const downloadData = pgTable("download_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  p50: real("p50").notNull(),
  p95: real("p95").notNull(),
  fileSize: text("file_size").notNull(),
});

export const insertDownloadDataSchema = createInsertSchema(downloadData).omit({ id: true });
export type InsertDownloadData = z.infer<typeof insertDownloadDataSchema>;
export type DownloadData = typeof downloadData.$inferSelect;

// Onion Descriptor Data
export const onionDescriptors = pgTable("onion_descriptors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  count: integer("count").notNull(),
  failures: integer("failures").notNull(),
});

export const insertOnionDescriptorSchema = createInsertSchema(onionDescriptors).omit({ id: true });
export type InsertOnionDescriptor = z.infer<typeof insertOnionDescriptorSchema>;
export type OnionDescriptor = typeof onionDescriptors.$inferSelect;

// Onion Reachability Data
export const onionReachability = pgTable("onion_reachability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  reachabilityPercent: real("reachability_percent").notNull(),
  avgResponseTime: real("avg_response_time").notNull(),
});

export const insertOnionReachabilitySchema = createInsertSchema(onionReachability).omit({ id: true });
export type InsertOnionReachability = z.infer<typeof insertOnionReachabilitySchema>;
export type OnionReachability = typeof onionReachability.$inferSelect;

// Snowflake Metrics
export const snowflakeMetrics = pgTable("snowflake_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull(),
  proxiesOnline: integer("proxies_online").notNull(),
  activeSessions: integer("active_sessions").notNull(),
});

export const insertSnowflakeMetricsSchema = createInsertSchema(snowflakeMetrics).omit({ id: true });
export type InsertSnowflakeMetrics = z.infer<typeof insertSnowflakeMetricsSchema>;
export type SnowflakeMetrics = typeof snowflakeMetrics.$inferSelect;

// Path Insights Data
export const pathInsights = pgTable("path_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hopCount: integer("hop_count").notNull(),
  avgLatency: real("avg_latency").notNull(),
  successRate: real("success_rate").notNull(),
  sampleSize: integer("sample_size").notNull(),
});

export const insertPathInsightsSchema = createInsertSchema(pathInsights).omit({ id: true });
export type InsertPathInsights = z.infer<typeof insertPathInsightsSchema>;
export type PathInsights = typeof pathInsights.$inferSelect;

// Regression Events
export const regressionEvents = pgTable("regression_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  version: text("version").notNull(),
  releaseDate: timestamp("release_date").notNull(),
  impactScore: real("impact_score").notNull(),
  latencyChange: real("latency_change").notNull(),
  description: text("description").notNull(),
});

export const insertRegressionEventSchema = createInsertSchema(regressionEvents).omit({ id: true });
export type InsertRegressionEvent = z.infer<typeof insertRegressionEventSchema>;
export type RegressionEvent = typeof regressionEvents.$inferSelect;

// Proxy Geographic Data
export const proxyGeographic = pgTable("proxy_geographic", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  country: text("country").notNull(),
  proxyCount: integer("proxy_count").notNull(),
  demandCount: integer("demand_count").notNull(),
  gap: integer("gap").notNull(),
});

export const insertProxyGeographicSchema = createInsertSchema(proxyGeographic).omit({ id: true });
export type InsertProxyGeographic = z.infer<typeof insertProxyGeographicSchema>;
export type ProxyGeographic = typeof proxyGeographic.$inferSelect;

// Transport Performance Data
export const transportPerformance = pgTable("transport_performance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transport: text("transport").notNull(),
  avgLatency: real("avg_latency").notNull(),
  successRate: real("success_rate").notNull(),
  userCount: integer("user_count").notNull(),
});

export const insertTransportPerformanceSchema = createInsertSchema(transportPerformance).omit({ id: true });
export type InsertTransportPerformance = z.infer<typeof insertTransportPerformanceSchema>;
export type TransportPerformance = typeof transportPerformance.$inferSelect;

// Bandwidth Distribution
export const bandwidthDistribution = pgTable("bandwidth_distribution", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  range: text("range").notNull(),
  count: integer("count").notNull(),
});

export const insertBandwidthDistributionSchema = createInsertSchema(bandwidthDistribution).omit({ id: true });
export type InsertBandwidthDistribution = z.infer<typeof insertBandwidthDistributionSchema>;
export type BandwidthDistribution = typeof bandwidthDistribution.$inferSelect;

// Relay Churn Predictions - ML-based forecasting of relay availability
export const relayChurnPredictions = pgTable("relay_churn_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  forecastHorizon: integer("forecast_horizon").notNull(), // Hours ahead
  predictedChurnRate: real("predicted_churn_rate").notNull(), // 0-1 probability
  highRiskRelays: integer("high_risk_relays").notNull(), // Count of relays at risk
  expectedDepartures: integer("expected_departures").notNull(),
  confidenceInterval: real("confidence_interval").notNull(), // ±% uncertainty
  modelAccuracy: real("model_accuracy").notNull(), // Historical validation score
});

export const insertRelayChurnPredictionSchema = createInsertSchema(relayChurnPredictions).omit({ id: true, timestamp: true });
export type InsertRelayChurnPrediction = z.infer<typeof insertRelayChurnPredictionSchema>;
export type RelayChurnPrediction = typeof relayChurnPredictions.$inferSelect;

// Capacity Forecasts - Time series predictions of network bandwidth
export const capacityForecasts = pgTable("capacity_forecasts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  forecastTime: timestamp("forecast_time").notNull(), // When this forecast is for
  predictedCapacity: real("predicted_capacity").notNull(), // GB/s
  predictedDemand: real("predicted_demand").notNull(), // GB/s
  capacityGap: real("capacity_gap").notNull(), // GB/s (negative = shortage)
  trendDirection: text("trend_direction").notNull(), // "increasing", "stable", "decreasing"
  uncertaintyBand: real("uncertainty_band").notNull(), // ±GB/s variance
  alertLevel: text("alert_level").notNull(), // "normal", "warning", "critical"
});

export const insertCapacityForecastSchema = createInsertSchema(capacityForecasts).omit({ id: true, timestamp: true });
export type InsertCapacityForecast = z.infer<typeof insertCapacityForecastSchema>;
export type CapacityForecast = typeof capacityForecasts.$inferSelect;

// ============================================
// ADVANCED ANALYTICS SCHEMAS
// ============================================

// Network Resilience - AS/Country traffic flow for Sankey diagram
export const networkResilienceFlows = pgTable("network_resilience_flows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  source: text("source").notNull(), // AS name or country
  target: text("target").notNull(), // Role (guard, middle, exit)
  sourceType: text("source_type").notNull(), // "as" or "country"
  bandwidth: real("bandwidth").notNull(), // GB/s
  relayCount: integer("relay_count").notNull(),
  riskScore: real("risk_score").notNull(), // 0-1 concentration risk
});

export const insertNetworkResilienceFlowSchema = createInsertSchema(networkResilienceFlows).omit({ id: true, timestamp: true });
export type InsertNetworkResilienceFlow = z.infer<typeof insertNetworkResilienceFlowSchema>;
export type NetworkResilienceFlow = typeof networkResilienceFlows.$inferSelect;

// Network Resilience Score - Overall resilience metrics
export const resilienceScores = pgTable("resilience_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  overallScore: real("overall_score").notNull(), // 0-100
  geographicScore: real("geographic_score").notNull(),
  asScore: real("as_score").notNull(),
  operatorScore: real("operator_score").notNull(),
  bandwidthScore: real("bandwidth_score").notNull(),
  singlePointFailures: integer("single_point_failures").notNull(),
  criticalAsCount: integer("critical_as_count").notNull(), // ASes that could cause >10% loss
  criticalCountryCount: integer("critical_country_count").notNull(),
});

export const insertResilienceScoreSchema = createInsertSchema(resilienceScores).omit({ id: true, timestamp: true });
export type InsertResilienceScore = z.infer<typeof insertResilienceScoreSchema>;
export type ResilienceScore = typeof resilienceScores.$inferSelect;

// Sybil Detection - Relay clustering and correlation data
export const sybilClusters = pgTable("sybil_clusters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  clusterId: text("cluster_id").notNull(),
  relayCount: integer("relay_count").notNull(),
  suspicionScore: real("suspicion_score").notNull(), // 0-1
  uptimeCorrelation: real("uptime_correlation").notNull(),
  bandwidthSimilarity: real("bandwidth_similarity").notNull(),
  joinTimeProximity: real("join_time_proximity").notNull(), // hours between first/last
  sharedAsn: integer("shared_asn").notNull(), // 1 if all same ASN
  detectionMethod: text("detection_method").notNull(), // "timing", "bandwidth", "geographic"
});

export const insertSybilClusterSchema = createInsertSchema(sybilClusters).omit({ id: true, timestamp: true });
export type InsertSybilCluster = z.infer<typeof insertSybilClusterSchema>;
export type SybilCluster = typeof sybilClusters.$inferSelect;

// Relay Correlation Matrix - For heatmap visualization
export const relayCorrelations = pgTable("relay_correlations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  relayAFingerprint: text("relay_a_fingerprint").notNull(),
  relayBFingerprint: text("relay_b_fingerprint").notNull(),
  correlationType: text("correlation_type").notNull(), // "uptime", "bandwidth", "geographic"
  correlationValue: real("correlation_value").notNull(), // -1 to 1
});

export const insertRelayCorrelationSchema = createInsertSchema(relayCorrelations).omit({ id: true });
export type InsertRelayCorrelation = z.infer<typeof insertRelayCorrelationSchema>;
export type RelayCorrelation = typeof relayCorrelations.$inferSelect;

// Exit Capacity Analysis - Port/Protocol distribution
export const exitCapacity = pgTable("exit_capacity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  port: integer("port").notNull(),
  protocol: text("protocol").notNull(), // "tcp", "udp"
  serviceName: text("service_name").notNull(), // "HTTPS", "SMTP", "IRC"
  bandwidthCapacity: real("bandwidth_capacity").notNull(), // GB/s
  relayCount: integer("relay_count").notNull(),
  utilizationPercent: real("utilization_percent").notNull(),
  isUnderserved: integer("is_underserved").notNull(), // 1 if capacity < demand
});

export const insertExitCapacitySchema = createInsertSchema(exitCapacity).omit({ id: true, timestamp: true });
export type InsertExitCapacity = z.infer<typeof insertExitCapacitySchema>;
export type ExitCapacity = typeof exitCapacity.$inferSelect;

// Censorship Events - For correlation with usage spikes
export const censorshipEvents = pgTable("censorship_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  country: text("country").notNull(),
  eventType: text("event_type").notNull(), // "shutdown", "throttling", "blocking", "political"
  severity: text("severity").notNull(), // "low", "medium", "high", "critical"
  description: text("description").notNull(),
  bridgeUsageSpike: real("bridge_usage_spike"), // % increase
  snowflakeUsageSpike: real("snowflake_usage_spike"),
  duration: integer("duration"), // hours
  isOngoing: integer("is_ongoing").notNull(),
});

export const insertCensorshipEventSchema = createInsertSchema(censorshipEvents).omit({ id: true, timestamp: true });
export type InsertCensorshipEvent = z.infer<typeof insertCensorshipEventSchema>;
export type CensorshipEvent = typeof censorshipEvents.$inferSelect;

// Guard Stability - Survival analysis data
export const guardStability = pgTable("guard_stability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fingerprint: text("fingerprint").notNull(),
  daysSinceStart: integer("days_since_start").notNull(),
  survivalProbability: real("survival_probability").notNull(), // 0-1
  predictedStabilityScore: real("predicted_stability_score").notNull(), // 0-100
  bandwidthContribution: real("bandwidth_contribution").notNull(), // GB/s
  riskCategory: text("risk_category").notNull(), // "stable", "moderate", "high-risk"
  lastUptimeCheck: timestamp("last_uptime_check").notNull(),
});

export const insertGuardStabilitySchema = createInsertSchema(guardStability).omit({ id: true });
export type InsertGuardStability = z.infer<typeof insertGuardStabilitySchema>;
export type GuardStability = typeof guardStability.$inferSelect;

// Operator Families - For chord diagram and concentration analysis
export const operatorFamilies = pgTable("operator_families", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  familyId: text("family_id").notNull(),
  operatorName: text("operator_name"),
  relayCount: integer("relay_count").notNull(),
  totalBandwidth: real("total_bandwidth").notNull(), // GB/s
  networkShare: real("network_share").notNull(), // 0-1 percentage
  countries: jsonb("countries").$type<string[]>().notNull(),
  asnCount: integer("asn_count").notNull(),
  avgUptime: real("avg_uptime").notNull(),
  concentrationRisk: text("concentration_risk").notNull(), // "low", "medium", "high"
});

export const insertOperatorFamilySchema = createInsertSchema(operatorFamilies).omit({ id: true });
export type InsertOperatorFamily = z.infer<typeof insertOperatorFamilySchema>;
export type OperatorFamily = typeof operatorFamilies.$inferSelect;

// Family Connections - For chord diagram arcs
export const familyConnections = pgTable("family_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceFamilyId: text("source_family_id").notNull(),
  targetFamilyId: text("target_family_id").notNull(),
  sharedAsn: integer("shared_asn").notNull(),
  sharedCountry: integer("shared_country").notNull(),
  connectionStrength: real("connection_strength").notNull(), // 0-1
});

export const insertFamilyConnectionSchema = createInsertSchema(familyConnections).omit({ id: true });
export type InsertFamilyConnection = z.infer<typeof insertFamilyConnectionSchema>;
export type FamilyConnection = typeof familyConnections.$inferSelect;

// Survival Curve Data Points - For Kaplan-Meier visualization
export const survivalCurveData = pgTable("survival_curve_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  daysActive: integer("days_active").notNull(),
  survivalRate: real("survival_rate").notNull(), // 0-1
  atRiskCount: integer("at_risk_count").notNull(),
  departedCount: integer("departed_count").notNull(),
  censoredCount: integer("censored_count").notNull(),
  confidenceLower: real("confidence_lower").notNull(),
  confidenceUpper: real("confidence_upper").notNull(),
});

export const insertSurvivalCurveDataSchema = createInsertSchema(survivalCurveData).omit({ id: true });
export type InsertSurvivalCurveData = z.infer<typeof insertSurvivalCurveDataSchema>;
export type SurvivalCurveData = typeof survivalCurveData.$inferSelect;

// What-If Scenario Results - For resilience simulator
export interface WhatIfScenario {
  scenarioType: "as_failure" | "country_block" | "operator_exit" | "bandwidth_loss";
  targetName: string;
  impactPercent: number;
  affectedRelays: number;
  affectedBandwidth: number;
  recoveryTime: number; // hours
  cascadeRisk: "low" | "medium" | "high" | "critical";
}

// Sankey Flow Data - For frontend visualization
export interface SankeyNode {
  id: string;
  name: string;
  category: "source" | "role" | "destination";
  value: number;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color?: string;
}

export interface SankeyData {
  nodes: SankeyNode[];
  links: SankeyLink[];
}
