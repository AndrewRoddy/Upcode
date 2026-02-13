"use client";

import { useState, useEffect } from "react";

export default function HeroBanner() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const wasDismissed = localStorage.getItem("upcode-hero-dismissed");
    setDismissed(!!wasDismissed);
  }, []);

  const dismiss = () => {
    setDismissed(true);
    localStorage.setItem("upcode-hero-dismissed", "1");
  };

  if (dismissed) return null;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-accent/20 via-card to-upvote/10 border border-accent/20 rounded-2xl p-6 sm:p-8">
      <button
        onClick={dismiss}
        className="absolute top-3 right-3 text-muted hover:text-foreground text-lg leading-none"
        aria-label="Dismiss"
      >
        &times;
      </button>

      <div className="max-w-lg">
        <h1 className="text-2xl sm:text-3xl font-bold mb-3">
          The website that builds{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-upvote">
            itself
          </span>
        </h1>
        <p className="text-muted text-sm sm:text-base leading-relaxed mb-4">
          Propose changes to this website, vote on your favorites, and the
          top-voted proposal gets{" "}
          <span className="text-foreground font-medium">vibe coded</span> into
          the site every day at midnight.
        </p>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1.5 bg-card/50 rounded-full px-3 py-1.5 border border-border">
            <span className="w-2 h-2 rounded-full bg-accent" />
            Propose changes
          </div>
          <div className="flex items-center gap-1.5 bg-card/50 rounded-full px-3 py-1.5 border border-border">
            <span className="w-2 h-2 rounded-full bg-upvote" />
            Community votes
          </div>
          <div className="flex items-center gap-1.5 bg-card/50 rounded-full px-3 py-1.5 border border-border">
            <span className="w-2 h-2 rounded-full bg-success" />
            Winner gets built
          </div>
        </div>
      </div>

      {/* Decorative background elements */}
      <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute -right-5 -top-5 w-20 h-20 bg-upvote/5 rounded-full blur-2xl" />
    </div>
  );
}
