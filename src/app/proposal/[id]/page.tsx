"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useAuth } from "@/context/AuthContext";
import VoteButton from "@/components/VoteButton";
import AuthModal from "@/components/AuthModal";
import Link from "next/link";

type Author = {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
};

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
  author: Author;
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  user: Author;
  parentId: string | null;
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
  return `${days}d ago`;
}

export default function ProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/proposals/${id}`).then((r) => r.json()),
      fetch(`/api/proposals/${id}/comments`).then((r) => r.json()),
    ]).then(([pData, cData]) => {
      setProposal(pData.proposal);
      setComments(cData.comments);
      setLoading(false);
    });
  }, [id]);

  const submitComment = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) {
        setShowAuth(true);
        return;
      }
      if (!commentText.trim()) return;

      setSubmitting(true);
      try {
        const res = await fetch(`/api/proposals/${id}/comments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: commentText }),
        });
        const data = await res.json();
        if (res.ok) {
          setComments((prev) => [...prev, data.comment]);
          setCommentText("");
        }
      } finally {
        setSubmitting(false);
      }
    },
    [user, commentText, id]
  );

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
        <div className="h-4 bg-card rounded w-20" />
        <div className="h-8 bg-card rounded w-3/4" />
        <div className="h-24 bg-card rounded" />
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="text-center py-20 text-muted">
        <p className="text-lg font-medium">Proposal not found</p>
        <Link href="/" className="text-accent hover:underline text-sm mt-2 inline-block">
          Back to home
        </Link>
      </div>
    );
  }

  const categoryClass =
    CATEGORY_COLORS[proposal.category] || CATEGORY_COLORS.other;

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/"
        className="text-sm text-muted hover:text-foreground transition-colors inline-flex items-center gap-1 mb-4"
      >
        &larr; Back
      </Link>

      <div className="flex gap-4 mb-8">
        <VoteButton
          proposalId={proposal.id}
          initialScore={proposal.score}
          initialUserVote={proposal.userVote}
          onAuthRequired={() => setShowAuth(true)}
        />

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs px-2 py-0.5 rounded-full ${categoryClass}`}>
              {proposal.category}
            </span>
            {proposal.status === "completed" && (
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-success/20 text-success">
                SHIPPED
              </span>
            )}
            {proposal.status === "building" && (
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-upvote/20 text-upvote animate-pulse">
                BUILDING
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold mb-3">{proposal.title}</h1>

          <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed mb-4">
            {proposal.description}
          </p>

          <div className="flex items-center gap-3 text-sm text-muted">
            <div className="flex items-center gap-1.5">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-bold"
                style={{ backgroundColor: proposal.author.avatarColor }}
              >
                {proposal.author.displayName[0].toUpperCase()}
              </div>
              <span>{proposal.author.username}</span>
            </div>
            <span>{timeAgo(proposal.createdAt)}</span>

            {user && user.id === proposal.author.id && proposal.status === "open" && (
              <button
                onClick={async () => {
                  if (!confirm("Delete this proposal?")) return;
                  const res = await fetch(`/api/proposals/${id}`, {
                    method: "DELETE",
                  });
                  if (res.ok) {
                    window.location.href = "/";
                  }
                }}
                className="ml-auto text-xs text-danger/60 hover:text-danger transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <h2 className="text-lg font-semibold mb-4">
          Comments ({comments.length})
        </h2>

        <form onSubmit={submitComment} className="mb-6">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={
              user ? "Share your thoughts..." : "Sign in to comment"
            }
            className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-accent transition-colors resize-none mb-2"
            rows={3}
            onClick={() => !user && setShowAuth(true)}
          />
          {user && commentText.trim() && (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="bg-accent hover:bg-accent-hover disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
              >
                {submitting ? "Posting..." : "Comment"}
              </button>
            </div>
          )}
        </form>

        <div className="space-y-4">
          {comments.length === 0 ? (
            <p className="text-center text-muted py-8 text-sm">
              No comments yet. Be the first to share your thoughts!
            </p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="bg-card border border-border rounded-lg p-4 animate-fade-in"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-bold"
                    style={{ backgroundColor: comment.user.avatarColor }}
                  >
                    {comment.user.displayName[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-medium">
                    {comment.user.username}
                  </span>
                  <span className="text-xs text-muted">
                    {timeAgo(comment.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
