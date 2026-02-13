"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";

type UserProfile = {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  createdAt: string;
  totalScore: number;
  proposalCount: number;
  voteCount: number;
  commentCount: number;
  proposals: {
    id: string;
    title: string;
    score: number;
    status: string;
    category: string;
    commentCount: number;
    createdAt: string;
  }[];
};

const STATUS_BADGE: Record<string, { label: string; class: string }> = {
  completed: { label: "SHIPPED", class: "bg-success/20 text-success" },
  building: { label: "BUILDING", class: "bg-upvote/20 text-upvote" },
  open: { label: "", class: "" },
};

export default function UserProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/users/${username}`)
      .then((r) => {
        if (!r.ok) {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((data) => data && setProfile(data.user))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-card rounded-full" />
          <div className="space-y-2">
            <div className="h-6 bg-card rounded w-40" />
            <div className="h-4 bg-card rounded w-24" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="text-center py-20 text-muted">
        <p className="text-lg font-medium">User not found</p>
        <Link href="/" className="text-accent hover:underline text-sm mt-2 inline-block">
          Back to home
        </Link>
      </div>
    );
  }

  const joinDate = new Date(profile.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/"
        className="text-sm text-muted hover:text-foreground transition-colors inline-flex items-center gap-1 mb-6"
      >
        &larr; Back
      </Link>

      {/* Profile Header */}
      <div className="flex items-center gap-4 mb-6">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
          style={{ backgroundColor: profile.avatarColor }}
        >
          {profile.displayName[0].toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{profile.displayName}</h1>
          <p className="text-muted text-sm">
            @{profile.username} &middot; Joined {joinDate}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        <StatCard label="Proposals" value={profile.proposalCount} />
        <StatCard label="Total Score" value={profile.totalScore} />
        <StatCard label="Votes Cast" value={profile.voteCount} />
        <StatCard label="Comments" value={profile.commentCount} />
      </div>

      {/* Proposals */}
      <h2 className="text-lg font-semibold mb-4">Proposals</h2>
      {profile.proposals.length === 0 ? (
        <p className="text-muted text-sm py-8 text-center">
          No proposals yet.
        </p>
      ) : (
        <div className="space-y-3">
          {profile.proposals.map((p) => {
            const badge = STATUS_BADGE[p.status];
            return (
              <Link
                key={p.id}
                href={`/proposal/${p.id}`}
                className="block bg-card hover:bg-card-hover border border-border rounded-xl p-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">
                      {p.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted">
                      <span className="text-upvote font-medium">
                        {p.score} pts
                      </span>
                      <span>{p.commentCount} comments</span>
                      <span>{p.category}</span>
                    </div>
                  </div>
                  {badge && badge.label && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${badge.class}`}
                    >
                      {badge.label}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3 text-center">
      <p className="text-lg font-bold tabular-nums">{value}</p>
      <p className="text-[10px] text-muted uppercase tracking-wide">
        {label}
      </p>
    </div>
  );
}
