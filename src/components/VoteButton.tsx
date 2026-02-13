"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

type Props = {
  proposalId: string;
  initialScore: number;
  initialUserVote: number;
  onAuthRequired: () => void;
};

export default function VoteButton({
  proposalId,
  initialScore,
  initialUserVote,
  onAuthRequired,
}: Props) {
  const { user } = useAuth();
  const [score, setScore] = useState(initialScore);
  const [userVote, setUserVote] = useState(initialUserVote);
  const [animating, setAnimating] = useState<"up" | "down" | null>(null);

  const vote = async (value: number) => {
    if (!user) {
      onAuthRequired();
      return;
    }

    const newValue = userVote === value ? 0 : value;
    const optimisticScore = score - userVote + newValue;

    setScore(optimisticScore);
    setUserVote(newValue);
    setAnimating(value === 1 ? "up" : "down");
    setTimeout(() => setAnimating(null), 300);

    try {
      const res = await fetch(`/api/proposals/${proposalId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: newValue }),
      });
      const data = await res.json();
      if (res.ok) {
        setScore(data.score);
        setUserVote(data.userVote);
      }
    } catch {
      setScore(initialScore);
      setUserVote(initialUserVote);
    }
  };

  return (
    <div className="flex flex-col items-center gap-0.5 min-w-[40px]">
      <button
        onClick={() => vote(1)}
        className={`p-1 rounded transition-colors ${
          userVote === 1
            ? "text-upvote"
            : "text-muted hover:text-upvote"
        } ${animating === "up" ? "animate-pulse-vote" : ""}`}
        aria-label="Upvote"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill={userVote === 1 ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 4l-8 8h5v8h6v-8h5z" />
        </svg>
      </button>

      <span
        className={`text-sm font-bold tabular-nums ${
          userVote === 1
            ? "text-upvote"
            : userVote === -1
              ? "text-downvote"
              : "text-foreground"
        }`}
      >
        {score}
      </span>

      <button
        onClick={() => vote(-1)}
        className={`p-1 rounded transition-colors ${
          userVote === -1
            ? "text-downvote"
            : "text-muted hover:text-downvote"
        } ${animating === "down" ? "animate-pulse-vote" : ""}`}
        aria-label="Downvote"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill={userVote === -1 ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20l8-8h-5V4H9v8H4z" />
        </svg>
      </button>
    </div>
  );
}
