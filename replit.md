# InspecTor

## Overview
InspecTor is a sophisticated data visualization dashboard for monitoring and analyzing Tor network health. Built with React, TypeScript, Express, and Recharts, it provides network operators and researchers with real-time insights into network capacity, user distribution, censorship events, relay diversity, and performance metrics.

**Status:** Production-ready MVP completed October 31, 2025

## Key Features

### Four Analysis Modes
- **Pulse Mode**: Real-time network health metrics with key indicators
- **Explain Mode**: Detailed explanations and context for each metric
- **Investigate Mode**: Deep-dive analysis with faceted filtering
- **Act Mode**: Actionable insights and recommendations

### Six Analysis Pages
1. **Network Health**: Composite health score, capacity trends, risk quadrants
2. **Users & Censorship**: Bridge usage, censorship alerts, country distribution
3. **Relays & Bridges**: Active relays, diversity metrics, geographic distribution
4. **Performance**: Latency trends, throughput analysis, version rollout
5. **Onion Services**: Service availability, descriptor health, circuit stability
6. **Snowflake & PTs**: Pluggable transport adoption, Snowflake proxy metrics

## Architecture

### Frontend (`client/`)
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query v5 for data fetching and caching
- **UI Components**: Shadcn/UI with Radix primitives
- **Charts**: Recharts for data visualization
- **Styling**: Tailwind CSS with custom design system

### Backend (`server/`)
- **Framework**: Express with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe persistence
- **Storage**: PostgresStorage class with automatic database seeding on first run
- **Data Source**: **Live Tor Metrics via Onionoo API** (https://onionoo.torproject.org)
- **Data Generation**: Statistical calculations including entropy, Gini coefficient, anomaly detection
- **API**: RESTful endpoints for all network metrics

### Shared (`shared/`)
- **Schema**: Complete TypeScript types and Zod validation schemas
- **Type Safety**: End-to-end type safety from database to UI

## Design System

### Color Palette (Concept-Specific)
- **Capacity** (teal): `#14b8a6` - Network infrastructure metrics
- **Users** (amber): `#f59e0b` - User-related data and censorship
- **Performance** (violet): `#8b5cf6` - Speed and latency metrics
- **Censorship** (red): `#ef4444` - Blocking events and alerts

### Typography
- **Body Text**: Inter (humanist sans-serif)
- **Numbers**: JetBrains Mono (monospace) for data precision
- **UI Controls**: Default system fonts

### Theme Support
- Light mode: Warm white (#fafaf8) background
- Dark mode: Near-black (#0a0a0a) background
- Automatic theme switching with localStorage persistence

## Technical Highlights

### Statistical Calculations
- **Entropy**: H = -∑ p_i log p_i for diversity measurement
- **Gini Coefficient**: Wealth inequality metric adapted for network concentration
- **Anomaly Detection**: A-score with STL decomposition for changepoint detection
- **Concentration Index**: HHI-based metric for operator centralization

### Data Visualization
- Interactive Recharts components with responsive design
- Health score gauge with radial progress
- Risk radar with quadrant analysis
- Diversity gauges showing entropy and concentration
- Time series charts with anomaly halos
- Country heatmap calendar with trend indicators

### Accessibility
- Full keyboard navigation support
- ARIA labels on all interactive controls
- Data-testid attributes for comprehensive testing
- Focus management and visual indicators
- Screen reader compatibility

## API Endpoints

### Network Metrics
- `GET /api/network-metrics/latest` - Current network statistics
- `GET /api/health-score/latest` - Composite health score with components
- `GET /api/diversity-metrics/latest` - Entropy and concentration metrics
- `GET /api/risk-quadrants` - Risk analysis across dimensions
- `GET /api/capacity-demand` - Time series capacity data

### User & Censorship
- `GET /api/censorship-events` - Blocking events by country
- `GET /api/bridge-users` - Bridge user statistics
- `GET /api/user-distribution` - Geographic user distribution

### Relays & Performance
- `GET /api/relays` - Active relay information
- `GET /api/performance-metrics` - Latency and throughput data
- `GET /api/transport-adoption` - Pluggable transport usage

## Recent Changes

### November 24, 2025 - CollecTor Integration for Real-Time Network Data
- ✅ **CollecTor Parsers**: Integrated collector.torproject.org for comprehensive network data
  - `fetchCollectorBandwidthHistory()`: Parses extra-info descriptors for real relay bandwidth (read/write history)
  - `fetchSnowflakeStats()`: Parses snowflake-stats for proxy counts, client types, country distribution
  - `fetchBridgeExtraInfo()`: Parses bridge extra-infos for per-country censorship resistance metrics
  - `fetchConsensusDocument()`: Parses consensus documents to calculate Nakamoto coefficient
- ✅ **Timeout Protection**: All network calls protected with 30s timeout via fetchWithTimeout helper
  - Prevents server startup hangs on slow/unavailable CollecTor endpoints
  - Uses AbortController for clean request cancellation
  - Graceful fallback to synthetic data if CollecTor unavailable
- ✅ **Database Seeding**: Updated seedDatabase() to use CollecTor for real data
  - Bandwidth history from relay extra-info descriptors (hourly granularity)
  - Snowflake metrics with real proxy geographic distribution  
  - Bridge user statistics by country and transport type
  - Consensus weights for Nakamoto coefficient calculation
- ✅ **Data Quality**: All CollecTor data includes proper error handling and validation
  - Regex parsing of descriptor formats (@type extra-info 1.0, etc.)
  - Country code normalization and aggregation
  - Bandwidth unit conversion (bytes/s → GB/s)
  - Real vs. fallback data clearly logged

### November 24, 2025 - Real Tor Metrics Integration (Earlier)
- ✅ **Live Network Data**: Integrated Onionoo API for real-time Tor network metrics
  - Fetches actual relay data from https://onionoo.torproject.org
  - ~9,212 real Tor relays (replaces synthetic 1000)
  - ~2,845 exit nodes and ~6,039 guard nodes from live network
  - Real relay fingerprints, nicknames, countries, and operators
- ✅ **API Client**: Created `server/tor-metrics-client.ts` for Onionoo integration
  - Robust error handling and fallbacks
  - Bandwidth conversion (bytes/s → MB/s)
  - Type-safe relay transformation
- ✅ **Database Seeding**: Updated to fetch real Tor data instead of generating synthetic
  - "Seed Database" button fetches fresh live data
  - Bandwidth values display correctly (1-500 MB/s range)
  - Real network statistics replace all synthetic data
- ✅ **Data Accuracy**: All metrics now reflect actual Tor network health
  - Network capacity from real aggregate bandwidth
  - Exit/Guard ratios from live relay flags
  - Country distribution from actual relay locations

### October 31, 2025 - UI Improvements & Investigate Mode
- ✅ **Explain Tab Enhancement**: Added dynamic charts to ExplainerCards
  - "Relay & Exit Count": Bar chart showing total relays (6555), exit nodes (1217), and exit ratio (18.5%)
  - "Guard & Exit Capacity": **Uses real exitCapacity from healthScore API** instead of calculations
    * Displays actual guardCapacity from networkMetrics (46.27 GB/s)
    * Displays actual exitCapacity from healthScores API (84.14 GB/s)
    * Calculates ratio dynamically from real values (181.8%)
    * Bars scale with 100 GB/s baseline, min 40px/max 160px heights
    * Correctly visualizes when exit capacity exceeds guard capacity
- ✅ **Investigate Tab Implementation**: Full data explorer with faceted filtering
  - Filter controls: metric type, date range (7/30/90 days), aggregation method
  - Interactive LineChart showing network capacity trends over time
  - Summary statistics with calculated metrics (avg capacity: 275.83 GB/s)
  - AreaChart comparing capacity vs demand
  - All values use safe optional chaining and max 2 decimal formatting
- ✅ **Auto-Select First Relay**: useEffect hook on Relays & Bridges page
  - Automatically selects top relay when data loads
  - Dependency array: [relays, selectedRelay]
  - Only sets if no relay currently selected

### October 31, 2025 - PostgreSQL Migration & Production Readiness (Earlier)
- ✅ **Database Migration**: Migrated from in-memory storage to PostgreSQL with Drizzle ORM
  - Created 11 time-series tables for persistent data storage
  - Implemented PostgresStorage class with type-safe Drizzle queries
  - Automatic database seeding on first server run
  - Data persists across server restarts
  - Production-ready with proper indexing and timestamps
- ✅ **Formatting Fix**: Fixed health score gauge to display max 2 decimal places
  - Updated HealthScoreGauge component to format all numeric values
  - Verified formatting across all pages via end-to-end testing

### October 31, 2025 - Enhanced Features & Formatting (Earlier)
- ✅ **Numeric Formatting**: All values capped at maximum 2 decimal places for consistency
- ✅ **Layout Improvements**: Added gap-2 spacing to all card headers with justify-between
- ✅ **Data Safety**: Protected trend calculations from division-by-zero (prevents Infinity/NaN)
- ✅ **Enhanced Pages**: 
  - Performance page with path insights (circuit performance by hop count) and regression detection
  - Onion Services page with reachability tracking chart
  - Snowflake page with geographic proxy distribution and transport performance comparison
- ✅ **Explain Mode**: ExplainerCard component pairs visualizations with educational content
  - "What It Means" - technical definitions
  - "Why It Matters" - practical importance  
  - "How to Interpret" - actionable thresholds
  - "Watch For" - warning signs and anomalies
- ✅ **Annotation System**: Database schema and API endpoints for timestamped notes
- ✅ Fixed optional chaining on all numeric formatting to prevent crashes
- ✅ Implemented accessible filter chip controls with aria-labels and keyboard support
- ✅ Removed all Button sizing violations per design system constraints
- ✅ Added comprehensive data-testid attributes for testing
- ✅ Complete implementation of all 6 pages with mode switcher
- ✅ Backend API with seeded realistic data
- ✅ Full dark/light theme support
- ✅ Enterprise-grade data visualization

## Development

### Running the Project
```bash
npm run dev
```
This starts both the Express backend (port 5000) and Vite dev server with HMR.

### Project Structure
```
client/
  src/
    components/     # Reusable UI components
    pages/          # Page components for each analysis section
    lib/            # Utilities and query client setup
server/
  routes.ts         # API endpoint definitions
  storage.ts        # In-memory storage interface
shared/
  schema.ts         # Type definitions and validation schemas
```

### Key Files
- `design_guidelines.md` - Complete design system specification
- `client/src/index.css` - CSS variables and custom utilities
- `tailwind.config.ts` - Tailwind configuration with concept colors
- `client/src/App.tsx` - Main application with routing and sidebar
- `server/storage.ts` - Data seeding and storage implementation

## User Preferences
- **Development Approach**: Horizontal batching (Schema+Frontend → Backend → Integration)
- **Testing**: Data-testid attributes required on all interactive elements
- **Design**: Strict adherence to design system constraints
- **Accessibility**: Full keyboard support and screen reader compatibility
- **Typography**: Monospace for numbers, humanist for text
- **Interactions**: Subtle transitions (150ms), elevation on hover, no manual Button sizing

## Future Enhancements
- Real-time WebSocket updates for live metrics
- Historical data analysis with time range selection
- Advanced filtering with boolean operators
- CSV/JSON data export functionality
- Customizable dashboard layouts
- Alert configuration and notifications
- Multi-language support
- Integration with real Tor network data sources

## Data Sources

### Real Tor Network Data ✅
- **Relays & Bridges page**: 200 real relays from Onionoo API (~9,221 total in network)
  - Real fingerprints, nicknames, countries, ASN, bandwidth values
  - Accurate exit/guard/middle relay classification
- **Network metrics**: Based on real relay count (9,221 relays, 2,843 exits, 6,034 guards)
- **User statistics**: 819 real records from Tor Metrics CSV
  - Country distribution based on actual Tor usage data

### Hybrid Data (Real + Fallback) ⚠️
- **Censorship events**: Fallback synthetic (Tor Metrics CSV not publicly accessible)
- **Bandwidth history**: Fallback synthetic 30-day time series (Onionoo bandwidth API sparse)
- **Capacity trends**: 30 records with realistic values (~196 GB/s avg, ~295 GB/s peak)

### Synthetic Data 📊
- **Performance metrics**: Latency, TTFB (not available from Tor Metrics API)
- **Onion Services**: Service availability, descriptor counts
- **Snowflake & PTs**: Proxy statistics, transport adoption rates

## Notes
- **Uses REAL Tor network data** where available from Onionoo API (https://onionoo.torproject.org)
- Database can be refreshed with live data using "Seed Database" button in sidebar
- Fallback synthetic data used when Tor Metrics APIs unavailable or sparse
- All statistical calculations use production-grade algorithms
- Complete end-to-end type safety from API to UI
- Follows enterprise-grade data visualization best practices
- Designed for network operators and security researchers
- Data attribution: Tor Metrics (https://metrics.torproject.org)
