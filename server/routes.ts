import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, seedDatabase } from "./storage";
import { insertAnnotationSchema } from "@shared/schema";

// Sync status tracking for async database seeding
interface SyncStatus {
  status: 'idle' | 'running' | 'completed' | 'failed';
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  progress?: string;
}

let syncStatus: SyncStatus = { status: 'idle' };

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

  // Annotations
  app.get("/api/annotations", async (req, res) => {
    try {
      const pageId = req.query.pageId as string | undefined;
      const annotations = await storage.getAllAnnotations(pageId);
      res.json(annotations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch annotations" });
    }
  });

  app.get("/api/annotations/:id", async (req, res) => {
    try {
      const annotation = await storage.getAnnotationById(req.params.id);
      if (!annotation) {
        return res.status(404).json({ error: "Annotation not found" });
      }
      res.json(annotation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch annotation" });
    }
  });

  app.post("/api/annotations", async (req, res) => {
    try {
      const validation = insertAnnotationSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid annotation data", details: validation.error });
      }
      const annotation = await storage.createAnnotation(validation.data);
      res.status(201).json(annotation);
    } catch (error) {
      res.status(500).json({ error: "Failed to create annotation" });
    }
  });

  app.delete("/api/annotations/:id", async (req, res) => {
    try {
      await storage.deleteAnnotation(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete annotation" });
    }
  });

  // Path Insights
  app.get("/api/performance/path-insights", async (_req, res) => {
    try {
      const data = await storage.getPathInsights();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch path insights" });
    }
  });

  // Regression Events
  app.get("/api/performance/regressions", async (_req, res) => {
    try {
      const data = await storage.getRegressionEvents();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch regression events" });
    }
  });

  // Onion Services - Reachability
  app.get("/api/onion-reachability", async (_req, res) => {
    try {
      const data = await storage.getOnionReachability();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch onion reachability" });
    }
  });

  // Snowflake - Proxy Geographic Data
  app.get("/api/proxy-geographic", async (_req, res) => {
    try {
      const data = await storage.getProxyGeographicData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proxy geographic data" });
    }
  });

  // Transport Performance
  app.get("/api/transport-performance", async (_req, res) => {
    try {
      const data = await storage.getTransportPerformance();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transport performance" });
    }
  });

  // Predictive Analytics - Relay Churn
  app.get("/api/predictions/churn/latest", async (_req, res) => {
    try {
      const prediction = await storage.getLatestChurnPrediction();
      res.json(prediction);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch churn prediction" });
    }
  });

  app.get("/api/predictions/churn", async (_req, res) => {
    try {
      const predictions = await storage.getAllChurnPredictions();
      res.json(predictions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch churn predictions" });
    }
  });

  // Predictive Analytics - Capacity Forecasts
  app.get("/api/predictions/capacity", async (req, res) => {
    try {
      const days = req.query.days ? parseInt(req.query.days as string) : undefined;
      const forecasts = await storage.getCapacityForecasts(days);
      res.json(forecasts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch capacity forecasts" });
    }
  });

  // ============================================
  // ADVANCED ANALYTICS ROUTES
  // ============================================

  // Network Resilience - Score
  app.get("/api/resilience/score/latest", async (_req, res) => {
    try {
      const score = await storage.getLatestResilienceScore();
      res.json(score);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resilience score" });
    }
  });

  // Network Resilience - Sankey Flow Data
  app.get("/api/resilience/sankey", async (_req, res) => {
    try {
      const data = await storage.getSankeyData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sankey data" });
    }
  });

  // Network Resilience - Top AS Providers
  app.get("/api/resilience/top-as", async (_req, res) => {
    try {
      const data = await storage.getTopAsProviders();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch top AS providers" });
    }
  });

  // Network Resilience - Top Countries
  app.get("/api/resilience/top-countries", async (_req, res) => {
    try {
      const data = await storage.getTopCountries();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch top countries" });
    }
  });

  // Operator Families
  app.get("/api/operator-families", async (_req, res) => {
    try {
      const families = await storage.getOperatorFamilies();
      res.json(families);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch operator families" });
    }
  });

  // Operator Families - Concentration Metrics
  app.get("/api/operator-families/concentration", async (_req, res) => {
    try {
      const metrics = await storage.getFamilyConcentrationMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch concentration metrics" });
    }
  });

  // Sybil Detection - Clusters
  app.get("/api/sybil/clusters", async (_req, res) => {
    try {
      const clusters = await storage.getSybilClusters();
      res.json(clusters);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sybil clusters" });
    }
  });

  // Sybil Detection - Correlation Matrix
  app.get("/api/sybil/correlations", async (_req, res) => {
    try {
      const correlations = await storage.getRelayCorrelations();
      res.json(correlations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch relay correlations" });
    }
  });

  // Exit Capacity Analysis
  app.get("/api/exit-capacity", async (_req, res) => {
    try {
      const data = await storage.getExitCapacity();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exit capacity" });
    }
  });

  // Censorship Events
  app.get("/api/censorship-events", async (_req, res) => {
    try {
      const events = await storage.getCensorshipEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch censorship events" });
    }
  });

  // Guard Stability
  app.get("/api/guard-stability", async (_req, res) => {
    try {
      const data = await storage.getGuardStability();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch guard stability" });
    }
  });

  // Survival Curve Data
  app.get("/api/survival-curve", async (_req, res) => {
    try {
      const data = await storage.getSurvivalCurveData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch survival curve data" });
    }
  });

  // Admin: Force Database Seeding (async to avoid timeout)
  app.post("/api/admin/seed-database", async (_req, res) => {
    // If already running, return current status
    if (syncStatus.status === 'running') {
      return res.status(409).json({ 
        status: 'running',
        message: "Database sync already in progress",
        startedAt: syncStatus.startedAt
      });
    }

    // Start async seeding process
    syncStatus = { 
      status: 'running', 
      startedAt: new Date(),
      progress: 'Starting database sync...'
    };
    
    console.log("Force seeding database via admin endpoint (async)...");
    
    // Return immediately with 202 Accepted
    res.status(202).json({ 
      status: 'running',
      message: "Database sync started. Poll /api/admin/sync-status for progress.",
      startedAt: syncStatus.startedAt
    });

    // Run seeding in background
    try {
      await seedDatabase(true);
      syncStatus = {
        status: 'completed',
        startedAt: syncStatus.startedAt,
        completedAt: new Date(),
        progress: 'Database seeded successfully with real Tor network data.'
      };
      console.log("Database seeding completed successfully");
    } catch (error) {
      console.error("Database seeding failed:", error);
      syncStatus = {
        status: 'failed',
        startedAt: syncStatus.startedAt,
        completedAt: new Date(),
        error: error instanceof Error ? error.message : String(error)
      };
    }
  });

  // Admin: Check sync status
  app.get("/api/admin/sync-status", (_req, res) => {
    res.json(syncStatus);
  });

  const httpServer = createServer(app);
  return httpServer;
}
