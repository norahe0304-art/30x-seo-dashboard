"use client";

import { Card, MetricCard, SectionHeader, DemoDataBadge } from "@/components/card";
import {
  mockDaily,
  mockChannels,
  mockKeywords,
  mockInsights,
} from "@/lib/mock-data";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function DailyPage() {
  const d = mockDaily;

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Daily Pulse"
        subtitle={`${d.date} \u2014 vs 30-day average`}
        badge={<DemoDataBadge />}
      />

      {/* Status Banner */}
      <div
        className={`flex items-center justify-between rounded-xl px-5 py-3 border-l-4 ${
          d.sessionsChange >= 0
            ? "bg-accent-green/5 border-accent-green"
            : "bg-accent-red/5 border-accent-red"
        }`}
      >
        <span className="text-xs text-muted uppercase tracking-widest">
          Performance Status
        </span>
        <span
          className={`text-sm font-semibold ${
            d.sessionsChange >= 0 ? "text-accent-green" : "text-accent-red"
          }`}
        >
          {d.sessionsChange >= 0 ? "ABOVE" : "BELOW"} BASELINE
        </span>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Sessions"
          value={d.sessions.toLocaleString()}
          change={d.sessionsChange}
        />
        <MetricCard
          label="Users"
          value={d.users.toLocaleString()}
          change={d.usersChange}
        />
        <MetricCard
          label="Bounce Rate"
          value={`${(d.bounceRate * 100).toFixed(1)}%`}
          change={-3.2}
          changeLabel="vs avg (lower is better)"
        />
        <MetricCard
          label="Conversions"
          value={d.conversions.toString()}
          change={25.0}
        />
      </div>

      {/* Channel Acquisition */}
      <Card>
        <h3 className="text-white font-semibold mb-4">Channel Acquisition</h3>
        <div className="space-y-3">
          {mockChannels.map((ch) => (
            <div key={ch.channel} className="flex items-center gap-4">
              <span className="text-sm text-muted w-36 shrink-0">
                {ch.channel}
              </span>
              <div className="flex-1 bg-primary-light rounded-full h-2">
                <div
                  className="bg-accent-blue rounded-full h-2 transition-all"
                  style={{ width: `${ch.share}%` }}
                />
              </div>
              <span className="text-sm text-white w-12 text-right">
                {ch.sessions}
              </span>
              <span className="text-xs text-muted w-12 text-right">
                {ch.share.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Top Keywords */}
      <Card>
        <h3 className="text-white font-semibold mb-4">
          Top Keywords (GSC, 3d)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] text-muted uppercase tracking-widest">
                <th className="pb-3 pr-4">Keyword</th>
                <th className="pb-3 pr-4 text-right">Position</th>
                <th className="pb-3 pr-4 text-right">Change</th>
                <th className="pb-3 pr-4 text-right">Clicks</th>
                <th className="pb-3 pr-4 text-right">Impr</th>
                <th className="pb-3 text-right">CTR</th>
              </tr>
            </thead>
            <tbody>
              {mockKeywords.map((kw) => {
                const delta = kw.previousPosition - kw.position;
                const improved = delta > 0;
                const declined = delta < 0;
                return (
                  <tr
                    key={kw.keyword}
                    className="border-t border-border hover:bg-card-hover transition-colors"
                  >
                    <td className="py-3 pr-4 text-white">{kw.keyword}</td>
                    <td className="py-3 pr-4 text-right">#{kw.position}</td>
                    <td className="py-3 pr-4 text-right">
                      {improved && (
                        <span className="text-accent-green flex items-center justify-end gap-1">
                          <ArrowUpRight className="w-3 h-3" />+{delta}
                        </span>
                      )}
                      {declined && (
                        <span className="text-accent-red flex items-center justify-end gap-1">
                          <ArrowDownRight className="w-3 h-3" />{delta}
                        </span>
                      )}
                      {!improved && !declined && (
                        <span className="text-muted">\u2014</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right">{kw.clicks}</td>
                    <td className="py-3 pr-4 text-right">
                      {kw.impressions.toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      {(kw.ctr * 100).toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Actionable Insights */}
      <Card>
        <h3 className="text-white font-semibold mb-4">Actionable Insights</h3>
        <div className="space-y-4">
          {mockInsights.map((ins, i) => (
            <div
              key={i}
              className="border-b border-border last:border-0 pb-4 last:pb-0"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base">{ins.icon}</span>
                <span className="text-[10px] text-muted uppercase tracking-widest">
                  {ins.category}
                </span>
              </div>
              <p className="text-sm text-white">{ins.text}</p>
              <p className="text-sm text-accent-blue mt-1">
                &rarr; {ins.action}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
