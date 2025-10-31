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
