/**
 * [INPUT]:  None (static demo data, hand-written, not read from any agent)
 * [OUTPUT]: Type definitions + demo data consumed directly by /daily, /logs,
 *           and /visibility — these three pages are demo only and do not
 *           read from $AGENT_DATA_DIR. Every page that renders this data
 *           shows a visible "Demo data" badge next to its title.
 * [POS]:    Demo data layer for pages not yet wired to the seo-ops agent.
 *           Findings, proposals, and ops read real agent state through
 *           agent-data.ts instead.
 * [PROTOCOL]: update this header on dependency/export changes, then check CLAUDE.md
 */

// ── Types ────────────────────────────────────────────────────────

export type ActionStatus = "pending" | "approved" | "rejected" | "running" | "done" | "failed";

export interface AgentAction {
  id: number;
  status: ActionStatus;
  priority: "high" | "medium" | "low";
  category: string;
  keyword: string;
  volume: number;
  reasoning: string;
  skill_chain: string[];
  expected_impact: string;
  created_at: string;
}

export interface DailyMetrics {
  date: string;
  sessions: number;
  users: number;
  pageviews: number;
  bounceRate: number;
  avgDuration: number;
  conversions: number;
  sessionsChange: number;
  usersChange: number;
}

export interface ChannelData {
  channel: string;
  sessions: number;
  share: number;
}

export interface KeywordRanking {
  keyword: string;
  position: number;
  previousPosition: number;
  clicks: number;
  impressions: number;
  ctr: number;
}

export interface Insight {
  icon: string;
  category: string;
  text: string;
  action: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  action: string;
  keyword: string;
  skills_used: string[];
  status: "success" | "failed" | "partial";
  duration_sec: number;
  result_summary: string;
  ranking_before?: number;
  ranking_after?: number;
}

export interface VisibilityTrend {
  date: string;
  organic_sessions: number;
  keywords_top10: number;
  keywords_top3: number;
  ai_citations: number;
  bofu_keywords_ranking: number;
}

// ── Mock Data ────────────────────────────────────────────────────

export const mockActions: AgentAction[] = [
  {
    id: 1, status: "pending", priority: "high",
    category: "Money Page",
    keyword: "private jet charter cost",
    volume: 8100,
    reasoning: "BOFU keyword, 8,100/mo searches, high CPC ($12.40), not ranking. Direct conversion intent — searchers are ready to request quotes.",
    skill_chain: ["30x-seo-content-brief", "30x-seo-content-writer", "30x-seo-schema", "30x-seo-internal-links"],
    expected_impact: "New service page targeting $12.40 CPC keyword. Estimated 200+ organic visits/mo at page 1.",
    created_at: "2026-04-07T08:00:00Z",
  },
  {
    id: 2, status: "pending", priority: "high",
    category: "Page 1 Push",
    keyword: "empty leg flights",
    volume: 12100,
    reasoning: "Position 7, 12,100/mo volume. Already on page 1 but below fold. Internal links + schema will push to top 3.",
    skill_chain: ["30x-seo-page", "30x-seo-internal-links", "30x-seo-schema"],
    expected_impact: "Move from #7 to top 3. Estimated +150 clicks/mo.",
    created_at: "2026-04-07T08:00:00Z",
  },
  {
    id: 3, status: "pending", priority: "high",
    category: "Trend Hijack",
    keyword: "super bowl private jet",
    volume: 2400,
    reasoning: "Spiking on Google Trends. Seasonal demand — publish within 4 hours to capture traffic before news cycle fades.",
    skill_chain: ["30x-seo-content-brief", "30x-seo-content-writer", "30x-seo-schema"],
    expected_impact: "Capture trending traffic spike. 500-1000 visits in first week.",
    created_at: "2026-04-07T08:00:00Z",
  },
  {
    id: 4, status: "pending", priority: "medium",
    category: "Content Refresh",
    keyword: "charter flight new york",
    volume: 3600,
    reasoning: "Traffic down 45% vs 90-day avg. Page content is 8 months stale — missing 2026 pricing and new FBO details.",
    skill_chain: ["30x-seo-content-decay", "30x-seo-content-writer"],
    expected_impact: "Recover lost 45% traffic. Estimated +80 sessions/mo.",
    created_at: "2026-04-07T08:00:00Z",
  },
  {
    id: 5, status: "pending", priority: "medium",
    category: "AI Visibility",
    keyword: "how to charter a private jet",
    volume: 5400,
    reasoning: "AI Overview present but JP not cited. Competitors VistaJet and NetJets are being referenced. Need structured answer-first content.",
    skill_chain: ["30x-seo-content-brief", "30x-seo-content-writer", "30x-seo-schema"],
    expected_impact: "Get cited in AI Overview. Estimated brand impression lift.",
    created_at: "2026-04-07T08:00:00Z",
  },
];

export const mockDaily: DailyMetrics = {
  date: "2026-04-06",
  sessions: 342,
  users: 287,
  pageviews: 891,
  bounceRate: 0.54,
  avgDuration: 185,
  conversions: 12,
  sessionsChange: 18.5,
  usersChange: 14.2,
};

export const mockChannels: ChannelData[] = [
  { channel: "Organic Search", sessions: 156, share: 45.6 },
  { channel: "Direct", sessions: 89, share: 26.0 },
  { channel: "Paid Search", sessions: 52, share: 15.2 },
  { channel: "Organic Social", sessions: 24, share: 7.0 },
  { channel: "Referral", sessions: 15, share: 4.4 },
  { channel: "Display", sessions: 6, share: 1.8 },
];

export const mockKeywords: KeywordRanking[] = [
  { keyword: "private jet charter", position: 12, previousPosition: 15, clicks: 45, impressions: 2800, ctr: 0.016 },
  { keyword: "empty leg flights", position: 7, previousPosition: 9, clicks: 89, impressions: 4200, ctr: 0.021 },
  { keyword: "charter flight nyc", position: 5, previousPosition: 4, clicks: 34, impressions: 1200, ctr: 0.028 },
  { keyword: "private jet cost per hour", position: 18, previousPosition: 22, clicks: 12, impressions: 3400, ctr: 0.004 },
  { keyword: "jet card membership", position: 9, previousPosition: 8, clicks: 28, impressions: 1800, ctr: 0.016 },
  { keyword: "private aviation broker", position: 3, previousPosition: 3, clicks: 67, impressions: 890, ctr: 0.075 },
  { keyword: "charter flight to bahamas", position: 14, previousPosition: 19, clicks: 18, impressions: 2100, ctr: 0.009 },
  { keyword: "empty leg deals", position: 6, previousPosition: 6, clicks: 52, impressions: 1600, ctr: 0.033 },
];

export const mockInsights: Insight[] = [
  {
    icon: "\uD83D\uDCC8", category: "Traffic Spike",
    text: "+18.5% above 30-day avg. Top channel: Organic Search (156 sessions).",
    action: "Open GSC, filter to yesterday, sort by clicks. /charter/miami surged — add CTA banner and quote form above the fold.",
  },
  {
    icon: "\uD83C\uDFAF", category: "Page 1 Push",
    text: "'empty leg flights' — pos 7, 4,200 impressions. Almost top 3.",
    action: "Add exact-match internal links from /, /charter, and /jet-card. Add 300-word FAQ section with FAQPage schema.",
  },
  {
    icon: "\uD83D\uDCB0", category: "Money Page",
    text: "'private jet charter cost' — 8,100/mo searches, buyer intent, no ranking.",
    action: "Create service hub page with instant quote CTA, aircraft cards, trust signals, and Service + AggregateRating schema.",
  },
  {
    icon: "\uD83E\uDD16", category: "AI Visibility",
    text: "3 keywords show AI Overview — Jet Partners not cited.",
    action: "Create /resources/private-jet-guide as pillar page with concise 40-60 word direct answers per H2.",
  },
];

export const mockLogs: LogEntry[] = [
  {
    id: "log-001", timestamp: "2026-04-06T14:30:00Z",
    action: "Create page", keyword: "private jet los angeles",
    skills_used: ["30x-seo-content-brief", "30x-seo-content-writer", "30x-seo-schema"],
    status: "success", duration_sec: 245,
    result_summary: "Generated 2,400-word service page with FlightReservation schema and 5 internal links.",
    ranking_before: undefined, ranking_after: undefined,
  },
  {
    id: "log-002", timestamp: "2026-04-05T09:15:00Z",
    action: "Content refresh", keyword: "charter flight miami",
    skills_used: ["30x-seo-content-decay", "30x-seo-content-writer"],
    status: "success", duration_sec: 180,
    result_summary: "Refreshed pricing data, added 2026 FBO details, updated dateModified schema.",
    ranking_before: 14, ranking_after: 9,
  },
  {
    id: "log-003", timestamp: "2026-04-04T11:00:00Z",
    action: "Page 1 push", keyword: "empty leg flights near me",
    skills_used: ["30x-seo-page", "30x-seo-internal-links", "30x-seo-schema"],
    status: "success", duration_sec: 156,
    result_summary: "Added 8 internal links, FAQPage schema with 6 entries. CTR improved 1.2% to 3.1%.",
    ranking_before: 11, ranking_after: 6,
  },
  {
    id: "log-004", timestamp: "2026-04-03T16:45:00Z",
    action: "AI visibility", keyword: "how much does a private jet cost",
    skills_used: ["30x-seo-content-brief", "30x-seo-content-writer", "30x-seo-schema"],
    status: "partial", duration_sec: 320,
    result_summary: "Content generated, schema added. AI citation not yet confirmed — monitor for 7 days.",
  },
  {
    id: "log-005", timestamp: "2026-04-02T10:00:00Z",
    action: "Technical audit", keyword: "site-wide",
    skills_used: ["30x-seo-technical", "30x-seo-redirects"],
    status: "success", duration_sec: 410,
    result_summary: "Fixed 3 redirect chains, removed 12 orphan pages from sitemap, added missing canonical tags on /charter/* pages.",
  },
  {
    id: "log-006", timestamp: "2026-04-01T13:20:00Z",
    action: "Create page", keyword: "private jet teterboro",
    skills_used: ["30x-seo-content-brief", "30x-seo-content-writer", "30x-seo-schema", "30x-seo-internal-links"],
    status: "failed", duration_sec: 89,
    result_summary: "Rejected by Agent — 'jet aviation teterboro' is a competitor brand keyword (Jet Aviation FBO). Action skipped.",
  },
];

export const mockVisibility: VisibilityTrend[] = Array.from({ length: 30 }, (_, i) => {
  const d = new Date("2026-03-08");
  d.setDate(d.getDate() + i);
  const base = 280 + Math.floor(Math.random() * 60);
  return {
    date: d.toISOString().slice(0, 10),
    organic_sessions: base + Math.floor(i * 2.5),
    keywords_top10: 42 + Math.floor(i * 0.4),
    keywords_top3: 8 + Math.floor(i * 0.15),
    ai_citations: 2 + Math.floor(i * 0.1),
    bofu_keywords_ranking: 5 + Math.floor(i * 0.2),
  };
});
