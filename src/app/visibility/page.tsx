"use client";

import { Card, MetricCard, SectionHeader, DemoDataBadge } from "@/components/card";
import { mockVisibility, type VisibilityTrend } from "@/lib/mock-data";
import { TrendingUp, Search, Bot, DollarSign } from "lucide-react";

function MiniChart({
  data,
  dataKey,
  color,
}: {
  data: VisibilityTrend[];
  dataKey: keyof VisibilityTrend;
  color: string;
}) {
  const values = data.map((d) => d[dataKey] as number);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const width = 100;
  const height = 40;

  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-10" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height} ${points} ${width},${height}`}
        fill={`url(#grad-${dataKey})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function VisibilityPage() {
  const latest = mockVisibility[mockVisibility.length - 1];
  const earliest = mockVisibility[0];

  const sessionsDelta =
    ((latest.organic_sessions - earliest.organic_sessions) /
      earliest.organic_sessions) *
    100;
  const top10Delta = latest.keywords_top10 - earliest.keywords_top10;
  const top3Delta = latest.keywords_top3 - earliest.keywords_top3;
  const aiDelta = latest.ai_citations - earliest.ai_citations;
  const bofuDelta =
    latest.bofu_keywords_ranking - earliest.bofu_keywords_ranking;

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Visibility"
        subtitle="30-day organic performance trends"
        badge={<DemoDataBadge />}
      />

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MetricCard
          label="Organic Sessions"
          value={latest.organic_sessions.toLocaleString()}
          change={sessionsDelta}
          changeLabel="30d"
        />
        <MetricCard
          label="Top 10 Keywords"
          value={latest.keywords_top10.toString()}
          change={top10Delta}
          changeLabel={`+${top10Delta} in 30d`}
        />
        <MetricCard
          label="Top 3 Keywords"
          value={latest.keywords_top3.toString()}
          change={top3Delta}
          changeLabel={`+${top3Delta} in 30d`}
        />
        <MetricCard
          label="AI Citations"
          value={latest.ai_citations.toString()}
          change={aiDelta}
          changeLabel={`+${aiDelta} in 30d`}
        />
        <MetricCard
          label="BOFU Ranking"
          value={latest.bofu_keywords_ranking.toString()}
          change={bofuDelta}
          changeLabel={`+${bofuDelta} in 30d`}
        />
      </div>

      {/* Trend Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-accent-blue" />
            <h3 className="text-white font-semibold text-sm">
              Organic Sessions
            </h3>
          </div>
          <MiniChart
            data={mockVisibility}
            dataKey="organic_sessions"
            color="#3b82f6"
          />
          <div className="flex justify-between text-[10px] text-muted mt-2">
            <span>{mockVisibility[0].date}</span>
            <span>{latest.date}</span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-4 h-4 text-accent-green" />
            <h3 className="text-white font-semibold text-sm">
              Keywords Top 10
            </h3>
          </div>
          <MiniChart
            data={mockVisibility}
            dataKey="keywords_top10"
            color="#22c55e"
          />
          <div className="flex justify-between text-[10px] text-muted mt-2">
            <span>{mockVisibility[0].date}</span>
            <span>{latest.date}</span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Bot className="w-4 h-4 text-accent-purple" />
            <h3 className="text-white font-semibold text-sm">AI Citations</h3>
          </div>
          <MiniChart
            data={mockVisibility}
            dataKey="ai_citations"
            color="#a78bfa"
          />
          <div className="flex justify-between text-[10px] text-muted mt-2">
            <span>{mockVisibility[0].date}</span>
            <span>{latest.date}</span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-4 h-4 text-accent-yellow" />
            <h3 className="text-white font-semibold text-sm">
              BOFU Keywords Ranking
            </h3>
          </div>
          <MiniChart
            data={mockVisibility}
            dataKey="bofu_keywords_ranking"
            color="#fbbf24"
          />
          <div className="flex justify-between text-[10px] text-muted mt-2">
            <span>{mockVisibility[0].date}</span>
            <span>{latest.date}</span>
          </div>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <h3 className="text-white font-semibold mb-4">Daily Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] text-muted uppercase tracking-widest">
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4 text-right">Org Sessions</th>
                <th className="pb-3 pr-4 text-right">Top 10</th>
                <th className="pb-3 pr-4 text-right">Top 3</th>
                <th className="pb-3 pr-4 text-right">AI Cites</th>
                <th className="pb-3 text-right">BOFU</th>
              </tr>
            </thead>
            <tbody>
              {mockVisibility
                .slice(-7)
                .reverse()
                .map((row) => (
                  <tr
                    key={row.date}
                    className="border-t border-border hover:bg-card-hover transition-colors"
                  >
                    <td className="py-2.5 pr-4 text-muted">{row.date}</td>
                    <td className="py-2.5 pr-4 text-right text-white">
                      {row.organic_sessions}
                    </td>
                    <td className="py-2.5 pr-4 text-right">
                      {row.keywords_top10}
                    </td>
                    <td className="py-2.5 pr-4 text-right">
                      {row.keywords_top3}
                    </td>
                    <td className="py-2.5 pr-4 text-right">
                      {row.ai_citations}
                    </td>
                    <td className="py-2.5 text-right">
                      {row.bofu_keywords_ranking}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
