"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Proposal = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  score: number;
  userVote: number;
  commentCount: number;
  createdAt: string;
  wonAt: string | null;
  completedAt: string | null;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarColor: string;
  };
};

const STATUS_LABELS: Record<string, { label: string; class: string }> = {
  completed: { label: "SHIPPED", class: "bg-success/20 text-success" },
  building: { label: "BUILDING", class: "bg-upvote/20 text-upvote" },
  winning: { label: "WINNER", class: "bg-accent/20 text-accent" },
};

export default function HistoryPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/proposals?status=all&sort=new")
      .then((r) => r.json())
      .then((data) => {
        setProposals(
          data.proposals.filter(
            (p: Proposal) =>
              p.status === "completed" ||
              p.status === "building" ||
              p.status === "winning"
          )
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm text-muted hover:text-foreground transition-colors inline-flex items-center gap-1 mb-4"
        >
          &larr; Back
        </Link>
        <h1 className="text-2xl font-bold">Build History</h1>
        <p className="text-muted text-sm mt-1">
          Past proposals that were vibe coded into the site
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-5 animate-pulse"
            >
              <div className="h-5 bg-border rounded w-1/2 mb-3" />
              <div className="h-4 bg-border rounded w-full mb-2" />
              <div className="h-3 bg-border rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : proposals.length === 0 ? (
        <div className="text-center py-16 text-muted">
          <p className="text-lg font-medium mb-1">No builds yet</p>
          <p className="text-sm">
            Check back after the first daily build completes!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((proposal) => {
            const statusInfo = STATUS_LABELS[proposal.status];
            return (
              <Link
                key={proposal.id}
                href={`/proposal/${proposal.id}`}
                className="block bg-card hover:bg-card-hover border border-border rounded-xl p-5 transition-colors animate-fade-in"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold">{proposal.title}</h3>
                  {statusInfo && (
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${statusInfo.class}`}
                    >
                      {statusInfo.label}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted line-clamp-2 mb-3">
                  {proposal.description}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="font-medium text-upvote">
                    {proposal.score} votes
                  </span>
                  <span>{proposal.commentCount} comments</span>
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] text-white font-bold"
                      style={{
                        backgroundColor: proposal.author.avatarColor,
                      }}
                    >
                      {proposal.author.displayName[0].toUpperCase()}
                    </div>
                    {proposal.author.username}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
