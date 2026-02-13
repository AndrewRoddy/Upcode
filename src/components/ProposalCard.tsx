"use client";

import Link from "next/link";
import VoteButton from "./VoteButton";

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
  author: {
    id: string;
    username: string;
    displayName: string;
    avatarColor: string;
  };
};

const CATEGORY_COLORS: Record<string, string> = {
  feature: "bg-accent/20 text-accent",
  bug: "bg-danger/20 text-danger",
  design: "bg-purple-500/20 text-purple-400",
  performance: "bg-yellow-500/20 text-yellow-400",
  content: "bg-emerald-500/20 text-emerald-400",
  other: "bg-muted/20 text-muted",
};

function timeAgo(date: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function ProposalCard({
  proposal,
  rank,
  onAuthRequired,
}: {
  proposal: Proposal;
  rank: number;
  onAuthRequired: () => void;
}) {
  const categoryClass =
    CATEGORY_COLORS[proposal.category] || CATEGORY_COLORS.other;

  return (
    <div
      className="flex gap-3 p-4 bg-card hover:bg-card-hover border border-border rounded-xl transition-all animate-fade-in group"
      style={{ animationDelay: `${rank * 30}ms` }}
    >
      <VoteButton
        proposalId={proposal.id}
        initialScore={proposal.score}
        initialUserVote={proposal.userVote}
        onAuthRequired={onAuthRequired}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 mb-1">
          {rank <= 3 && proposal.status === "open" && (
            <span
              className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                rank === 1
                  ? "bg-upvote/20 text-upvote"
                  : rank === 2
                    ? "bg-gray-400/20 text-gray-400"
                    : "bg-amber-700/20 text-amber-600"
              }`}
            >
              #{rank}
            </span>
          )}
          {proposal.status === "completed" && (
            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-success/20 text-success">
              SHIPPED
            </span>
          )}
          {proposal.status === "building" && (
            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-upvote/20 text-upvote animate-pulse">
              BUILDING
            </span>
          )}
        </div>

        <Link
          href={`/proposal/${proposal.id}`}
          className="block group-hover:text-accent transition-colors"
        >
          <h3 className="font-semibold text-[15px] leading-snug mb-1">
            {proposal.title}
          </h3>
        </Link>

        <p className="text-sm text-muted line-clamp-2 mb-2">
          {proposal.description}
        </p>

        <div className="flex items-center gap-3 text-xs text-muted">
          <span className={`px-2 py-0.5 rounded-full ${categoryClass}`}>
            {proposal.category}
          </span>

          <Link
            href={`/user/${proposal.author.username}`}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] text-white font-bold"
              style={{ backgroundColor: proposal.author.avatarColor }}
            >
              {proposal.author.displayName[0].toUpperCase()}
            </div>
            <span>{proposal.author.username}</span>
          </Link>

          <Link
            href={`/proposal/${proposal.id}`}
            className="flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {proposal.commentCount}
          </Link>

          <span>{timeAgo(proposal.createdAt)}</span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              navigator.clipboard.writeText(
                `${window.location.origin}/proposal/${proposal.id}`
              );
            }}
            className="ml-auto opacity-0 group-hover:opacity-100 hover:text-foreground transition-all"
            title="Copy link"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
