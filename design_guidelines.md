# The Tor Atlas - Design Guidelines

## Design Approach
**Design System**: Material Design with data visualization focus (information-dense, enterprise-grade analytics)
**Key References**: Linear (clean typography), Observable (data presentation), Grafana (dashboard patterns)

## Visual Language

### Color System
- **Background**: Near-black (#0a0a0a) or warm white (#fafaf8) - support theme toggle
- **Concept Palette** (semantic):
  - Capacity metrics: Teal (#14b8a6)
  - User data: Amber (#f59e0b)
  - Performance: Violet (#8b5cf6)
  - Censorship/alerts: Red (#ef4444)
- **Status Colors**: Green (healthy), Yellow (warning), Red (critical)
- **Neutral Scale**: 8-step gray scale for borders, backgrounds, text hierarchy

### Typography
- **Numbers/Data**: Monospace font (JetBrains Mono or IBM Plex Mono via Google Fonts)
- **Body Text**: Humanist sans-serif (Inter or Source Sans Pro)
- **Scale**: 12px (small data), 14px (body), 16px (headings), 20px (section titles), 32px (page titles)
- **Weight Hierarchy**: 400 (regular), 500 (medium for emphasis), 600 (semibold for headings)

### Layout System
**Spacing Primitives**: Tailwind units of 1, 2, 4, 6, 8, 12, 16, 24
- Card padding: p-6
- Section spacing: py-12 to py-16
- Component gaps: gap-4 to gap-6
- Dense data grids: gap-2 to gap-3

### Component Library

**Navigation**
- Top bar with mode switcher (Pulse | Explain | Investigate | Act) - pill-style tabs
- Sidebar for page navigation (6 pages: Network Health, Users & Censorship, Relays & Bridges, Performance, Onion Services, Snowflake & PTs)
- Breadcrumb trail for context in Investigate mode

**Metric Cards** (Pulse Mode)
- Compact cards (16:9 aspect ratio) with:
  - Large number display (mono font, 32px)
  - Label (14px, muted color)
  - Sparkline/mini-trend (24px height)
  - Tap-to-expand zone revealing "why this matters" explanation
  - Subtle border with accent color based on metric type
- Grid layout: 2 columns mobile, 3 columns tablet, 4 columns desktop

**Health Score Display**
- Prominent circular gauge (0-100 scale)
- Color gradient: red (0-40), yellow (41-70), green (71-100)
- Component breakdown shown as segmented ring
- Positioned top-center of Network Health page

**Charts & Visualizations**
- Use Recharts library exclusively
- All charts have:
  - Subtle grid lines (low opacity)
  - Hover tooltips with full precision + uncertainty
  - "Focus mode" button (F key) to maximize
  - "Show query" button for reproducibility
  - Export CSV option
- Chart types: Line (time series), Area (stacked capacity), Heatmap (censorship calendar), Scatter (anomalies), Bar (comparisons)

**Anomaly Indicators**
- Subtle halos around data points (not spikes)
- A-score color intensity: low=transparent, medium=yellow glow, high=red glow
- Changepoint markers: vertical dashed line with tiny caption on hover

**Diversity Gauges**
- Semi-circular progress indicators for entropy (H)
- Show current value, trend arrow, "distance to peak" annotation
- Color: neutral when healthy, amber when declining

**Risk Radar**
- Four-quadrant display (Censorship, Concentration, Performance, Aging Nodes)
- Each quadrant colored by severity: green/yellow/red
- Quadrant size proportional to risk score
- Click quadrant to drill into details

**Chip-Based Filtering** (Investigate Mode)
- Interactive chips for: Country, Transport, Time, Role, ASN, Version
- Add/remove chips with × button
- Active chips shown in persistent toolbar
- Chips styled with concept colors when applicable

**Explainer Sections** (Explain Mode)
- Two-column layout: Chart (60%) | Explanation text (40%)
- Explanation structure: What changed → Why it changed → What to watch
- Maximum 1 paragraph per explainer (100-150 words)
- Scrollable vertical stack with section dividers

**Action Playbooks** (Act Mode)
- Card-based layout with:
  - Insight statement (bold, 18px)
  - Recommended action (with priority badge)
  - Links to operator docs, community calls, issue templates
  - "Dismiss" or "Mark done" interaction
- Priority indicators: Critical (red), Important (amber), Suggested (blue)

**Annotation System**
- Gray dot markers on time series
- Click to view/add note
- Note display: timestamp, author (anonymous option), text (max 200 chars)
- Notes are public (CC0) and linkable

**Tables**
- Minimal row borders (only horizontal)
- Alternating row background (subtle)
- Sortable columns with arrow indicators
- Monospace for numeric columns
- Sticky header on scroll

### Interaction Patterns

**Motion & Animation**
- State changes: 150ms ease-out only
- No auto-playing animations, no spinners on charts
- Chart transitions: smooth 300ms when data updates
- Hover states: 100ms opacity/scale changes

**Accessibility**
- All insights readable without color (icons, patterns, labels)
- Keyboard navigation: Tab, Arrow keys, Enter, F (focus mode)
- Tooltips show full values with uncertainty notation
- High contrast mode support

**Responsiveness**
- Mobile (< 768px): Single column, stacked cards, bottom sheet for filters
- Tablet (768-1024px): Two columns, sidebar collapsible
- Desktop (> 1024px): Full multi-column layouts, persistent sidebar

### Specific Page Layouts

**Network Health**: Top composite score + 3-column grid below (Capacity chart | Diversity tiles | Risk radar)

**Users & Censorship**: Full-width heatmap calendar above + 2-column chart comparison below

**Relays & Bridges**: Split view - Operator list (30%) | Selected operator details + charts (70%)

**Performance**: Tab switcher (TTFB | Download time | Regression finder) with full-width chart area

**Investigate**: Filter toolbar (top) + Chart builder canvas (center) + Series legend (right sidebar)

**Act**: Masonry grid of playbook cards, filterable by priority/category

### Images
No photographic images or illustrations. This is a pure data dashboard. All visual interest comes from chart design, typography hierarchy, and thoughtful use of concept colors.

### Quality Benchmarks
- Dashboard must feel inevitable, not overwhelming
- Every number tells a story with context
- Complex math hidden behind "math" toggles - transparent but not intimidating
- Three audiences (operators/researchers/advocates) can navigate without confusion
- Quiet confidence: no flashy effects, just clarity and utility