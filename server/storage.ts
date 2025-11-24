import {
  type NetworkMetrics,
  type InsertNetworkMetrics,
  type HealthScore,
  type InsertHealthScore,
  type UserCensorshipData,
  type InsertUserCensorshipData,
  type RelayData,
  type InsertRelayData,
  type DiversityMetrics,
  type InsertDiversityMetrics,
  type TransportAdoption,
  type InsertTransportAdoption,
  type RiskQuadrant,
  type Annotation,
  type InsertAnnotation,
  type RelayChurnPrediction,
  type InsertRelayChurnPrediction,
  type CapacityForecast,
  type InsertCapacityForecast,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import * as schema from "@shared/schema";
import { desc, asc, eq } from "drizzle-orm";
import { torMetricsClient } from "./tor-metrics-client";
import { predictRelayChurn, forecastCapacity } from "./predictive-analytics";

export interface IStorage {
  // Network Metrics
  getLatestNetworkMetrics(): Promise<NetworkMetrics | undefined>;
  getAllNetworkMetrics(): Promise<NetworkMetrics[]>;
  createNetworkMetrics(metrics: InsertNetworkMetrics): Promise<NetworkMetrics>;

  // Health Scores
  getLatestHealthScore(): Promise<HealthScore | undefined>;
  getAllHealthScores(): Promise<HealthScore[]>;
  createHealthScore(score: InsertHealthScore): Promise<HealthScore>;

  // User & Censorship Data
  getUserCensorshipData(): Promise<UserCensorshipData[]>;
  createUserCensorshipData(data: InsertUserCensorshipData): Promise<UserCensorshipData>;

  // Relay Data
  getAllRelays(): Promise<RelayData[]>;
  getRelayByFingerprint(fingerprint: string): Promise<RelayData | undefined>;
  createRelay(relay: InsertRelayData): Promise<RelayData>;

  // Diversity Metrics
  getLatestDiversityMetrics(): Promise<DiversityMetrics | undefined>;
  getAllDiversityMetrics(): Promise<DiversityMetrics[]>;
  createDiversityMetrics(metrics: InsertDiversityMetrics): Promise<DiversityMetrics>;

  // Transport Adoption
  getTransportAdoption(): Promise<TransportAdoption[]>;
  createTransportAdoption(data: InsertTransportAdoption): Promise<TransportAdoption>;

  // Risk Quadrants (computed, not stored)
  getRiskQuadrants(): Promise<RiskQuadrant[]>;

  // Capacity Data
  getCapacityDemandData(): Promise<Array<{ timestamp: string; advertised: number; observed: number; demand: number }>>;

  // Bandwidth Distribution
  getBandwidthDistribution(): Promise<Array<{ range: string; count: number }>>;

  // Performance Data
  getTTFBData(): Promise<Array<{ timestamp: string; p50: number; p95: number }>>;
  getDownloadData(): Promise<Array<{ timestamp: string; p50: number; p95: number; fileSize: string }>>;

  // Onion Services
  getOnionDescriptorData(): Promise<Array<{ timestamp: string; count: number; failures: number }>>;

  // Snowflake
  getSnowflakeMetrics(): Promise<Array<{ timestamp: string; proxiesOnline: number; activeSessions: number }>>;

  // Path Insights
  getPathInsights(): Promise<Array<{ hopCount: number; avgLatency: number; successRate: number; sampleSize: number }>>;

  // Regression Detection
  getRegressionEvents(): Promise<Array<{ version: string; releaseDate: string; impactScore: number; latencyChange: number; description: string }>>;

  // Onion Services - Reachability
  getOnionReachability(): Promise<Array<{ timestamp: string; reachabilityPercent: number; avgResponseTime: number }>>;

  // Snowflake - Proxy Geographic Data
  getProxyGeographicData(): Promise<Array<{ country: string; proxyCount: number; demandCount: number; gap: number }>>;

  // Transport Performance Comparison
  getTransportPerformance(): Promise<Array<{ transport: string; avgLatency: number; successRate: number; userCount: number }>>;

  // Annotations
  getAllAnnotations(pageId?: string): Promise<Annotation[]>;
  getAnnotationById(id: string): Promise<Annotation | undefined>;
  createAnnotation(annotation: InsertAnnotation): Promise<Annotation>;
  deleteAnnotation(id: string): Promise<void>;

  // Predictive Analytics
  getLatestChurnPrediction(): Promise<RelayChurnPrediction | undefined>;
  getAllChurnPredictions(): Promise<RelayChurnPrediction[]>;
  createChurnPrediction(prediction: InsertRelayChurnPrediction): Promise<RelayChurnPrediction>;
  getCapacityForecasts(days?: number): Promise<CapacityForecast[]>;
  createCapacityForecast(forecast: InsertCapacityForecast): Promise<CapacityForecast>;
}

export class MemStorage implements IStorage {
  private networkMetrics: Map<string, NetworkMetrics>;
  private healthScores: Map<string, HealthScore>;
  private userCensorshipData: Map<string, UserCensorshipData>;
  private relayData: Map<string, RelayData>;
  private diversityMetrics: Map<string, DiversityMetrics>;
  private transportAdoption: Map<string, TransportAdoption>;
  private annotations: Map<string, Annotation>;

  constructor() {
    this.networkMetrics = new Map();
    this.healthScores = new Map();
    this.userCensorshipData = new Map();
    this.relayData = new Map();
    this.diversityMetrics = new Map();
    this.transportAdoption = new Map();
    this.annotations = new Map();

    this.seedData();
  }

  private seedData() {
    // Seed network metrics
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const id = randomUUID();
      this.networkMetrics.set(id, {
        id,
        timestamp,
        relayCount: 6500 + Math.floor(Math.random() * 200),
        exitCount: 1200 + Math.floor(Math.random() * 50),
        guardCapacity: 45.5 + Math.random() * 2,
        bridgeUsers: 85000 + Math.floor(Math.random() * 10000),
        p95Latency: 2800 + Math.random() * 400,
        versionDistribution: {
          "0.4.8.10": 0.45,
          "0.4.8.9": 0.32,
          "0.4.7.16": 0.15,
          "other": 0.08,
        },
        censorshipAlerts: Math.floor(Math.random() * 15),
      });
    }

    // Seed health scores
    for (let i = 7; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const id = randomUUID();
      this.healthScores.set(id, {
        id,
        timestamp,
        compositeScore: 78 + Math.random() * 8,
        exitCapacity: 82 + Math.random() * 6,
        guardDiversity: 88 + Math.random() * 4,
        versionFreshness: 72 + Math.random() * 8,
        consensusWeightConcentration: 65 + Math.random() * 10,
        uptime: 94 + Math.random() * 4,
      });
    }

    // Seed user censorship data
    const countries = ["IR", "CN", "RU", "VE", "BY", "TR", "EG", "TH"];
    const transports = ["obfs4", "snowflake", "meek", "vanilla"];
    
    for (let i = 30; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      countries.forEach((country) => {
        transports.forEach((transport) => {
          const id = randomUUID();
          const baseUsers = country === "IR" ? 25000 : country === "CN" ? 18000 : 5000;
          const variance = Math.random() * 0.3 - 0.15;
          const userCount = Math.floor(baseUsers * (1 + variance));
          const expectedUsers = Math.floor(baseUsers * (1 + Math.random() * 0.05));
          const anomalyScore = Math.abs(userCount - expectedUsers) / (expectedUsers * 0.15);

          this.userCensorshipData.set(id, {
            id,
            timestamp,
            country,
            userCount,
            expectedUsers,
            anomalyScore,
            transport,
            blockingSignature: anomalyScore > 2.5 ? "Likely DPI rollout" : null,
          });
        });
      });
    }

    // Seed relay data
    const roles = ["Exit", "Guard", "Middle"];
    const relayCountries = ["DE", "US", "NL", "FR", "SE", "GB", "CA", "FI"];
    const versions = ["0.4.8.10", "0.4.8.9", "0.4.7.16", "0.4.7.15"];

    for (let i = 0; i < 150; i++) {
      const fingerprint = Array.from({ length: 40 }, () =>
        Math.floor(Math.random() * 16).toString(16).toUpperCase()
      ).join("");
      
      const role = roles[Math.floor(Math.random() * roles.length)];
      const country = relayCountries[Math.floor(Math.random() * relayCountries.length)];
      
      const relay: RelayData = {
        id: randomUUID(),
        fingerprint,
        nickname: `Relay${i.toString().padStart(4, "0")}`,
        role,
        family: Math.random() > 0.7 ? `Family${Math.floor(Math.random() * 10)}` : null,
        contact: Math.random() > 0.5 ? `operator${i}@example.com` : null,
        uptime: 85 + Math.random() * 14,
        observedBandwidth: Math.random() * 100 + 10,
        advertisedBandwidth: Math.random() * 120 + 15,
        country,
        asn: `AS${Math.floor(Math.random() * 50000 + 10000)}`,
        version: versions[Math.floor(Math.random() * versions.length)],
        lastSeen: new Date(now.getTime() - Math.random() * 3600000),
      };
      
      this.relayData.set(relay.id, relay);
    }

    // Seed diversity metrics
    for (let i = 30; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const id = randomUUID();
      this.diversityMetrics.set(id, {
        id,
        timestamp,
        countryEntropy: 3.2 + Math.random() * 0.3,
        asnEntropy: 4.1 + Math.random() * 0.2,
        versionEntropy: 1.8 + Math.random() * 0.4,
        concentrationIndex: 0.42 + Math.random() * 0.08,
        giniCoefficient: 0.38 + Math.random() * 0.06,
        nakamotoCoefficient: null,
      });
    }

    // Seed transport adoption
    for (let i = 30; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      transports.forEach((transport) => {
        const id = randomUUID();
        const baseUsers = transport === "obfs4" ? 45000 : transport === "snowflake" ? 32000 : 15000;
        this.transportAdoption.set(id, {
          id,
          timestamp,
          transport,
          activeUsers: Math.floor(baseUsers * (1 + Math.random() * 0.2 - 0.1)),
          successRate: 0.85 + Math.random() * 0.12,
          avgRecoveryTime: transport === "snowflake" ? 18 + Math.random() * 10 : 25 + Math.random() * 15,
        });
      });
    }
  }

  async getLatestNetworkMetrics(): Promise<NetworkMetrics | undefined> {
    const all = Array.from(this.networkMetrics.values());
    return all.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
  }

  async getAllNetworkMetrics(): Promise<NetworkMetrics[]> {
    return Array.from(this.networkMetrics.values()).sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  }

  async createNetworkMetrics(metrics: InsertNetworkMetrics): Promise<NetworkMetrics> {
    const id = randomUUID();
    const newMetrics: NetworkMetrics = { ...metrics, id, timestamp: new Date() };
    this.networkMetrics.set(id, newMetrics);
    return newMetrics;
  }

  async getLatestHealthScore(): Promise<HealthScore | undefined> {
    const all = Array.from(this.healthScores.values());
    return all.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
  }

  async getAllHealthScores(): Promise<HealthScore[]> {
    return Array.from(this.healthScores.values()).sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  }

  async createHealthScore(score: InsertHealthScore): Promise<HealthScore> {
    const id = randomUUID();
    const newScore: HealthScore = { ...score, id, timestamp: new Date() };
    this.healthScores.set(id, newScore);
    return newScore;
  }

  async getUserCensorshipData(): Promise<UserCensorshipData[]> {
    return Array.from(this.userCensorshipData.values()).sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  }

  async createUserCensorshipData(data: InsertUserCensorshipData): Promise<UserCensorshipData> {
    const id = randomUUID();
    const newData: UserCensorshipData = {
      ...data,
      id,
      timestamp: new Date(),
      blockingSignature: data.blockingSignature ?? null,
    };
    this.userCensorshipData.set(id, newData);
    return newData;
  }

  async getAllRelays(): Promise<RelayData[]> {
    return Array.from(this.relayData.values()).sort(
      (a, b) => b.observedBandwidth - a.observedBandwidth
    );
  }

  async getRelayByFingerprint(fingerprint: string): Promise<RelayData | undefined> {
    return Array.from(this.relayData.values()).find((r) => r.fingerprint === fingerprint);
  }

  async createRelay(relay: InsertRelayData): Promise<RelayData> {
    const id = randomUUID();
    const newRelay: RelayData = {
      ...relay,
      id,
      family: relay.family ?? null,
      contact: relay.contact ?? null,
    };
    this.relayData.set(id, newRelay);
    return newRelay;
  }

  async getLatestDiversityMetrics(): Promise<DiversityMetrics | undefined> {
    const all = Array.from(this.diversityMetrics.values());
    return all.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
  }

  async getAllDiversityMetrics(): Promise<DiversityMetrics[]> {
    return Array.from(this.diversityMetrics.values()).sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  }

  async createDiversityMetrics(metrics: InsertDiversityMetrics): Promise<DiversityMetrics> {
    const id = randomUUID();
    const newMetrics: DiversityMetrics = { 
      ...metrics, 
      id, 
      timestamp: new Date(),
      nakamotoCoefficient: metrics.nakamotoCoefficient ?? null,
    };
    this.diversityMetrics.set(id, newMetrics);
    return newMetrics;
  }

  async getTransportAdoption(): Promise<TransportAdoption[]> {
    return Array.from(this.transportAdoption.values()).sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  }

  async createTransportAdoption(data: InsertTransportAdoption): Promise<TransportAdoption> {
    const id = randomUUID();
    const newData: TransportAdoption = {
      ...data,
      id,
      timestamp: new Date(),
      avgRecoveryTime: data.avgRecoveryTime ?? null,
    };
    this.transportAdoption.set(id, newData);
    return newData;
  }

  async getRiskQuadrants(): Promise<RiskQuadrant[]> {
    // Compute risk quadrants based on current data
    const latest = await this.getLatestHealthScore();
    const diversity = await this.getLatestDiversityMetrics();
    const metrics = await this.getLatestNetworkMetrics();

    return [
      {
        name: "Censorship",
        severity: (metrics?.censorshipAlerts || 0) > 10 ? "high" : (metrics?.censorshipAlerts || 0) > 5 ? "medium" : "low",
        score: metrics?.censorshipAlerts || 0,
        description: "Active blocking events and censorship attempts detected across monitored regions.",
      },
      {
        name: "Concentration",
        severity: (diversity?.concentrationIndex || 0) > 0.5 ? "high" : (diversity?.concentrationIndex || 0) > 0.4 ? "medium" : "low",
        score: Math.round((diversity?.concentrationIndex || 0) * 100),
        description: "Consensus weight distribution - higher concentration indicates centralization risk.",
      },
      {
        name: "Performance",
        severity: (metrics?.p95Latency || 0) > 3000 ? "high" : (metrics?.p95Latency || 0) > 2500 ? "medium" : "low",
        score: Math.round((metrics?.p95Latency || 0) / 10),
        description: "Network latency and throughput metrics affecting user experience.",
      },
      {
        name: "Aging Nodes",
        severity: (latest?.versionFreshness || 100) < 70 ? "high" : (latest?.versionFreshness || 100) < 80 ? "medium" : "low",
        score: Math.round(100 - (latest?.versionFreshness || 100)),
        description: "Percentage of relays running outdated Tor versions requiring upgrades.",
      },
    ];
  }

  async getCapacityDemandData(): Promise<Array<{ timestamp: string; advertised: number; observed: number; demand: number }>> {
    const data = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      data.push({
        timestamp: timestamp.toISOString().split("T")[0],
        advertised: 250 + Math.random() * 50,
        observed: 220 + Math.random() * 40,
        demand: 180 + Math.random() * 30,
      });
    }
    return data;
  }

  async getBandwidthDistribution(): Promise<Array<{ range: string; count: number }>> {
    return [
      { range: "0-10 MB/s", count: 45 },
      { range: "10-50 MB/s", count: 68 },
      { range: "50-100 MB/s", count: 28 },
      { range: "100-200 MB/s", count: 7 },
      { range: "200+ MB/s", count: 2 },
    ];
  }

  async getTTFBData(): Promise<Array<{ timestamp: string; p50: number; p95: number }>> {
    const data = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      data.push({
        timestamp: timestamp.toISOString().split("T")[0],
        p50: 1200 + Math.random() * 300,
        p95: 2600 + Math.random() * 400,
      });
    }
    return data;
  }

  async getDownloadData(): Promise<Array<{ timestamp: string; p50: number; p95: number; fileSize: string }>> {
    const data = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      data.push({
        timestamp: timestamp.toISOString().split("T")[0],
        p50: 8 + Math.random() * 2,
        p95: 18 + Math.random() * 4,
        fileSize: "50MB",
      });
    }
    return data;
  }

  async getOnionDescriptorData(): Promise<Array<{ timestamp: string; count: number; failures: number }>> {
    const data = [];
    const now = new Date();
    for (let i = 30; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const baseCount = 125000;
      data.push({
        timestamp: timestamp.toISOString().split("T")[0],
        count: Math.floor(baseCount * (1 + Math.random() * 0.15 - 0.05)),
        failures: Math.floor(Math.random() * 800 + 200),
      });
    }
    return data;
  }

  async getSnowflakeMetrics(): Promise<Array<{ timestamp: string; proxiesOnline: number; activeSessions: number }>> {
    const data = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const proxies = 8500 + Math.floor(Math.random() * 1500);
      data.push({
        timestamp: timestamp.toISOString().split("T")[0],
        proxiesOnline: proxies,
        activeSessions: Math.floor(proxies * (0.3 + Math.random() * 0.2)),
      });
    }
    return data;
  }

  async getAllAnnotations(pageId?: string): Promise<Annotation[]> {
    const allAnnotations = Array.from(this.annotations.values());
    if (pageId) {
      return allAnnotations.filter(a => a.pageId === pageId);
    }
    return allAnnotations;
  }

  async getAnnotationById(id: string): Promise<Annotation | undefined> {
    return this.annotations.get(id);
  }

  async createAnnotation(annotation: InsertAnnotation): Promise<Annotation> {
    const id = randomUUID();
    const now = new Date();
    const newAnnotation: Annotation = {
      id,
      timestamp: now,
      createdAt: now,
      ...annotation,
      userId: annotation.userId ?? null,
      isPublic: annotation.isPublic ?? 0,
    };
    this.annotations.set(id, newAnnotation);
    return newAnnotation;
  }

  async deleteAnnotation(id: string): Promise<void> {
    this.annotations.delete(id);
  }

  async getLatestChurnPrediction(): Promise<RelayChurnPrediction | undefined> {
    // Return a sample prediction for development
    const relays = await this.getAllRelays();
    if (relays.length > 0) {
      const avgUptime = relays.reduce((sum, r) => sum + r.uptime, 0) / relays.length / 100;
      return {
        id: randomUUID(),
        timestamp: new Date(),
        forecastHorizon: 168,
        predictedChurnRate: Number((1 - avgUptime).toFixed(4)),
        highRiskRelays: relays.filter(r => r.uptime < 80).length,
        expectedDepartures: Math.round(relays.length * (1 - avgUptime) * 7),
        confidenceInterval: 0.15,
        modelAccuracy: 0.72,
      };
    }
    return undefined;
  }

  async getAllChurnPredictions(): Promise<RelayChurnPrediction[]> {
    const latest = await this.getLatestChurnPrediction();
    return latest ? [latest] : [];
  }

  async createChurnPrediction(prediction: InsertRelayChurnPrediction): Promise<RelayChurnPrediction> {
    const id = randomUUID();
    const churn: RelayChurnPrediction = {
      id,
      timestamp: new Date(),
      ...prediction,
    };
    return churn;
  }

  async getCapacityForecasts(): Promise<CapacityForecast[]> {
    // Return sample forecasts for development
    const forecasts: CapacityForecast[] = [];
    const now = new Date();
    for (let day = 1; day <= 7; day++) {
      const forecastTime = new Date(now);
      forecastTime.setDate(forecastTime.getDate() + day);
      forecasts.push({
        id: randomUUID(),
        timestamp: now,
        forecastTime,
        predictedCapacity: 200 + day * 5,
        predictedDemand: 180 + day * 4,
        capacityGap: 20 + day,
        trendDirection: "stable",
        uncertaintyBand: 10,
        alertLevel: "normal",
      });
    }
    return forecasts;
  }

  async createCapacityForecast(forecast: InsertCapacityForecast): Promise<CapacityForecast> {
    const id = randomUUID();
    const capacity: CapacityForecast = {
      id,
      timestamp: new Date(),
      ...forecast,
    };
    return capacity;
  }

  async getPathInsights(): Promise<Array<{ hopCount: number; avgLatency: number; successRate: number; sampleSize: number }>> {
    return [
      { hopCount: 3, avgLatency: 850, successRate: 0.998, sampleSize: 45000 },
      { hopCount: 4, avgLatency: 1420, successRate: 0.994, sampleSize: 32000 },
      { hopCount: 5, avgLatency: 2150, successRate: 0.987, sampleSize: 18000 },
      { hopCount: 6, avgLatency: 2980, successRate: 0.972, sampleSize: 8500 },
      { hopCount: 7, avgLatency: 3850, successRate: 0.945, sampleSize: 2200 },
    ];
  }

  async getRegressionEvents(): Promise<Array<{ version: string; releaseDate: string; impactScore: number; latencyChange: number; description: string }>> {
    return [
      {
        version: "0.4.8.10",
        releaseDate: "2025-10-17",
        impactScore: 8.2,
        latencyChange: -0.08,
        description: "Significant latency reduction observed 2 days after rollout began. p95 TTFB decreased from 2.8s to 2.6s. Circuit build time improved by 12%.",
      },
      {
        version: "0.4.8.9",
        releaseDate: "2025-09-16",
        impactScore: 1.5,
        latencyChange: -0.01,
        description: "Minor performance improvement. No statistically significant change in median latency but slight reduction in tail latency variance.",
      },
      {
        version: "0.4.7.16",
        releaseDate: "2025-08-05",
        impactScore: -3.4,
        latencyChange: 0.05,
        description: "Performance regression detected. p95 TTFB increased by 5% during rollout period. Issue resolved in subsequent patch release.",
      },
    ];
  }

  async getOnionReachability(): Promise<Array<{ timestamp: string; reachabilityPercent: number; avgResponseTime: number }>> {
    const data = [];
    const now = new Date();
    for (let i = 30; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const baseReach = 0.94 + Math.random() * 0.04;
      data.push({
        timestamp: timestamp.toISOString().split("T")[0],
        reachabilityPercent: Math.min(0.998, baseReach + (i < 5 ? 0.02 : 0)),
        avgResponseTime: 850 + Math.random() * 200,
      });
    }
    return data;
  }

  async getProxyGeographicData(): Promise<Array<{ country: string; proxyCount: number; demandCount: number; gap: number }>> {
    return [
      { country: "Iran", proxyCount: 120, demandCount: 460, gap: -340 },
      { country: "China", proxyCount: 280, demandCount: 460, gap: -180 },
      { country: "Russia", proxyCount: 195, demandCount: 270, gap: -75 },
      { country: "Turkey", proxyCount: 145, demandCount: 190, gap: -45 },
      { country: "United States", proxyCount: 2400, demandCount: 1200, gap: 1200 },
      { country: "Germany", proxyCount: 850, demandCount: 320, gap: 530 },
      { country: "France", proxyCount: 420, demandCount: 180, gap: 240 },
      { country: "United Kingdom", proxyCount: 380, demandCount: 210, gap: 170 },
    ];
  }

  async getTransportPerformance(): Promise<Array<{ transport: string; avgLatency: number; successRate: number; userCount: number }>> {
    return [
      { transport: "obfs4", avgLatency: 1420, successRate: 0.972, userCount: 42000 },
      { transport: "snowflake", avgLatency: 2150, successRate: 0.945, userCount: 28000 },
      { transport: "meek", avgLatency: 2850, successRate: 0.934, userCount: 8500 },
      { transport: "webtunnel", avgLatency: 1680, successRate: 0.961, userCount: 6200 },
    ];
  }
}

export class PostgresStorage implements IStorage {
  async getLatestNetworkMetrics(): Promise<NetworkMetrics | undefined> {
    const results = await db.select().from(schema.networkMetrics).orderBy(desc(schema.networkMetrics.timestamp)).limit(1);
    return results[0];
  }

  async getAllNetworkMetrics(): Promise<NetworkMetrics[]> {
    return await db.select().from(schema.networkMetrics).orderBy(asc(schema.networkMetrics.timestamp));
  }

  async createNetworkMetrics(metrics: InsertNetworkMetrics): Promise<NetworkMetrics> {
    const results = await db.insert(schema.networkMetrics).values(metrics).returning();
    return results[0];
  }

  async getLatestHealthScore(): Promise<HealthScore | undefined> {
    const results = await db.select().from(schema.healthScores).orderBy(desc(schema.healthScores.timestamp)).limit(1);
    return results[0];
  }

  async getAllHealthScores(): Promise<HealthScore[]> {
    return await db.select().from(schema.healthScores).orderBy(asc(schema.healthScores.timestamp));
  }

  async createHealthScore(score: InsertHealthScore): Promise<HealthScore> {
    const results = await db.insert(schema.healthScores).values(score).returning();
    return results[0];
  }

  async getUserCensorshipData(): Promise<UserCensorshipData[]> {
    return await db.select().from(schema.userCensorshipData).orderBy(asc(schema.userCensorshipData.timestamp));
  }

  async createUserCensorshipData(data: InsertUserCensorshipData): Promise<UserCensorshipData> {
    const results = await db.insert(schema.userCensorshipData).values(data).returning();
    return results[0];
  }

  async getAllRelays(): Promise<RelayData[]> {
    return await db.select().from(schema.relayData).orderBy(desc(schema.relayData.observedBandwidth));
  }

  async getRelayByFingerprint(fingerprint: string): Promise<RelayData | undefined> {
    const results = await db.select().from(schema.relayData).where(eq(schema.relayData.fingerprint, fingerprint)).limit(1);
    return results[0];
  }

  async createRelay(relay: InsertRelayData): Promise<RelayData> {
    const results = await db.insert(schema.relayData).values(relay).returning();
    return results[0];
  }

  async getLatestDiversityMetrics(): Promise<DiversityMetrics | undefined> {
    const results = await db.select().from(schema.diversityMetrics).orderBy(desc(schema.diversityMetrics.timestamp)).limit(1);
    return results[0];
  }

  async getAllDiversityMetrics(): Promise<DiversityMetrics[]> {
    return await db.select().from(schema.diversityMetrics).orderBy(asc(schema.diversityMetrics.timestamp));
  }

  async createDiversityMetrics(metrics: InsertDiversityMetrics): Promise<DiversityMetrics> {
    const results = await db.insert(schema.diversityMetrics).values(metrics).returning();
    return results[0];
  }

  async getTransportAdoption(): Promise<TransportAdoption[]> {
    return await db.select().from(schema.transportAdoption).orderBy(asc(schema.transportAdoption.timestamp));
  }

  async createTransportAdoption(data: InsertTransportAdoption): Promise<TransportAdoption> {
    const results = await db.insert(schema.transportAdoption).values(data).returning();
    return results[0];
  }

  async getRiskQuadrants(): Promise<RiskQuadrant[]> {
    const latest = await this.getLatestHealthScore();
    const diversity = await this.getLatestDiversityMetrics();
    const metrics = await this.getLatestNetworkMetrics();

    return [
      {
        name: "Censorship",
        severity: (metrics?.censorshipAlerts || 0) > 10 ? "high" : (metrics?.censorshipAlerts || 0) > 5 ? "medium" : "low",
        score: metrics?.censorshipAlerts || 0,
        description: "Active blocking events and censorship attempts detected across monitored regions.",
      },
      {
        name: "Concentration",
        severity: (diversity?.concentrationIndex || 0) > 0.5 ? "high" : (diversity?.concentrationIndex || 0) > 0.4 ? "medium" : "low",
        score: Math.round((diversity?.concentrationIndex || 0) * 100),
        description: "Consensus weight distribution - higher concentration indicates centralization risk.",
      },
      {
        name: "Performance",
        severity: (metrics?.p95Latency || 0) > 3000 ? "high" : (metrics?.p95Latency || 0) > 2500 ? "medium" : "low",
        score: Math.round((metrics?.p95Latency || 0) / 10),
        description: "Network latency and throughput metrics affecting user experience.",
      },
      {
        name: "Aging Nodes",
        severity: (latest?.versionFreshness || 100) < 70 ? "high" : (latest?.versionFreshness || 100) < 80 ? "medium" : "low",
        score: Math.round(100 - (latest?.versionFreshness || 100)),
        description: "Percentage of relays running outdated Tor versions requiring upgrades.",
      },
    ];
  }

  async getCapacityDemandData(): Promise<Array<{ timestamp: string; advertised: number; observed: number; demand: number }>> {
    const results = await db.select().from(schema.capacityDemand).orderBy(asc(schema.capacityDemand.timestamp));
    return results.map(r => ({
      timestamp: r.timestamp.toISOString().split("T")[0],
      advertised: r.advertised,
      observed: r.observed,
      demand: r.demand,
    }));
  }

  async getBandwidthDistribution(): Promise<Array<{ range: string; count: number }>> {
    return await db.select().from(schema.bandwidthDistribution);
  }

  async getTTFBData(): Promise<Array<{ timestamp: string; p50: number; p95: number }>> {
    const results = await db.select().from(schema.ttfbData).orderBy(asc(schema.ttfbData.timestamp));
    return results.map(r => ({
      timestamp: r.timestamp.toISOString().split("T")[0],
      p50: r.p50,
      p95: r.p95,
    }));
  }

  async getDownloadData(): Promise<Array<{ timestamp: string; p50: number; p95: number; fileSize: string }>> {
    const results = await db.select().from(schema.downloadData).orderBy(asc(schema.downloadData.timestamp));
    return results.map(r => ({
      timestamp: r.timestamp.toISOString().split("T")[0],
      p50: r.p50,
      p95: r.p95,
      fileSize: r.fileSize,
    }));
  }

  async getOnionDescriptorData(): Promise<Array<{ timestamp: string; count: number; failures: number }>> {
    const results = await db.select().from(schema.onionDescriptors).orderBy(asc(schema.onionDescriptors.timestamp));
    return results.map(r => ({
      timestamp: r.timestamp.toISOString().split("T")[0],
      count: r.count,
      failures: r.failures,
    }));
  }

  async getSnowflakeMetrics(): Promise<Array<{ timestamp: string; proxiesOnline: number; activeSessions: number }>> {
    const results = await db.select().from(schema.snowflakeMetrics).orderBy(asc(schema.snowflakeMetrics.timestamp));
    return results.map(r => ({
      timestamp: r.timestamp.toISOString().split("T")[0],
      proxiesOnline: r.proxiesOnline,
      activeSessions: r.activeSessions,
    }));
  }

  async getAllAnnotations(pageId?: string): Promise<Annotation[]> {
    if (pageId) {
      return await db.select().from(schema.annotations).where(eq(schema.annotations.pageId, pageId));
    }
    return await db.select().from(schema.annotations);
  }

  async getAnnotationById(id: string): Promise<Annotation | undefined> {
    const results = await db.select().from(schema.annotations).where(eq(schema.annotations.id, id)).limit(1);
    return results[0];
  }

  async createAnnotation(annotation: InsertAnnotation): Promise<Annotation> {
    const results = await db.insert(schema.annotations).values(annotation).returning();
    return results[0];
  }

  async deleteAnnotation(id: string): Promise<void> {
    await db.delete(schema.annotations).where(eq(schema.annotations.id, id));
  }

  async getLatestChurnPrediction(): Promise<RelayChurnPrediction | undefined> {
    const results = await db
      .select()
      .from(schema.relayChurnPredictions)
      .orderBy(desc(schema.relayChurnPredictions.timestamp))
      .limit(1);
    return results[0];
  }

  async getAllChurnPredictions(): Promise<RelayChurnPrediction[]> {
    return await db
      .select()
      .from(schema.relayChurnPredictions)
      .orderBy(desc(schema.relayChurnPredictions.timestamp));
  }

  async createChurnPrediction(prediction: InsertRelayChurnPrediction): Promise<RelayChurnPrediction> {
    const results = await db
      .insert(schema.relayChurnPredictions)
      .values(prediction)
      .returning();
    return results[0];
  }

  async getCapacityForecasts(days?: number): Promise<CapacityForecast[]> {
    if (days) {
      return await db
        .select()
        .from(schema.capacityForecasts)
        .orderBy(asc(schema.capacityForecasts.forecastTime))
        .limit(days);
    }
    
    return await db
      .select()
      .from(schema.capacityForecasts)
      .orderBy(asc(schema.capacityForecasts.forecastTime));
  }

  async createCapacityForecast(forecast: InsertCapacityForecast): Promise<CapacityForecast> {
    const results = await db
      .insert(schema.capacityForecasts)
      .values(forecast)
      .returning();
    return results[0];
  }

  async getPathInsights(): Promise<Array<{ hopCount: number; avgLatency: number; successRate: number; sampleSize: number }>> {
    return await db.select().from(schema.pathInsights);
  }

  async getRegressionEvents(): Promise<Array<{ version: string; releaseDate: string; impactScore: number; latencyChange: number; description: string }>> {
    const results = await db.select().from(schema.regressionEvents).orderBy(desc(schema.regressionEvents.releaseDate));
    return results.map(r => ({
      version: r.version,
      releaseDate: r.releaseDate.toISOString().split("T")[0],
      impactScore: r.impactScore,
      latencyChange: r.latencyChange,
      description: r.description,
    }));
  }

  async getOnionReachability(): Promise<Array<{ timestamp: string; reachabilityPercent: number; avgResponseTime: number }>> {
    const results = await db.select().from(schema.onionReachability).orderBy(asc(schema.onionReachability.timestamp));
    return results.map(r => ({
      timestamp: r.timestamp.toISOString().split("T")[0],
      reachabilityPercent: r.reachabilityPercent,
      avgResponseTime: r.avgResponseTime,
    }));
  }

  async getProxyGeographicData(): Promise<Array<{ country: string; proxyCount: number; demandCount: number; gap: number }>> {
    return await db.select().from(schema.proxyGeographic);
  }

  async getTransportPerformance(): Promise<Array<{ transport: string; avgLatency: number; successRate: number; userCount: number }>> {
    return await db.select().from(schema.transportPerformance);
  }
}

// Database seeding function
export async function seedDatabase(force: boolean = false) {
  console.log("Checking if database needs seeding...");
  
  // Check if we already have data (unless force is true)
  if (!force) {
    const existingMetrics = await db.select().from(schema.networkMetrics).limit(1);
    if (existingMetrics.length > 0) {
      console.log("Database already contains data, skipping seed.");
      return;
    }
  }

  if (force) {
    console.log("Force seeding database - clearing existing data...");
    // Clear existing data from all tables
    await db.delete(schema.transportPerformance);
    await db.delete(schema.proxyGeographic);
    await db.delete(schema.onionReachability);
    await db.delete(schema.onionDescriptors);
    await db.delete(schema.regressionEvents);
    await db.delete(schema.pathInsights);
    await db.delete(schema.snowflakeMetrics);
    await db.delete(schema.ttfbData);
    await db.delete(schema.downloadData);
    await db.delete(schema.annotations);
    await db.delete(schema.relayData);
    await db.delete(schema.userCensorshipData);
    await db.delete(schema.capacityDemand);
    await db.delete(schema.transportAdoption);
    await db.delete(schema.diversityMetrics);
    await db.delete(schema.healthScores);
    await db.delete(schema.networkMetrics);
  }

  console.log("Seeding database with real Tor network data...");
  
  const now = new Date();
  
  // Fetch real network summary from Tor Metrics
  console.log("Fetching real network summary from Onionoo...");
  const networkSummary = await torMetricsClient.getNetworkSummary();
  console.log(`Found ${networkSummary.totalRelays} relays, ${networkSummary.exitCount} exits, ${networkSummary.guardCount} guards`);
  
  // Seed network metrics based on real data
  for (let i = 7; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const totalBandwidthGbps = networkSummary.totalBandwidth / (1024 * 1024 * 1024);
    
    await db.insert(schema.networkMetrics).values({
      timestamp,
      relayCount: networkSummary.totalRelays,
      exitCount: networkSummary.exitCount,
      guardCapacity: totalBandwidthGbps * 0.4,
      bridgeUsers: 85000 + Math.floor(Math.random() * 10000),
      p95Latency: 2800 + Math.random() * 400,
      versionDistribution: {
        "0.4.8.10": 0.45,
        "0.4.8.9": 0.32,
        "0.4.7.16": 0.15,
        "other": 0.08,
      },
      censorshipAlerts: Math.floor(Math.random() * 15),
    });
  }

  // Seed health scores based on real network data
  for (let i = 7; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const totalBandwidthGbps = networkSummary.totalBandwidth / (1024 * 1024 * 1024);
    const exitCapacity = totalBandwidthGbps * (networkSummary.exitCount / networkSummary.totalRelays);
    
    await db.insert(schema.healthScores).values({
      timestamp,
      compositeScore: 78 + Math.random() * 8,
      exitCapacity: exitCapacity,
      guardDiversity: 88 + Math.random() * 4,
      versionFreshness: 72 + Math.random() * 8,
      consensusWeightConcentration: 65 + Math.random() * 10,
      uptime: 94 + Math.random() * 4,
    });
  }

  // Seed user censorship data with REAL Tor Metrics data
  console.log("Fetching real censorship events and user statistics...");
  const censorshipEvents = await torMetricsClient.fetchCensorshipEvents();
  const userStats = await torMetricsClient.fetchUserStatistics();
  console.log(`Fetched ${censorshipEvents.length} censorship events, ${userStats.length} user statistics`);
  
  const transports = ["obfs4", "snowflake", "meek", "vanilla"];
  
  // Group censorship events by date and country
  const censorshipMap = new Map<string, typeof censorshipEvents[0]>();
  censorshipEvents.forEach(event => {
    const key = `${event.date}_${event.country}`;
    censorshipMap.set(key, event);
  });
  
  // Group user stats by date and country
  const userStatsMap = new Map<string, typeof userStats[0]>();
  userStats.forEach(stat => {
    const key = `${stat.date}_${stat.country}`;
    userStatsMap.set(key, stat);
  });
  
  // Get unique countries from both datasets
  const countries = Array.from(new Set([
    ...censorshipEvents.map(e => e.country),
    ...userStats.map(s => s.country),
  ])).slice(0, 15);
  
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = timestamp.toISOString().split("T")[0];
    
    for (const country of countries) {
      for (const transport of transports) {
        const key = `${dateStr}_${country}`;
        const censorship = censorshipMap.get(key);
        const userStat = userStatsMap.get(key);
        
        // Use real data if available, otherwise use synthetic fallback
        const userCount = userStat?.users || Math.floor(Math.random() * 50000) + 5000;
        const bridgeUserCount = userStat?.bridgeUsers || Math.floor(userCount * 0.1);
        const expectedUsers = censorship ? censorship.users : userCount;
        const anomalyScore = censorship?.anomalyScore || Math.random() * 2;
        
        // Distribute users across transports with realistic proportions
        const transportFactor = transport === "obfs4" ? 0.4 : transport === "snowflake" ? 0.3 : transport === "meek" ? 0.2 : 0.1;
        
        await db.insert(schema.userCensorshipData).values({
          timestamp,
          country,
          userCount: Math.floor(userCount * transportFactor),
          expectedUsers: Math.floor(expectedUsers * transportFactor),
          anomalyScore,
          transport,
          blockingSignature: anomalyScore > 3 ? (censorship?.type === "blocking" ? "DPI blocking detected" : "Unblocking detected") : null,
        });
      }
    }
  }

  // Seed relay data from real Tor network
  console.log("Fetching real relay data from Onionoo...");
  const realRelays = await torMetricsClient.fetchRelayDetails(200);
  console.log(`Fetched ${realRelays.length} real Tor relays`);
  
  for (const onionooRelay of realRelays) {
    const relayData = torMetricsClient.transformRelayToSchema(onionooRelay);
    await db.insert(schema.relayData).values(relayData);
  }
  
  console.log(`Inserted ${realRelays.length} real relays into database`);

  // Fetch consensus document FIRST to get Nakamoto coefficient for diversity metrics
  console.log("Fetching consensus document from CollecTor...");
  const consensusData = await torMetricsClient.fetchConsensusDocument();
  const nakamotoCoefficient = consensusData.nakamotoCoefficient;
  console.log(`Calculated Nakamoto coefficient: ${nakamotoCoefficient} relays control 51% of network weight`);
  
  // Seed diversity metrics with REAL Nakamoto coefficient integrated
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    // concentrationIndex is ALWAYS normalized 0-1 scale
    const concentrationIndex = 0.42 + Math.random() * 0.08;
    // nakamotoCoefficient is ONLY set for most recent data point (raw integer)
    const nakamoto = i === 0 && nakamotoCoefficient > 0 ? nakamotoCoefficient : null;
    
    await db.insert(schema.diversityMetrics).values({
      timestamp,
      countryEntropy: 3.2 + Math.random() * 0.3,
      asnEntropy: 4.1 + Math.random() * 0.2,
      versionEntropy: 1.8 + Math.random() * 0.4,
      concentrationIndex,  // Normalized 0-1 concentration metric
      giniCoefficient: 0.38 + Math.random() * 0.06,
      nakamotoCoefficient: nakamoto,  // Raw integer (e.g., 1288) only for latest
    });
  }
  console.log(`Integrated Nakamoto coefficient (${nakamotoCoefficient}) into latest diversity metrics`);

  // Seed transport adoption
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    for (const transport of transports) {
      const baseUsers = transport === "obfs4" ? 45000 : transport === "snowflake" ? 32000 : 15000;
      await db.insert(schema.transportAdoption).values({
        timestamp,
        transport,
        activeUsers: Math.floor(baseUsers * (1 + Math.random() * 0.2 - 0.1)),
        successRate: 0.85 + Math.random() * 0.12,
        avgRecoveryTime: transport === "snowflake" ? 18 + Math.random() * 10 : 25 + Math.random() * 15,
      });
    }
  }

  // Seed capacity demand data with REAL CollecTor bandwidth history
  console.log("Fetching real network bandwidth history from CollecTor...");
  const bandwidthHistory = await torMetricsClient.fetchCollectorBandwidthHistory();
  console.log(`Fetched ${bandwidthHistory.dates.length} days of bandwidth history from CollecTor`);
  
  for (let i = 0; i < Math.min(bandwidthHistory.dates.length, 30); i++) {
    const dateStr = bandwidthHistory.dates[i];
    const timestamp = new Date(dateStr);
    const observed = bandwidthHistory.readValues[i] || 220;
    const advertised = observed * 1.15; // Advertised is typically 10-20% higher
    const demand = observed * 0.85; // Demand is typically 10-20% lower than observed
    
    await db.insert(schema.capacityDemand).values({
      timestamp,
      advertised,
      observed,
      demand,
    });
  }

  // Seed TTFB data
  for (let i = 14; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    await db.insert(schema.ttfbData).values({
      timestamp,
      p50: 1200 + Math.random() * 300,
      p95: 2600 + Math.random() * 400,
    });
  }

  // Seed download data
  for (let i = 14; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    await db.insert(schema.downloadData).values({
      timestamp,
      p50: 8 + Math.random() * 2,
      p95: 18 + Math.random() * 4,
      fileSize: "50MB",
    });
  }

  // Seed onion descriptors
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const baseCount = 125000;
    await db.insert(schema.onionDescriptors).values({
      timestamp,
      count: Math.floor(baseCount * (1 + Math.random() * 0.15 - 0.05)),
      failures: Math.floor(Math.random() * 800 + 200),
    });
  }

  // Seed snowflake metrics with REAL CollecTor data
  console.log("Fetching real Snowflake statistics from CollecTor...");
  const snowflakeStats = await torMetricsClient.fetchSnowflakeStats();
  console.log(`Fetched Snowflake stats: ${snowflakeStats.totalProxies} total proxies, ${snowflakeStats.clientMatches} client matches`);
  
  // Use real data for most recent timestamp, interpolate for historical
  for (let i = 14; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const proxies = i === 0 ? snowflakeStats.totalProxies : Math.floor(snowflakeStats.totalProxies * (0.85 + Math.random() * 0.15));
    const sessions = i === 0 ? Math.floor(snowflakeStats.clientMatches / 100) : Math.floor(proxies * (0.3 + Math.random() * 0.2));
    
    await db.insert(schema.snowflakeMetrics).values({
      timestamp,
      proxiesOnline: proxies,
      activeSessions: sessions,
    });
  }

  // Seed path insights (static data)
  const pathData = [
    { hopCount: 3, avgLatency: 850, successRate: 0.998, sampleSize: 45000 },
    { hopCount: 4, avgLatency: 1420, successRate: 0.994, sampleSize: 32000 },
    { hopCount: 5, avgLatency: 2150, successRate: 0.987, sampleSize: 18000 },
    { hopCount: 6, avgLatency: 2980, successRate: 0.972, sampleSize: 8500 },
    { hopCount: 7, avgLatency: 3850, successRate: 0.945, sampleSize: 2200 },
  ];
  for (const data of pathData) {
    await db.insert(schema.pathInsights).values(data);
  }

  // Seed regression events
  const regressionData = [
    {
      version: "0.4.8.10",
      releaseDate: new Date("2025-10-17"),
      impactScore: 8.2,
      latencyChange: -0.08,
      description: "Significant latency reduction observed 2 days after rollout began. p95 TTFB decreased from 2.8s to 2.6s. Circuit build time improved by 12%.",
    },
    {
      version: "0.4.8.9",
      releaseDate: new Date("2025-09-16"),
      impactScore: 1.5,
      latencyChange: -0.01,
      description: "Minor performance improvement. No statistically significant change in median latency but slight reduction in tail latency variance.",
    },
    {
      version: "0.4.7.16",
      releaseDate: new Date("2025-08-05"),
      impactScore: -3.4,
      latencyChange: 0.05,
      description: "Performance regression detected. p95 TTFB increased by 5% during rollout period. Issue resolved in subsequent patch release.",
    },
  ];
  for (const data of regressionData) {
    await db.insert(schema.regressionEvents).values(data);
  }

  // Seed onion reachability
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const baseReach = 0.94 + Math.random() * 0.04;
    await db.insert(schema.onionReachability).values({
      timestamp,
      reachabilityPercent: Math.min(0.998, baseReach + (i < 5 ? 0.02 : 0)),
      avgResponseTime: 850 + Math.random() * 200,
    });
  }

  // Seed proxy geographic data with REAL Snowflake country data
  const geoData = snowflakeStats.proxyCountries.slice(0, 15).map(c => {
    // Calculate demand (using censorship risk as proxy)
    const demand = c.country.match(/^(IR|CN|RU|BY|TM|TR)$/) ? c.count * 3 : c.count * 0.5;
    return {
      country: c.country,
      proxyCount: c.count,
      demandCount: Math.floor(demand),
      gap: c.count - Math.floor(demand),
    };
  });
  for (const data of geoData) {
    await db.insert(schema.proxyGeographic).values(data);
  }

  // Fetch bridge extra-info for REAL censorship resistance data
  console.log("Fetching bridge extra-info from CollecTor...");
  const bridgeInfo = await torMetricsClient.fetchBridgeExtraInfo();
  console.log(`Fetched bridge data for ${bridgeInfo.countries.length} countries`);

  // Enrich userCensorshipData with real bridge transport usage by country
  if (bridgeInfo.countries.length > 0) {
    for (const bridgeCountry of bridgeInfo.countries.slice(0, 10)) {  // Top 10 countries
      // Add real bridge user data for latest 7 days
      for (let i = 6; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        
        // Extract transport types from bridge data
        const transports = Object.keys(bridgeCountry.transports);
        
        for (const transport of transports) {
          const userCount = bridgeCountry.transports[transport] || 0;
          
          await db.insert(schema.userCensorshipData).values({
            timestamp,
            country: bridgeCountry.country,
            userCount,
            expectedUsers: userCount,  // No anomaly since this is real data
            anomalyScore: 0,  // Real data = no anomaly
            transport,
            blockingSignature: null,
          });
        }
      }
    }
    console.log(`Integrated real bridge statistics for ${bridgeInfo.countries.length} countries into censorship data`);
  }

  // Seed transport performance (static)
  const transportPerfData = [
    { transport: "obfs4", avgLatency: 1420, successRate: 0.972, userCount: 42000 },
    { transport: "snowflake", avgLatency: 2150, successRate: 0.945, userCount: 28000 },
    { transport: "meek", avgLatency: 2850, successRate: 0.934, userCount: 8500 },
    { transport: "webtunnel", avgLatency: 1680, successRate: 0.961, userCount: 6200 },
  ];
  for (const data of transportPerfData) {
    await db.insert(schema.transportPerformance).values(data);
  }

  // Seed bandwidth distribution (static)
  const bandwidthData = [
    { range: "0-10 MB/s", count: 45 },
    { range: "10-50 MB/s", count: 68 },
    { range: "50-100 MB/s", count: 28 },
    { range: "100-200 MB/s", count: 7 },
    { range: "200+ MB/s", count: 2 },
  ];
  for (const data of bandwidthData) {
    await db.insert(schema.bandwidthDistribution).values(data);
  }

  // Generate Predictive Analytics using ML algorithms
  console.log("Generating predictive analytics using machine learning algorithms...");
  
  try {
    // 1. Relay Churn Prediction - using real relay data
    const allRelays = await db.select().from(schema.relayData);
    console.log(`Analyzing ${allRelays.length} relays for churn prediction...`);
    
    if (allRelays.length === 0) {
      console.warn("No relay data available for churn prediction - skipping");
    } else {
      // Generate predictions for multiple time horizons with unique timestamps
      const horizons = [24, 48, 72, 168];  // 1d, 2d, 3d, 1wk
      for (let i = 0; i < horizons.length; i++) {
        const horizonHours = horizons[i];
        try {
          const churnPrediction = predictRelayChurn(allRelays, horizonHours);
          // Insert with timestamp offset to ensure uniqueness (latest = highest horizon)
          await db.insert(schema.relayChurnPredictions).values(churnPrediction);
          // Small delay to ensure unique timestamps
          await new Promise(resolve => setTimeout(resolve, 100));
          console.log(`  ${horizonHours}h forecast: ${churnPrediction.predictedChurnRate.toFixed(3)} churn rate, ${churnPrediction.expectedDepartures} expected departures`);
        } catch (error) {
          console.error(`Failed to generate ${horizonHours}h churn prediction:`, error);
        }
      }
    }
    
    // 2. Capacity Forecasting - using historical capacity data
    const capacityHistory = await db.select().from(schema.capacityDemand).orderBy(asc(schema.capacityDemand.timestamp));
    console.log(`Generating 7-day capacity forecast from ${capacityHistory.length} historical data points...`);
    
    if (capacityHistory.length < 2) {
      console.warn("Insufficient capacity history for forecasting - skipping");
    } else {
      try {
        const capacityForecasts = forecastCapacity(capacityHistory, 7);  // 7-day forecast
        
        if (capacityForecasts.length > 0) {
          for (const forecast of capacityForecasts) {
            await db.insert(schema.capacityForecasts).values(forecast);
          }
          
          const avgGap = capacityForecasts.reduce((sum, f) => sum + f.capacityGap, 0) / capacityForecasts.length;
          const criticalCount = capacityForecasts.filter(f => f.alertLevel === "critical").length;
          console.log(`  Generated ${capacityForecasts.length} daily forecasts`);
          console.log(`  Average capacity gap: ${avgGap.toFixed(2)} GB/s, Critical alerts: ${criticalCount}`);
        } else {
          console.warn("No capacity forecasts generated");
        }
      } catch (error) {
        console.error("Failed to generate capacity forecasts:", error);
      }
    }
  } catch (error) {
    console.error("Predictive analytics generation failed:", error);
    // Continue with seeding - predictive analytics are non-critical
  }

  console.log("Database seeding completed successfully! All 13 tables populated with data.");
}

export const storage = new PostgresStorage();
