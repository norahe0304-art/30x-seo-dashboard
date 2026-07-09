import { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-card border border-border rounded-[2rem] p-6 md:p-8 ${className}`}
    >
      {children}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  change,
  changeLabel,
}: {
  label: string;
  value: string;
  change?: number;
  changeLabel?: string;
}) {
  const isPositive = change && change > 0;
  const isNegative = change && change < 0;
  const color = isPositive
    ? "text-accent-green"
    : isNegative
      ? "text-accent-red"
      : "text-muted";
  const arrow = isPositive ? "\u25B2" : isNegative ? "\u25BC" : "";

  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="text-[10px] text-muted uppercase tracking-widest">
        {label}
      </div>
      <div className="text-2xl font-semibold text-white mt-1">{value}</div>
      {change !== undefined && (
        <div className={`text-xs mt-1 ${color}`}>
          {arrow} {Math.abs(change).toFixed(1)}% {changeLabel || "vs avg"}
        </div>
      )}
    </div>
  );
}

export function DemoDataBadge() {
  return (
    <span
      title="This page renders static sample data, not a live seo-ops agent feed"
      className="inline-block text-[10px] uppercase tracking-widest text-accent-yellow bg-accent-yellow/10 border border-accent-yellow/30 rounded-full px-2 py-0.5 align-middle"
    >
      Demo data
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  badge,
}: {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <h2 className="font-display text-2xl text-white">{title}</h2>
        {badge}
      </div>
      {subtitle && (
        <p className="text-sm text-muted mt-1">{subtitle}</p>
      )}
    </div>
  );
}
