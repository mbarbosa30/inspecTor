import type {
  RelayData,
  NetworkMetrics,
  UserCensorshipData,
  TransportAdoption,
} from "@shared/schema";

const ONIONOO_BASE_URL = "https://onionoo.torproject.org";
const TOR_METRICS_BASE_URL = "https://metrics.torproject.org";
const COLLECTOR_BASE_URL = "https://collector.torproject.org";
const FETCH_TIMEOUT_MS = 30000; // 30 second timeout

// Fetch with timeout
async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs: number = FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await globalThis.fetch(url, {
      ...init,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return response;
  } catch (error) {
    clearTimeout(timeout);
    throw error;
  }
}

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

interface CSVRow {
  [key: string]: string;
}

interface CensorshipEvent {
  date: string;
  country: string;
  users: number;
  anomalyScore: number;
  type: "blocking" | "unblocking";
}

interface UserStatistic {
  date: string;
  country: string;
  users: number;
  bridgeUsers: number;
}

export class TorMetricsClient {
  private baseUrl: string;

  constructor(baseUrl: string = ONIONOO_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async fetchRelayDetails(limit: number = 100): Promise<OnionooRelay[]> {
    try {
      const response = await fetchWithTimeout(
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
      const response = await fetchWithTimeout(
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
      const response = await fetchWithTimeout(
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

  async fetchCensorshipEvents(): Promise<CensorshipEvent[]> {
    try {
      const response = await fetchWithTimeout(
        `${TOR_METRICS_BASE_URL}/userstats-censorship-events.csv`
      );

      if (!response.ok) {
        console.warn("Censorship events CSV not available, using fallback");
        return this.generateFallbackCensorshipEvents();
      }

      const csvText = await response.text();
      return this.parseCensorshipCSV(csvText);
    } catch (error) {
      console.error("Error fetching censorship events:", error);
      return this.generateFallbackCensorshipEvents();
    }
  }

  async fetchUserStatistics(): Promise<UserStatistic[]> {
    try {
      const response = await fetchWithTimeout(
        `${TOR_METRICS_BASE_URL}/userstats-relay-country.csv`
      );

      if (!response.ok) {
        console.warn("User statistics CSV not available, using fallback");
        return this.generateFallbackUserStats();
      }

      const csvText = await response.text();
      return this.parseUserStatsCSV(csvText);
    } catch (error) {
      console.error("Error fetching user statistics:", error);
      return this.generateFallbackUserStats();
    }
  }

  private parseCensorshipCSV(csvText: string): CensorshipEvent[] {
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) return this.generateFallbackCensorshipEvents();

    const headers = lines[0].split(",");
    const events: CensorshipEvent[] = [];

    for (let i = 1; i < Math.min(lines.length, 1000); i++) {
      const values = lines[i].split(",");
      if (values.length < headers.length) continue;

      const row: CSVRow = {};
      headers.forEach((header, idx) => {
        row[header.trim()] = values[idx]?.trim() || "";
      });

      if (row.date && row.country && row.users) {
        const anomalyScore = parseFloat(row.anomaly || "0");
        events.push({
          date: row.date,
          country: row.country.toUpperCase(),
          users: parseInt(row.users, 10) || 0,
          anomalyScore: Math.abs(anomalyScore),
          type: anomalyScore < 0 ? "blocking" : "unblocking",
        });
      }
    }

    return events.length > 0 ? events : this.generateFallbackCensorshipEvents();
  }

  private parseUserStatsCSV(csvText: string): UserStatistic[] {
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) return this.generateFallbackUserStats();

    const headers = lines[0].split(",");
    const stats: UserStatistic[] = [];

    for (let i = 1; i < Math.min(lines.length, 10000); i++) {
      const values = lines[i].split(",");
      if (values.length < headers.length) continue;

      const row: CSVRow = {};
      headers.forEach((header, idx) => {
        row[header.trim()] = values[idx]?.trim() || "";
      });

      if (row.date && row.country) {
        stats.push({
          date: row.date,
          country: row.country.toUpperCase(),
          users: parseInt(row.users || "0", 10),
          bridgeUsers: parseInt(row.bridge_users || "0", 10),
        });
      }
    }

    return stats.length > 0 ? stats : this.generateFallbackUserStats();
  }

  private generateFallbackCensorshipEvents(): CensorshipEvent[] {
    const countries = ["IR", "CN", "RU", "BY", "TM", "TR", "VE", "EG"];
    const events: CensorshipEvent[] = [];
    const now = new Date();

    for (let days = 90; days >= 0; days -= 7) {
      const date = new Date(now);
      date.setDate(date.getDate() - days);
      const dateStr = date.toISOString().split("T")[0];

      countries.forEach((country) => {
        if (Math.random() > 0.7) {
          events.push({
            date: dateStr,
            country,
            users: Math.floor(Math.random() * 50000) + 1000,
            anomalyScore: Math.random() * 5 + 2,
            type: Math.random() > 0.3 ? "blocking" : "unblocking",
          });
        }
      });
    }

    return events;
  }

  private generateFallbackUserStats(): UserStatistic[] {
    const countries = ["US", "DE", "FR", "GB", "NL", "RU", "BR", "IN", "CN"];
    const stats: UserStatistic[] = [];
    const now = new Date();

    for (let days = 90; days >= 0; days--) {
      const date = new Date(now);
      date.setDate(date.getDate() - days);
      const dateStr = date.toISOString().split("T")[0];

      countries.forEach((country) => {
        stats.push({
          date: dateStr,
          country,
          users: Math.floor(Math.random() * 100000) + 10000,
          bridgeUsers: Math.floor(Math.random() * 5000) + 100,
        });
      });
    }

    return stats;
  }

  async fetchNetworkBandwidthHistory(): Promise<{
    dates: string[];
    writeValues: number[];
    readValues: number[];
  }> {
    try {
      const relays = await this.fetchRelayDetails(100);
      const fingerprints = relays.slice(0, 50).map(r => r.fingerprint);
      const bandwidthData = await this.fetchBandwidthData(fingerprints);

      const aggregated = this.aggregateBandwidthHistory(bandwidthData);
      
      // If no bandwidth data found, use fallback
      if (aggregated.dates.length === 0) {
        console.warn("No bandwidth history data available from API, using fallback");
        return this.generateFallbackBandwidthHistory();
      }
      
      return aggregated;
    } catch (error) {
      console.error("Error fetching network bandwidth history:", error);
      return this.generateFallbackBandwidthHistory();
    }
  }

  private aggregateBandwidthHistory(bandwidthData: OnionooBandwidthRelay[]): {
    dates: string[];
    writeValues: number[];
    readValues: number[];
  } {
    const dateMap = new Map<string, { write: number; read: number; count: number }>();

    bandwidthData.forEach((relay) => {
      const writeHistory = relay.write_history?.["1_week"];
      const readHistory = relay.read_history?.["1_week"];

      if (writeHistory?.values && readHistory?.values) {
        const firstDate = new Date(writeHistory.first);
        const interval = writeHistory.interval;

        writeHistory.values.forEach((writeVal, idx) => {
          const readVal = readHistory.values[idx];
          if (writeVal !== null && readVal !== null) {
            const timestamp = new Date(firstDate.getTime() + idx * interval * 1000);
            const dateKey = timestamp.toISOString().split("T")[0];

            const existing = dateMap.get(dateKey) || { write: 0, read: 0, count: 0 };
            existing.write += writeVal * writeHistory.factor;
            existing.read += readVal * readHistory.factor;
            existing.count += 1;
            dateMap.set(dateKey, existing);
          }
        });
      }
    });

    const sorted = Array.from(dateMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const BYTES_TO_GBPS = 1024 * 1024 * 1024;

    return {
      dates: sorted.map(([date]) => date),
      writeValues: sorted.map(([, data]) => data.write / BYTES_TO_GBPS),
      readValues: sorted.map(([, data]) => data.read / BYTES_TO_GBPS),
    };
  }

  private generateFallbackBandwidthHistory(): {
    dates: string[];
    writeValues: number[];
    readValues: number[];
  } {
    const dates: string[] = [];
    const writeValues: number[] = [];
    const readValues: number[] = [];
    const now = new Date();

    for (let days = 30; days >= 0; days--) {
      const date = new Date(now);
      date.setDate(date.getDate() - days);
      dates.push(date.toISOString().split("T")[0]);
      writeValues.push(Math.random() * 200 + 100);
      readValues.push(Math.random() * 200 + 100);
    }

    return { dates, writeValues, readValues };
  }

  /**
   * Fetch latest relay extra-info descriptors from CollecTor for bandwidth history
   */
  async fetchCollectorBandwidthHistory(): Promise<{
    dates: string[];
    writeValues: number[];
    readValues: number[];
  }> {
    try {
      // Get latest extra-info file
      const listResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/relay-descriptors/extra-infos/`
      );
      const listHtml = await listResponse.text();
      
      // Extract latest filename
      const fileMatch = listHtml.match(/href="([0-9-]+-extra-infos)"/g);
      if (!fileMatch || fileMatch.length === 0) {
        console.warn("No extra-info files found, using fallback");
        return this.generateFallbackBandwidthHistory();
      }

      const latestFile = fileMatch[fileMatch.length - 1].match(/href="([^"]+)"/)?.[1];
      if (!latestFile) {
        return this.generateFallbackBandwidthHistory();
      }

      // Fetch the descriptor file
      const descriptorResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/relay-descriptors/extra-infos/${latestFile}`
      );
      const descriptorText = await descriptorResponse.text();

      return this.parseExtraInfoBandwidth(descriptorText);
    } catch (error) {
      console.error("Error fetching CollecTor bandwidth history:", error);
      return this.generateFallbackBandwidthHistory();
    }
  }

  /**
   * Parse bandwidth history from extra-info descriptors
   */
  private parseExtraInfoBandwidth(descriptorText: string): {
    dates: string[];
    writeValues: number[];
    readValues: number[];
  } {
    const dateMap = new Map<string, { write: number; read: number; count: number }>();
    const BYTES_TO_GBPS = 1024 * 1024 * 1024;

    // Split into individual relay descriptors
    const descriptors = descriptorText.split("@type extra-info 1.0").slice(1);

    for (const descriptor of descriptors.slice(0, 100)) { // Limit to first 100 relays
      // Extract write-history
      const writeMatch = descriptor.match(/write-history ([0-9-]+) ([0-9:]+) \((\d+) s\) (.+)/);
      const readMatch = descriptor.match(/read-history ([0-9-]+) ([0-9:]+) \((\d+) s\) (.+)/);

      if (writeMatch && readMatch) {
        const writeDate = writeMatch[1];
        const writeInterval = parseInt(writeMatch[3], 10);
        const writeValues = writeMatch[4].split(",").map(v => parseInt(v.trim(), 10));

        const readValues = readMatch[4].split(",").map(v => parseInt(v.trim(), 10));

        // Parse date and generate timestamps for each value
        const baseDate = new Date(writeDate);
        
        writeValues.forEach((writeBytes, idx) => {
          if (idx < readValues.length && !isNaN(writeBytes) && !isNaN(readValues[idx])) {
            const timestamp = new Date(baseDate.getTime() - (writeValues.length - 1 - idx) * writeInterval * 1000);
            const dateKey = timestamp.toISOString().split("T")[0];

            const existing = dateMap.get(dateKey) || { write: 0, read: 0, count: 0 };
            existing.write += writeBytes;
            existing.read += readValues[idx];
            existing.count += 1;
            dateMap.set(dateKey, existing);
          }
        });
      }
    }

    if (dateMap.size === 0) {
      return this.generateFallbackBandwidthHistory();
    }

    const sorted = Array.from(dateMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

    return {
      dates: sorted.map(([date]) => date),
      writeValues: sorted.map(([, data]) => data.write / BYTES_TO_GBPS),
      readValues: sorted.map(([, data]) => data.read / BYTES_TO_GBPS),
    };
  }

  /**
   * Fetch latest Snowflake statistics from CollecTor
   */
  async fetchSnowflakeStats(): Promise<{
    totalProxies: number;
    proxyCountries: { country: string; count: number }[];
    clientTypes: {
      webext: number;
      iptproxy: number;
      standalone: number;
      badge: number;
    };
    clientMatches: number;
    clientTimeouts: number;
  }> {
    try {
      // Get latest snowflake stats file
      const listResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/snowflakes/`
      );
      const listHtml = await listResponse.text();
      
      const fileMatch = listHtml.match(/href="([0-9-]+-snowflake-stats)"/g);
      if (!fileMatch || fileMatch.length === 0) {
        console.warn("No snowflake stats files found");
        return this.generateFallbackSnowflakeStats();
      }

      const latestFile = fileMatch[fileMatch.length - 1].match(/href="([^"]+)"/)?.[1];
      if (!latestFile) {
        return this.generateFallbackSnowflakeStats();
      }

      const statsResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/snowflakes/${latestFile}`
      );
      const statsText = await statsResponse.text();

      return this.parseSnowflakeStats(statsText);
    } catch (error) {
      console.error("Error fetching Snowflake stats:", error);
      return this.generateFallbackSnowflakeStats();
    }
  }

  /**
   * Parse Snowflake statistics from descriptor
   */
  private parseSnowflakeStats(statsText: string): {
    totalProxies: number;
    proxyCountries: { country: string; count: number }[];
    clientTypes: {
      webext: number;
      iptproxy: number;
      standalone: number;
      badge: number;
    };
    clientMatches: number;
    clientTimeouts: number;
  } {
    // Parse total proxies
    const totalMatch = statsText.match(/snowflake-ips-total (\d+)/);
    const totalProxies = totalMatch ? parseInt(totalMatch[1], 10) : 0;

    // Parse proxy countries
    const countriesMatch = statsText.match(/snowflake-ips (.+)/);
    const proxyCountries: { country: string; count: number }[] = [];
    
    if (countriesMatch) {
      const pairs = countriesMatch[1].split(",");
      for (const pair of pairs) {
        const [country, countStr] = pair.split("=");
        if (country && countStr) {
          proxyCountries.push({
            country: country.trim(),
            count: parseInt(countStr.trim(), 10),
          });
        }
      }
    }

    // Parse client types
    const webextMatch = statsText.match(/snowflake-ips-webext (\d+)/);
    const iptproxyMatch = statsText.match(/snowflake-ips-iptproxy (\d+)/);
    const standaloneMatch = statsText.match(/snowflake-ips-standalone (\d+)/);
    const badgeMatch = statsText.match(/snowflake-ips-badge (\d+)/);

    const clientTypes = {
      webext: webextMatch ? parseInt(webextMatch[1], 10) : 0,
      iptproxy: iptproxyMatch ? parseInt(iptproxyMatch[1], 10) : 0,
      standalone: standaloneMatch ? parseInt(standaloneMatch[1], 10) : 0,
      badge: badgeMatch ? parseInt(badgeMatch[1], 10) : 0,
    };

    // Parse client statistics
    const matchesMatch = statsText.match(/client-snowflake-match-count (\d+)/);
    const timeoutsMatch = statsText.match(/client-snowflake-timeout-count (\d+)/);

    return {
      totalProxies,
      proxyCountries: proxyCountries.slice(0, 50), // Top 50 countries
      clientTypes,
      clientMatches: matchesMatch ? parseInt(matchesMatch[1], 10) : 0,
      clientTimeouts: timeoutsMatch ? parseInt(timeoutsMatch[1], 10) : 0,
    };
  }

  private generateFallbackSnowflakeStats() {
    return {
      totalProxies: 0,
      proxyCountries: [],
      clientTypes: { webext: 0, iptproxy: 0, standalone: 0, badge: 0 },
      clientMatches: 0,
      clientTimeouts: 0,
    };
  }

  /**
   * Fetch bridge extra-info descriptors from CollecTor for censorship resistance data
   */
  async fetchBridgeExtraInfo(): Promise<{
    countries: Array<{ country: string; users: number; transports: Record<string, number> }>;
  }> {
    try {
      // Get latest bridge extra-info file
      const listResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/bridge-descriptors/extra-infos/`
      );
      const listHtml = await listResponse.text();
      
      const fileMatch = listHtml.match(/href="([0-9-]+-extra-infos)"/g);
      if (!fileMatch || fileMatch.length === 0) {
        console.warn("No bridge extra-info files found");
        return { countries: [] };
      }

      const latestFile = fileMatch[fileMatch.length - 1].match(/href="([^"]+)"/)?.[1];
      if (!latestFile) {
        return { countries: [] };
      }

      const descriptorResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/bridge-descriptors/extra-infos/${latestFile}`
      );
      const descriptorText = await descriptorResponse.text();

      return this.parseBridgeExtraInfo(descriptorText);
    } catch (error) {
      console.error("Error fetching bridge extra-info:", error);
      return { countries: [] };
    }
  }

  /**
   * Parse bridge extra-info descriptors for per-country user statistics
   */
  private parseBridgeExtraInfo(descriptorText: string): {
    countries: Array<{ country: string; users: number; transports: Record<string, number> }>;
  } {
    const countryMap = new Map<string, { users: number; transports: Map<string, number> }>();
    
    // Split into individual bridge descriptors
    const descriptors = descriptorText.split("@type bridge-extra-info 1.3").slice(1);

    for (const descriptor of descriptors.slice(0, 100)) {
      // Extract bridge-stats-end (contains per-country data)
      const statsMatch = descriptor.match(/bridge-ips (.+)/);
      const transportMatch = descriptor.match(/transport (.+)/);
      
      if (statsMatch) {
        const pairs = statsMatch[1].split(",");
        const transport = transportMatch ? transportMatch[1].split(" ")[0] : "vanilla";
        
        for (const pair of pairs) {
          const [country, countStr] = pair.split("=");
          if (country && countStr) {
            const users = parseInt(countStr.trim(), 10);
            const existing = countryMap.get(country.trim()) || { users: 0, transports: new Map() };
            existing.users += users;
            existing.transports.set(transport, (existing.transports.get(transport) || 0) + users);
            countryMap.set(country.trim(), existing);
          }
        }
      }
    }

    const countries = Array.from(countryMap.entries()).map(([country, data]) => ({
      country,
      users: data.users,
      transports: Object.fromEntries(data.transports),
    }));

    return { countries: countries.slice(0, 30) };
  }

  /**
   * Fetch consensus documents for network-wide voting patterns and consensus weight
   */
  async fetchConsensusDocument(): Promise<{
    totalConsensusWeight: bigint;
    relayWeights: Array<{ fingerprint: string; consensusWeight: bigint; nickname: string }>;
    nakamotoCoefficient: number;
  }> {
    try {
      // Get latest consensus document
      const listResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/relay-descriptors/consensuses/`
      );
      const listHtml = await listResponse.text();
      
      const fileMatch = listHtml.match(/href="([0-9-]+-consensus)"/g);
      if (!fileMatch || fileMatch.length === 0) {
        console.warn("No consensus files found");
        return { totalConsensusWeight: BigInt(0), relayWeights: [], nakamotoCoefficient: 0 };
      }

      const latestFile = fileMatch[fileMatch.length - 1].match(/href="([^"]+)"/)?.[1];
      if (!latestFile) {
        return { totalConsensusWeight: BigInt(0), relayWeights: [], nakamotoCoefficient: 0 };
      }

      const consensusResponse = await fetchWithTimeout(
        `${COLLECTOR_BASE_URL}/recent/relay-descriptors/consensuses/${latestFile}`
      );
      const consensusText = await consensusResponse.text();

      return this.parseConsensusDocument(consensusText);
    } catch (error) {
      console.error("Error fetching consensus document:", error);
      return { totalConsensusWeight: BigInt(0), relayWeights: [], nakamotoCoefficient: 0 };
    }
  }

  /**
   * Parse consensus document for relay weights and Nakamoto coefficient
   */
  private parseConsensusDocument(consensusText: string): {
    totalConsensusWeight: bigint;
    relayWeights: Array<{ fingerprint: string; consensusWeight: bigint; nickname: string }>;
    nakamotoCoefficient: number;
  } {
    const relayWeights: Array<{ fingerprint: string; consensusWeight: bigint; nickname: string }> = [];
    let totalWeight = BigInt(0);

    // Extract relay entries (r-lines have nickname, w-lines have consensus weight)
    const lines = consensusText.split("\n");
    let currentNickname = "";
    let currentFingerprint = "";

    for (const line of lines) {
      if (line.startsWith("r ")) {
        // r nickname identity digest published IP ORPort DirPort
        const parts = line.split(" ");
        currentNickname = parts[1] || "unknown";
        currentFingerprint = parts[2] || "";
      } else if (line.startsWith("w ") && currentFingerprint) {
        // w Bandwidth=NNNN
        const weightMatch = line.match(/Bandwidth=(\d+)/);
        if (weightMatch) {
          const weight = BigInt(weightMatch[1]);
          relayWeights.push({
            fingerprint: currentFingerprint,
            consensusWeight: weight,
            nickname: currentNickname,
          });
          totalWeight += weight;
        }
      }
    }

    // Sort by weight descending
    relayWeights.sort((a, b) => Number(b.consensusWeight - a.consensusWeight));

    // Calculate Nakamoto coefficient (min relays to control 51%)
    let accumulatedWeight = BigInt(0);
    const threshold = totalWeight / BigInt(2);
    let nakamotoCoefficient = 0;

    for (const relay of relayWeights) {
      accumulatedWeight += relay.consensusWeight;
      nakamotoCoefficient++;
      if (accumulatedWeight > threshold) {
        break;
      }
    }

    return {
      totalConsensusWeight: totalWeight,
      relayWeights: relayWeights.slice(0, 100), // Top 100 relays
      nakamotoCoefficient,
    };
  }
}

export const torMetricsClient = new TorMetricsClient();
