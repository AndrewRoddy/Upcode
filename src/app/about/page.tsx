import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/"
        className="text-sm text-muted hover:text-foreground transition-colors inline-flex items-center gap-1 mb-6"
      >
        &larr; Back
      </Link>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            How <span className="text-accent">upcode</span> works
          </h1>
          <p className="text-muted text-lg">
            A community-driven website that builds itself.
          </p>
        </div>

        <div className="space-y-6">
          <Step
            number={1}
            title="Propose"
            description="Anyone can submit a proposal for a change to this website. Want a new feature? A design tweak? A bug fix? Write it up and submit it."
          />
          <Step
            number={2}
            title="Vote"
            description="The community votes on proposals throughout the day. Upvote the changes you want to see, downvote the ones you don't. Every vote matters."
          />
          <Step
            number={3}
            title="Build"
            description="At midnight, the top-voted proposal wins. It gets 'vibe coded' into the site that day - the change is designed and implemented live."
          />
          <Step
            number={4}
            title="Ship"
            description="Once the change is built, it goes live on the site. The proposal is marked as 'Shipped' and moves to the history page. Then voting starts again for the next day."
          />
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-3">FAQ</h2>
          <div className="space-y-4">
            <FAQ
              q="What is 'vibe coding'?"
              a="Vibe coding means using AI to help build the feature based on the community's description. The proposal description serves as the creative brief."
            />
            <FAQ
              q="Can I vote on my own proposal?"
              a="Yes! When you submit a proposal, it automatically gets your upvote. You can also vote on everyone else's proposals."
            />
            <FAQ
              q="What happens to proposals that don't win?"
              a="They stay in the queue. If a proposal doesn't win today, it can win tomorrow. Votes carry over. The most popular ideas will eventually rise to the top."
            />
            <FAQ
              q="How do I get started?"
              a="Create an account (just a username and password), then you can start proposing and voting right away!"
            />
            <FAQ
              q="Is the source code available?"
              a="This entire site was built through the upcode process itself. Every change is a community decision."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/20 text-accent flex items-center justify-center font-bold text-lg">
        {number}
      </div>
      <div>
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        <p className="text-muted text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function FAQ({ q, a }: { q: string; a: string }) {
  return (
    <div>
      <p className="font-medium text-sm mb-1">{q}</p>
      <p className="text-sm text-muted leading-relaxed">{a}</p>
    </div>
  );
}
