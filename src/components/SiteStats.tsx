"use client";

import { useState, useEffect } from "react";

type Stats = {
  totalProposals: number;
  totalVotes: number;
  totalUsers: number;
  completedCount: number;
};

export default function SiteStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <h3 className="text-sm font-semibold mb-3 text-muted uppercase tracking-wide">
        Site Stats
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <StatItem label="Proposals" value={stats.totalProposals} />
        <StatItem label="Votes" value={stats.totalVotes} />
        <StatItem label="Users" value={stats.totalUsers} />
        <StatItem label="Shipped" value={stats.completedCount} />
      </div>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <p className="text-lg font-bold tabular-nums">{value}</p>
      <p className="text-[10px] text-muted uppercase tracking-wide">{label}</p>
    </div>
  );
}
