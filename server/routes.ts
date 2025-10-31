import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Network Metrics
  app.get("/api/network-metrics/latest", async (_req, res) => {
    try {
      const metrics = await storage.getLatestNetworkMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch network metrics" });
    }
  });

  app.get("/api/network-metrics", async (_req, res) => {
    try {
      const metrics = await storage.getAllNetworkMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch network metrics" });
    }
  });

  // Health Score
  app.get("/api/health-score/latest", async (_req, res) => {
    try {
      const score = await storage.getLatestHealthScore();
      res.json(score);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch health score" });
    }
  });

  app.get("/api/health-scores", async (_req, res) => {
    try {
      const scores = await storage.getAllHealthScores();
      res.json(scores);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch health scores" });
    }
  });

  // User & Censorship Data
  app.get("/api/user-censorship-data", async (_req, res) => {
    try {
      const data = await storage.getUserCensorshipData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user censorship data" });
    }
  });

  // Relay Data
  app.get("/api/relays", async (_req, res) => {
    try {
      const relays = await storage.getAllRelays();
      res.json(relays);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch relay data" });
    }
  });

  app.get("/api/relays/:fingerprint", async (req, res) => {
    try {
      const relay = await storage.getRelayByFingerprint(req.params.fingerprint);
      if (!relay) {
        return res.status(404).json({ error: "Relay not found" });
      }
      res.json(relay);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch relay" });
    }
  });

  // Diversity Metrics
  app.get("/api/diversity-metrics/latest", async (_req, res) => {
    try {
      const metrics = await storage.getLatestDiversityMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch diversity metrics" });
    }
  });

  app.get("/api/diversity-metrics", async (_req, res) => {
    try {
      const metrics = await storage.getAllDiversityMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch diversity metrics" });
    }
  });

  // Transport Adoption
  app.get("/api/transport-adoption", async (_req, res) => {
    try {
      const data = await storage.getTransportAdoption();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transport adoption data" });
    }
  });

  // Risk Quadrants
  app.get("/api/risk-quadrants", async (_req, res) => {
    try {
      const quadrants = await storage.getRiskQuadrants();
      res.json(quadrants);
    } catch (error) {
      res.status(500).json({ error: "Failed to compute risk quadrants" });
    }
  });

  // Capacity vs Demand
  app.get("/api/capacity-demand", async (_req, res) => {
    try {
      const data = await storage.getCapacityDemandData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch capacity demand data" });
    }
  });

  // Bandwidth Distribution
  app.get("/api/bandwidth-distribution", async (_req, res) => {
    try {
      const data = await storage.getBandwidthDistribution();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bandwidth distribution" });
    }
  });

  // Performance Data
  app.get("/api/performance/ttfb", async (_req, res) => {
    try {
      const data = await storage.getTTFBData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch TTFB data" });
    }
  });

  app.get("/api/performance/download", async (_req, res) => {
    try {
      const data = await storage.getDownloadData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch download data" });
    }
  });

  // Onion Services
  app.get("/api/onion-descriptors", async (_req, res) => {
    try {
      const data = await storage.getOnionDescriptorData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch onion descriptor data" });
    }
  });

  // Snowflake
  app.get("/api/snowflake-metrics", async (_req, res) => {
    try {
      const data = await storage.getSnowflakeMetrics();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch snowflake metrics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
