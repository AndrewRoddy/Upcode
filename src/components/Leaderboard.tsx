"use client";

import { useState, useEffect } from "react";

type LeaderboardUser = {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  proposalCount: number;
  voteCount: number;
  commentCount: number;
  karma: number;
};

export default function Leaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users/leaderboard")
      .then((r) => r.json())
      .then((data) => setUsers(data.leaderboard))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="h-5 bg-border rounded w-1/2 mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 animate-pulse">
              <div className="w-6 h-6 bg-border rounded-full" />
              <div className="h-4 bg-border rounded flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (users.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <h3 className="text-sm font-semibold mb-3 text-muted uppercase tracking-wide">
        Top Contributors
      </h3>
      <div className="space-y-2.5">
        {users.slice(0, 5).map((user, i) => (
          <div key={user.id} className="flex items-center gap-2.5">
            <span className="text-xs text-muted w-4 text-right font-mono">
              {i + 1}
            </span>
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.displayName[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.username}</p>
            </div>
            <span className="text-xs text-muted tabular-nums">
              {user.karma}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex justify-between text-[10px] text-muted uppercase tracking-wide">
          <span>User</span>
          <span>Karma</span>
        </div>
      </div>
    </div>
  );
}
