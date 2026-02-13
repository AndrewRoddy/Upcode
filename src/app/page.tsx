"use client";

import { useState, useEffect, useCallback } from "react";
import CountdownTimer from "@/components/CountdownTimer";
import SubmitProposal from "@/components/SubmitProposal";
import ProposalCard from "@/components/ProposalCard";
import AuthModal from "@/components/AuthModal";
import CurrentlyBuilding from "@/components/CurrentlyBuilding";
import Leaderboard from "@/components/Leaderboard";
import SiteStats from "@/components/SiteStats";
import HeroBanner from "@/components/HeroBanner";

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

const SORTS = [
  { value: "hot", label: "Hot" },
  { value: "new", label: "New" },
  { value: "top", label: "Top" },
];

export default function Home() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("hot");
  const [category, setCategory] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [showAuth, setShowAuth] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProposals = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sort, status: "open" });
      if (category) params.set("category", category);
      if (search) params.set("search", search);
      const res = await fetch(`/api/proposals?${params}`);
      const data = await res.json();
      setProposals(data.proposals);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [sort, category, search]);

  useEffect(() => {
    fetchProposals();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchProposals, 30000);
    return () => clearInterval(interval);
  }, [fetchProposals]);

  return (
    <div className="flex gap-6">
      {/* Main Content */}
      <div className="flex-1 min-w-0 space-y-6">
        <HeroBanner />
        <CurrentlyBuilding />
        <CountdownTimer />

        <SubmitProposal
          onSubmitted={fetchProposals}
          onAuthRequired={() => setShowAuth(true)}
        />

        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search proposals..."
            className="w-full bg-card border border-border rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { value: "", label: "All" },
            { value: "feature", label: "Features" },
            { value: "bug", label: "Bugs" },
            { value: "design", label: "Design" },
            { value: "performance", label: "Performance" },
            { value: "content", label: "Content" },
          ].map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`text-xs px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors ${
                category === cat.value
                  ? "border-accent bg-accent/20 text-accent"
                  : "border-border text-muted hover:border-accent/50 hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1 bg-card rounded-lg p-1 border border-border">
            {SORTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSort(s.value)}
                className={`text-sm px-3 py-1.5 rounded-md transition-colors ${
                  sort === s.value
                    ? "bg-accent text-white"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-muted">
            {proposals.length} proposal{proposals.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-4 animate-pulse"
              >
                <div className="flex gap-3">
                  <div className="w-10 space-y-2">
                    <div className="w-5 h-5 bg-border rounded mx-auto" />
                    <div className="w-6 h-4 bg-border rounded mx-auto" />
                    <div className="w-5 h-5 bg-border rounded mx-auto" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-border rounded w-3/4" />
                    <div className="h-4 bg-border rounded w-full" />
                    <div className="h-3 bg-border rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))
          ) : proposals.length === 0 ? (
            <div className="text-center py-16 text-muted">
              <div className="text-4xl mb-3">
                {"{"}...{"}"}
              </div>
              <p className="text-lg font-medium mb-1">No proposals yet</p>
              <p className="text-sm">
                Be the first to propose a change to upcode!
              </p>
            </div>
          ) : (
            proposals.map((proposal, i) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                rank={i + 1}
                onAuthRequired={() => setShowAuth(true)}
              />
            ))
          )}
        </div>
      </div>

      {/* Sidebar */}
      <aside className="hidden lg:block w-72 flex-shrink-0 space-y-4">
        <SiteStats />
        <Leaderboard />

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-2 text-muted uppercase tracking-wide">
            How it works
          </h3>
          <ol className="space-y-2 text-xs text-muted">
            <li className="flex gap-2">
              <span className="text-accent font-bold">1.</span>
              Propose a change to this site
            </li>
            <li className="flex gap-2">
              <span className="text-accent font-bold">2.</span>
              Community votes all day
            </li>
            <li className="flex gap-2">
              <span className="text-accent font-bold">3.</span>
              Top vote gets built at midnight
            </li>
            <li className="flex gap-2">
              <span className="text-accent font-bold">4.</span>
              Change ships to the live site
            </li>
          </ol>
        </div>
      </aside>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
