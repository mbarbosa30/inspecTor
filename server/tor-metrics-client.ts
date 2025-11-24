import type {
  RelayData,
  NetworkMetrics,
  UserCensorshipData,
  TransportAdoption,
} from "@shared/schema";

const ONIONOO_BASE_URL = "https://onionoo.torproject.org";

interface OnionooRelay {
  nickname: string;
  fingerprint: string;
  or_addresses: string[];
  running: boolean;
  flags?: string[];
  country?: string;
  as_number?: string;
  consensus_weight?: number;
  observed_bandwidth?: number;
  advertised_bandwidth?: number;
  exit_policy_summary?: {
    accept?: string[];
    reject?: string[];
  };
  contact?: string;
  platform?: string;
  version?: string;
  last_seen?: string;
  first_seen?: string;
  effective_family?: string[];
}

interface OnionooDetailsResponse {
  version: string;
  relays_published?: string;
  relays: OnionooRelay[];
  bridges_published?: string;
  bridges?: any[];
}

interface OnionooBandwidthRelay {
  fingerprint: string;
  write_history?: {
    "3_days"?: TimeSeriesData;
    "1_week"?: TimeSeriesData;
  };
  read_history?: {
    "3_days"?: TimeSeriesData;
    "1_week"?: TimeSeriesData;
  };
}

interface TimeSeriesData {
  first: string;
  last: string;
  interval: number;
  factor: number;
  count: number;
  values: (number | null)[];
}

interface OnionooBandwidthResponse {
  relays: OnionooBandwidthRelay[];
}

interface OnionooClientsRelay {
  fingerprint: string;
  average_clients?: {
    "1_week"?: TimeSeriesData;
  };
}

interface OnionooClientsResponse {
  bridges: OnionooClientsRelay[];
}

export class TorMetricsClient {
  private baseUrl: string;

  constructor(baseUrl: string = ONIONOO_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async fetchRelayDetails(limit: number = 100): Promise<OnionooRelay[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/details?type=relay&running=true&limit=${limit}`,
        {
          headers: {
            "Accept-Encoding": "gzip",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Onionoo API error: ${response.statusText}`);
      }

      const data: OnionooDetailsResponse = await response.json();
      return data.relays || [];
    } catch (error) {
      console.error("Error fetching relay details:", error);
      return [];
    }
  }

  async fetchBandwidthData(fingerprints: string[]): Promise<OnionooBandwidthRelay[]> {
    if (fingerprints.length === 0) return [];

    try {
      const lookupParam = fingerprints.slice(0, 10).join(",");
      const response = await fetch(
        `${this.baseUrl}/bandwidth?lookup=${lookupParam}`,
        {
          headers: {
            "Accept-Encoding": "gzip",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Onionoo API error: ${response.statusText}`);
      }

      const data: OnionooBandwidthResponse = await response.json();
      return data.relays || [];
    } catch (error) {
      console.error("Error fetching bandwidth data:", error);
      return [];
    }
  }

  async fetchBridgeClients(): Promise<OnionooClientsRelay[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/clients?type=bridge`,
        {
          headers: {
            "Accept-Encoding": "gzip",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Onionoo API error: ${response.statusText}`);
      }

      const data: OnionooClientsResponse = await response.json();
      return data.bridges || [];
    } catch (error) {
      console.error("Error fetching bridge clients:", error);
      return [];
    }
  }

  transformRelayToSchema(relay: OnionooRelay): Omit<RelayData, "id"> {
    const BYTES_TO_MBPS = 1024 * 1024;
    
    return {
      fingerprint: relay.fingerprint,
      nickname: relay.nickname,
      role: this.determineRelayRole(relay.flags || []),
      country: relay.country || "unknown",
      asn: relay.as_number || "unknown",
      observedBandwidth: (relay.observed_bandwidth || 0) / BYTES_TO_MBPS,
      advertisedBandwidth: (relay.advertised_bandwidth || 0) / BYTES_TO_MBPS,
      family: relay.effective_family?.join(",") || null,
      contact: relay.contact || null,
      version: relay.version || "unknown",
      uptime: this.calculateUptime(relay.first_seen, relay.last_seen),
      lastSeen: relay.last_seen ? new Date(relay.last_seen) : new Date(),
    };
  }

  private determineRelayRole(flags: string[]): string {
    if (flags.includes("Exit")) return "exit";
    if (flags.includes("Guard")) return "guard";
    return "middle";
  }

  private calculateUptime(firstSeen?: string, lastSeen?: string): number {
    if (!firstSeen || !lastSeen) return 0;
    
    const first = new Date(firstSeen).getTime();
    const last = new Date(lastSeen).getTime();
    const uptimeMs = last - first;
    
    return Math.floor(uptimeMs / (1000 * 60 * 60 * 24));
  }

  async getNetworkSummary(): Promise<{
    totalRelays: number;
    totalBandwidth: number;
    exitCount: number;
    guardCount: number;
  }> {
    // Fetch ALL running relays from the Tor network (no limit)
    const relays = await this.fetchRelayDetails(10000);
    
    const exitCount = relays.filter(r => r.flags?.includes("Exit")).length;
    const guardCount = relays.filter(r => r.flags?.includes("Guard")).length;
    const totalBandwidth = relays.reduce((sum, r) => sum + (r.observed_bandwidth || 0), 0);

    return {
      totalRelays: relays.length,
      totalBandwidth,
      exitCount,
      guardCount,
    };
  }
}

export const torMetricsClient = new TorMetricsClient();
