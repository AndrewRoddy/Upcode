import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-16 py-8">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-accent to-upvote flex items-center justify-center text-white font-bold text-[10px]">
              U
            </div>
            <span className="text-sm font-bold tracking-tight">
              up<span className="text-accent">code</span>
            </span>
          </div>

          <nav className="flex items-center gap-4 text-xs text-muted">
            <Link
              href="/"
              className="hover:text-foreground transition-colors"
            >
              Home
            </Link>
            <Link
              href="/history"
              className="hover:text-foreground transition-colors"
            >
              History
            </Link>
            <Link
              href="/about"
              className="hover:text-foreground transition-colors"
            >
              About
            </Link>
          </nav>

          <p className="text-xs text-muted">
            Built by the community, one vote at a time
          </p>
        </div>
      </div>
    </footer>
  );
}
