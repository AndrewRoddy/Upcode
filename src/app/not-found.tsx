import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center py-20">
      <div className="text-6xl font-bold mb-4">
        <span className="text-accent">4</span>
        <span className="text-upvote">0</span>
        <span className="text-accent">4</span>
      </div>
      <h1 className="text-xl font-semibold mb-2">Page not found</h1>
      <p className="text-muted text-sm mb-6">
        This page hasn&apos;t been vibe coded yet.
      </p>
      <Link
        href="/"
        className="bg-accent hover:bg-accent-hover text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors inline-block"
      >
        Back to Home
      </Link>
    </div>
  );
}
