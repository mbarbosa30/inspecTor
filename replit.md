# InspecTor

## Overview
InspecTor is a data visualization dashboard designed to monitor and analyze the health of the Tor network. It provides real-time insights into network capacity, user distribution, censorship events, relay diversity, and performance metrics, serving network operators and researchers.

**Key Capabilities:**
- **Four Analysis Modes**: Pulse (real-time), Explain (contextual), Investigate (deep-dive), Act (recommendations).
- **Seven Analysis Pages**: Covering Network Health, Users & Censorship, Relays & Bridges, Performance, Onion Services, Snowflake & PTs, and Predictive Analytics.
- **Business Vision**: To provide comprehensive, real-time insights into Tor network health, aiding in network maintenance, research, and censorship resistance efforts.
- **Market Potential**: Essential tool for Tor Project, independent researchers, and organizations monitoring internet freedom and privacy.
- **Project Ambition**: To be the leading platform for Tor network diagnostics and predictive analysis.

## User Preferences
- **Development Approach**: Horizontal batching (Schema+Frontend → Backend → Integration)
- **Testing**: Data-testid attributes required on all interactive elements
- **Design**: Strict adherence to design system constraints
- **Accessibility**: Full keyboard support and screen reader compatibility
- **Typography**: Monospace for numbers, humanist for text
- **Interactions**: Subtle transitions (150ms), elevation on hover, no manual Button sizing

## System Architecture

**UI/UX Decisions:**
- **Color Palette**: Concept-specific (teal for Capacity, amber for Users, violet for Performance, red for Censorship).
- **Typography**: Inter for body text, JetBrains Mono for numbers, system fonts for UI controls.
- **Theme Support**: Light and Dark modes with automatic switching and persistence.
- **Design System**: Shadcn/UI with Radix primitives, Tailwind CSS for styling.
- **Data Visualization**: Interactive Recharts components, health score gauges, risk radars, diversity gauges, time series charts with anomaly halos, country heatmap calendars.

**Technical Implementations:**
- **Frontend**: React 18 with TypeScript, Wouter for routing, TanStack Query v5 for state management.
- **Backend**: Express with TypeScript.
- **Database**: PostgreSQL with Drizzle ORM for type-safe persistence.
- **Shared**: TypeScript types and Zod validation schemas for end-to-end type safety.
- **Statistical Calculations**: Entropy, Gini Coefficient, A-score for anomaly detection, Concentration Index, Exponential Smoothing, Linear Regression.
- **Accessibility**: Full keyboard navigation, ARIA labels, `data-testid` attributes, focus management, screen reader compatibility.

**Feature Specifications:**
- **PostgreSQL Migration**: Persistent storage across server restarts with Drizzle ORM.
- **Explain Mode**: `ExplainerCard` component with technical definitions, importance, interpretation guidance, and warning signs.
- **Investigate Mode**: Faceted filtering by metric type, date range, and aggregation, with interactive charts and summary statistics.
- **Production Readiness**: Robust error handling, data validation, and graceful fallbacks.
- **Sync Database**: Button in header triggers full refresh of all 20 database tables from real Tor data sources.

**Advanced Analytics (seeded from real Tor data):**
- **Operator Families**: Grouped by relay family/contact fields from Onionoo API
- **Sybil Clusters**: Detected from ASN groupings with bandwidth/uptime similarity metrics
- **Exit Capacity**: Computed from exit relay policies by port/service
- **Censorship Events**: Derived from Tor Metrics CSV censorship anomaly data
- **Guard Stability**: Computed from guard relay uptime with Kaplan-Meier survival curves
- **Resilience Scores**: HHI-based concentration analysis for geographic, AS, and operator diversity

## External Dependencies

- **Data Sources**:
    - **Onionoo API**: `https://onionoo.torproject.org` for real-time Tor network metrics (relay data, bandwidth conversion, etc.).
    - **CollecTor**: `collector.torproject.org` for comprehensive network data (bandwidth history, Snowflake stats, bridge extra-info, consensus documents).
    - **Tor Metrics CSV**: For real user statistics.
- **Database**: PostgreSQL