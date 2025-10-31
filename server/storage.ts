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
} from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private networkMetrics: Map<string, NetworkMetrics>;
  private healthScores: Map<string, HealthScore>;
  private userCensorshipData: Map<string, UserCensorshipData>;
  private relayData: Map<string, RelayData>;
  private diversityMetrics: Map<string, DiversityMetrics>;
  private transportAdoption: Map<string, TransportAdoption>;

  constructor() {
    this.networkMetrics = new Map();
    this.healthScores = new Map();
    this.userCensorshipData = new Map();
    this.relayData = new Map();
    this.diversityMetrics = new Map();
    this.transportAdoption = new Map();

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
    const newData: UserCensorshipData = { ...data, id, timestamp: new Date() };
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
    const newRelay: RelayData = { ...relay, id };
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
    const newMetrics: DiversityMetrics = { ...metrics, id, timestamp: new Date() };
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
    const newData: TransportAdoption = { ...data, id, timestamp: new Date() };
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
}

export const storage = new MemStorage();
