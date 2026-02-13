"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Proposal = {
  id: string;
  title: string;
  score: number;
  author: {
    displayName: string;
    avatarColor: string;
    username: string;
  };
};

type WinnerData = {
  building: Proposal | null;
  lastCompleted: Proposal | null;
  leader: Proposal | null;
};

export default function CurrentlyBuilding() {
  const [data, setData] = useState<WinnerData | null>(null);

  useEffect(() => {
    fetch("/api/proposals/winner")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return null;

  if (data.building) {
    return (
      <Link
        href={`/proposal/${data.building.id}`}
        className="block bg-gradient-to-r from-upvote/10 via-upvote/5 to-transparent border border-upvote/20 rounded-xl p-4 hover:border-upvote/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-3 h-3 bg-upvote rounded-full animate-pulse" />
            <div className="absolute inset-0 w-3 h-3 bg-upvote rounded-full animate-ping opacity-50" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-bold text-upvote uppercase tracking-wide">
                Now Building
              </span>
              <span className="text-xs text-muted">
                {data.building.score} votes
              </span>
            </div>
            <p className="text-sm font-medium truncate">
              {data.building.title}
            </p>
          </div>
          <div className="text-xs text-muted">
            by {data.building.author.username}
          </div>
        </div>
      </Link>
    );
  }

  if (data.lastCompleted) {
    return (
      <Link
        href={`/proposal/${data.lastCompleted.id}`}
        className="block bg-gradient-to-r from-success/10 via-success/5 to-transparent border border-success/20 rounded-xl p-4 hover:border-success/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center text-success text-xs">
            &#10003;
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-bold text-success uppercase tracking-wide">
                Just Shipped
              </span>
            </div>
            <p className="text-sm font-medium truncate">
              {data.lastCompleted.title}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  if (data.leader) {
    return (
      <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-transparent border border-accent/20 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
            1
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-bold text-accent uppercase tracking-wide">
                Current Leader
              </span>
              <span className="text-xs text-muted">
                {data.leader.score} votes
              </span>
            </div>
            <Link
              href={`/proposal/${data.leader.id}`}
              className="text-sm font-medium truncate block hover:text-accent transition-colors"
            >
              {data.leader.title}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
