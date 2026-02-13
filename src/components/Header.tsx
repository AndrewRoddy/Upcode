"use client";

import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import AuthModal from "./AuthModal";
import Link from "next/link";

export default function Header() {
  const { user, logout, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl flex items-center justify-between px-4 h-14">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-upvote flex items-center justify-center text-white font-bold text-sm group-hover:scale-105 transition-transform">
              U
            </div>
            <span className="text-lg font-bold tracking-tight">
              up<span className="text-accent">code</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              href="/history"
              className="text-sm text-muted hover:text-foreground transition-colors px-3 py-1.5 rounded-lg hover:bg-card"
            >
              History
            </Link>
            <Link
              href="/about"
              className="text-sm text-muted hover:text-foreground transition-colors px-3 py-1.5 rounded-lg hover:bg-card hidden sm:block"
            >
              About
            </Link>

            {loading ? (
              <div className="w-20 h-8 rounded-lg bg-card animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {user.displayName[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-medium hidden sm:block">
                    {user.displayName}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="text-xs text-muted hover:text-danger transition-colors px-2 py-1 rounded hover:bg-card"
                >
                  Log out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="bg-accent hover:bg-accent-hover text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
              >
                Sign In
              </button>
            )}
          </nav>
        </div>
      </header>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
