import type { RelayData, CapacityDemand, InsertRelayChurnPrediction, InsertCapacityForecast } from "@shared/schema";

/**
 * Relay Churn Prediction Algorithm
 * Uses exponential smoothing to forecast relay availability based on historical uptime patterns
 */
export function predictRelayChurn(relays: RelayData[], forecastHorizonHours: number = 24): InsertRelayChurnPrediction {
  // Input validation
  if (!relays || relays.length === 0) {
    return {
      forecastHorizon: Math.max(1, forecastHorizonHours),
      predictedChurnRate: 0,
      highRiskRelays: 0,
      expectedDepartures: 0,
      confidenceInterval: 0,
      modelAccuracy: 0,
    };
  }

  if (forecastHorizonHours < 1 || forecastHorizonHours > 720) {
    throw new Error(`Invalid forecast horizon: ${forecastHorizonHours}. Must be between 1 and 720 hours.`);
  }

  // Convert uptime from percentage (0-100) to decimal (0-1) with validation
  const normalizeUptime = (uptime: number): number => {
    if (typeof uptime !== 'number' || isNaN(uptime)) {
      return 0.5; // Default to 50% if invalid
    }
    if (uptime < 0) return 0;
    if (uptime > 100) return 1;
    if (uptime > 1) return uptime / 100;
    return uptime;
  };
  
  const normalizedUptimes = relays.map(r => normalizeUptime(r.uptime)).filter(u => !isNaN(u));
  
  if (normalizedUptimes.length === 0) {
    throw new Error('No valid uptime data available for churn prediction');
  }
  
  const avgUptime = normalizedUptimes.reduce((sum, u) => sum + u, 0) / normalizedUptimes.length;
  
  // Calculate historical churn rate (relays with uptime < 80% are considered at risk)
  const highRiskThreshold = 0.80;
  const highRiskRelays = normalizedUptimes.filter(u => u < highRiskThreshold).length;
  
  // Exponential smoothing parameter (alpha = 0.3 for moderate responsiveness)
  const alpha = 0.3;
  const baseChurnRate = Math.max(0, 1 - avgUptime);  // Ensure non-negative
  const riskRatio = highRiskRelays / relays.length;
  const smoothedChurnRate = alpha * baseChurnRate + (1 - alpha) * riskRatio;
  
  // Calculate expected departures using Poisson distribution approximation
  const expectedDepartures = Math.round(relays.length * smoothedChurnRate * (forecastHorizonHours / 24));
  
  // Model accuracy based on uptime variance (higher variance = lower accuracy)
  const uptimeVariance = normalizedUptimes.reduce((sum, u) => sum + Math.pow(u - avgUptime, 2), 0) / relays.length;
  const modelAccuracy = Math.max(0.5, Math.min(1.0, 1 - Math.sqrt(uptimeVariance)));
  
  // Confidence interval (±%) based on sample size and variance
  const confidenceInterval = Math.min(0.25, Math.sqrt(uptimeVariance / relays.length) * 2);
  
  return {
    forecastHorizon: forecastHorizonHours,
    predictedChurnRate: Number(Math.min(1.0, smoothedChurnRate).toFixed(4)),
    highRiskRelays,
    expectedDepartures: Math.max(0, expectedDepartures),
    confidenceInterval: Number(confidenceInterval.toFixed(4)),
    modelAccuracy: Number(modelAccuracy.toFixed(4)),
  };
}

/**
 * Capacity Forecasting Algorithm
 * Uses linear regression with trend analysis to predict future network capacity
 */
export function forecastCapacity(
  historicalData: CapacityDemand[],
  forecastDaysAhead: number = 7
): InsertCapacityForecast[] {
  // Input validation
  if (!historicalData || historicalData.length < 2) {
    return []; // Need at least 2 points for regression
  }

  if (forecastDaysAhead < 1 || forecastDaysAhead > 30) {
    throw new Error(`Invalid forecast days: ${forecastDaysAhead}. Must be between 1 and 30 days.`);
  }

  // Validate data points
  const validData = historicalData.filter(d => 
    d && 
    typeof d.advertised === 'number' && !isNaN(d.advertised) &&
    typeof d.demand === 'number' && !isNaN(d.demand) &&
    (d.timestamp instanceof Date || typeof d.timestamp === 'string')
  );

  if (validData.length < 2) {
    return [];
  }
  
  // Sort by timestamp using valid data
  const sorted = [...validData].sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  
  // Calculate trend using simple linear regression
  const n = sorted.length;
  const xValues = sorted.map((_, i) => i);
  const yCapacity = sorted.map(d => d.advertised);
  const yDemand = sorted.map(d => d.demand);
  
  const sumX = xValues.reduce((a, b) => a + b, 0);
  const sumYCapacity = yCapacity.reduce((a, b) => a + b, 0);
  const sumYDemand = yDemand.reduce((a, b) => a + b, 0);
  const sumXY_capacity = xValues.reduce((sum, x, i) => sum + x * yCapacity[i], 0);
  const sumXY_demand = xValues.reduce((sum, x, i) => sum + x * yDemand[i], 0);
  const sumX2 = xValues.reduce((sum, x) => sum + x * x, 0);
  
  // Linear regression: y = mx + b
  const mCapacity = (n * sumXY_capacity - sumX * sumYCapacity) / (n * sumX2 - sumX * sumX);
  const bCapacity = (sumYCapacity - mCapacity * sumX) / n;
  
  const mDemand = (n * sumXY_demand - sumX * sumYDemand) / (n * sumX2 - sumX * sumX);
  const bDemand = (sumYDemand - mDemand * sumX) / n;
  
  // Calculate residual standard error for uncertainty bands
  const capacityResiduals = yCapacity.map((y, i) => y - (mCapacity * i + bCapacity));
  const demandResiduals = yDemand.map((y, i) => y - (mDemand * i + bDemand));
  
  const capacityStdError = Math.sqrt(
    capacityResiduals.reduce((sum, r) => sum + r * r, 0) / (n - 2)
  );
  const demandStdError = Math.sqrt(
    demandResiduals.reduce((sum, r) => sum + r * r, 0) / (n - 2)
  );
  
  // Determine trend direction based on slope
  const getTrendDirection = (slope: number): "increasing" | "stable" | "decreasing" => {
    if (slope > 0.5) return "increasing";
    if (slope < -0.5) return "decreasing";
    return "stable";
  };
  
  // Determine alert level based on capacity gap
  const getAlertLevel = (gap: number): "normal" | "warning" | "critical" => {
    if (gap > 20) return "normal"; // Plenty of headroom
    if (gap > 0) return "warning"; // Low headroom
    return "critical"; // Capacity shortage
  };
  
  // Generate forecasts for each day ahead
  const forecasts: InsertCapacityForecast[] = [];
  const lastTimestamp = new Date(sorted[sorted.length - 1].timestamp);
  
  for (let day = 1; day <= forecastDaysAhead; day++) {
    const x = n + day - 1;
    const predictedCapacity = mCapacity * x + bCapacity;
    const predictedDemand = mDemand * x + bDemand;
    const capacityGap = predictedCapacity - predictedDemand;
    
    // Uncertainty increases with forecast distance
    const uncertaintyBand = Math.sqrt(capacityStdError ** 2 + demandStdError ** 2) * Math.sqrt(day);
    
    const forecastTime = new Date(lastTimestamp);
    forecastTime.setDate(forecastTime.getDate() + day);
    
    forecasts.push({
      forecastTime,
      predictedCapacity: Number(Math.max(0, predictedCapacity).toFixed(2)),
      predictedDemand: Number(Math.max(0, predictedDemand).toFixed(2)),
      capacityGap: Number(capacityGap.toFixed(2)),
      trendDirection: getTrendDirection(mCapacity - mDemand),
      uncertaintyBand: Number(uncertaintyBand.toFixed(2)),
      alertLevel: getAlertLevel(capacityGap),
    });
  }
  
  return forecasts;
}

/**
 * Calculate anomaly score using Z-score method
 * Used to identify unusual patterns in relay behavior
 */
export function calculateAnomalyScore(value: number, historicalValues: number[]): number {
  if (historicalValues.length < 2) return 0;
  
  const mean = historicalValues.reduce((a, b) => a + b, 0) / historicalValues.length;
  const variance = historicalValues.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / historicalValues.length;
  const stdDev = Math.sqrt(variance);
  
  if (stdDev === 0) return 0;
  
  const zScore = Math.abs((value - mean) / stdDev);
  
  // Convert Z-score to 0-1 anomaly score (Z > 3 is highly anomalous)
  return Math.min(1, zScore / 3);
}
