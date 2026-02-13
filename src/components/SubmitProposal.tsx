"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "./Toast";

const CATEGORIES = [
  { value: "feature", label: "Feature", emoji: "+" },
  { value: "bug", label: "Bug Fix", emoji: "!" },
  { value: "design", label: "Design", emoji: "*" },
  { value: "performance", label: "Performance", emoji: ">" },
  { value: "content", label: "Content", emoji: "#" },
  { value: "other", label: "Other", emoji: "?" },
];

export default function SubmitProposal({
  onSubmitted,
  onAuthRequired,
}: {
  onSubmitted: () => void;
  onAuthRequired: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("feature");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onAuthRequired();
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to submit");
        return;
      }

      setTitle("");
      setDescription("");
      setCategory("feature");
      setExpanded(false);
      onSubmitted();
      toast("Proposal submitted! It starts with your upvote.");
    } catch {
      setError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (!expanded) {
    return (
      <button
        onClick={() => (user ? setExpanded(true) : onAuthRequired())}
        className="w-full bg-card hover:bg-card-hover border border-border border-dashed rounded-xl p-4 text-left transition-colors group"
      >
        <span className="text-muted group-hover:text-foreground transition-colors">
          + Propose a change to upcode...
        </span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card border border-accent/30 rounded-xl p-5 space-y-4 animate-fade-in"
    >
      <div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What should we build?"
          className="w-full bg-transparent text-lg font-semibold placeholder:text-muted/50 focus:outline-none"
          autoFocus
          required
          maxLength={200}
        />
      </div>

      <div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the change in detail. What should it look like? How should it work?"
          className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-accent transition-colors resize-none"
          rows={4}
          required
          maxLength={2000}
        />
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-muted">Be specific - this will be the build brief</span>
          <span className={`text-[10px] tabular-nums ${description.length > 1800 ? "text-danger" : "text-muted"}`}>
            {description.length}/2000
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => setCategory(cat.value)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              category === cat.value
                ? "border-accent bg-accent/20 text-accent"
                : "border-border text-muted hover:border-accent/50"
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="text-danger text-sm bg-danger/10 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="text-sm text-muted hover:text-foreground transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || !title || !description}
          className="bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
        >
          {submitting ? "Submitting..." : "Submit Proposal"}
        </button>
      </div>
    </form>
  );
}
