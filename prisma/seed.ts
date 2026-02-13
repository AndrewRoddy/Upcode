import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create demo users
  const passwordHash = await bcrypt.hash("demo", 10);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        username: "vibemaster",
        displayName: "Vibe Master",
        passwordHash,
        avatarColor: "#6366f1",
      },
    }),
    prisma.user.create({
      data: {
        username: "designqueen",
        displayName: "Design Queen",
        passwordHash,
        avatarColor: "#ec4899",
      },
    }),
    prisma.user.create({
      data: {
        username: "devguru",
        displayName: "Dev Guru",
        passwordHash,
        avatarColor: "#22c55e",
      },
    }),
    prisma.user.create({
      data: {
        username: "pixelpusher",
        displayName: "Pixel Pusher",
        passwordHash,
        avatarColor: "#f97316",
      },
    }),
    prisma.user.create({
      data: {
        username: "bugfixer",
        displayName: "Bug Fixer",
        passwordHash,
        avatarColor: "#ef4444",
      },
    }),
  ]);

  // Create proposals
  const proposals = [
    {
      title: "Add dark/light mode toggle",
      description:
        "Let users switch between dark and light themes. The current dark theme is great, but some people prefer light mode during the day. Add a toggle in the header that persists their preference.",
      category: "design",
      authorId: users[1].id,
      score: 42,
    },
    {
      title: "Real-time vote counter with animations",
      description:
        "When someone votes on a proposal, show a smooth animation of the number changing. Maybe even add a little particle effect for upvotes. Would make voting feel more satisfying and encourage engagement.",
      category: "feature",
      authorId: users[0].id,
      score: 38,
    },
    {
      title: "Add proposal tags and filtering",
      description:
        "Let proposal authors add custom tags (like #ui, #api, #accessibility) and allow filtering the feed by tags. This would help organize proposals as the community grows.",
      category: "feature",
      authorId: users[2].id,
      score: 31,
    },
    {
      title: "Show a live 'building' progress bar",
      description:
        "When the daily winner is being built, show a progress indicator on the homepage. Maybe integrate with GitHub commits or just have a manual status update. Would be cool to see the changes happening in real-time.",
      category: "feature",
      authorId: users[3].id,
      score: 27,
    },
    {
      title: "Fix mobile layout overflow on long titles",
      description:
        "On mobile, proposals with really long titles cause horizontal scrolling. The text should truncate with ellipsis or wrap properly. Tested on iPhone 14 and Pixel 7.",
      category: "bug",
      authorId: users[4].id,
      score: 19,
    },
    {
      title: "Add user reputation/karma system",
      description:
        "Track users' contributions - proposals submitted, votes cast, proposals that won. Show a reputation score on their profile. Maybe even add badges for milestones like 'First Win' or 'Top Contributor'.",
      category: "feature",
      authorId: users[0].id,
      score: 24,
    },
    {
      title: "Improve page load speed with SSR",
      description:
        "The homepage currently loads proposals client-side which causes a flash of empty content. Move to server-side rendering for the initial load. Will improve SEO too.",
      category: "performance",
      authorId: users[2].id,
      score: 15,
    },
    {
      title: "Add an 'About' page explaining how upcode works",
      description:
        "New visitors might not understand the concept. Create a simple about page that explains: 1) Anyone can propose changes, 2) Community votes daily, 3) Top proposal gets built. Include some FAQ too.",
      category: "content",
      authorId: users[1].id,
      score: 11,
    },
    {
      title: "Markdown support in proposal descriptions",
      description:
        "Allow proposal authors to use markdown formatting - headers, bold, italic, code blocks, bullet lists. Would make descriptions much more readable, especially for technical proposals.",
      category: "feature",
      authorId: users[3].id,
      score: 22,
    },
    {
      title: "Add notification system for winning proposals",
      description:
        "When your proposal wins the daily vote, send a notification (email or in-app). Also notify when someone comments on your proposal. Would drive engagement.",
      category: "feature",
      authorId: users[4].id,
      score: 16,
    },
  ];

  for (const proposal of proposals) {
    const created = await prisma.proposal.create({
      data: proposal,
    });

    // Add some votes
    const voters = users.filter((u) => u.id !== proposal.authorId);
    for (const voter of voters.slice(0, Math.floor(Math.random() * 4) + 1)) {
      await prisma.vote.create({
        data: {
          userId: voter.id,
          proposalId: created.id,
          value: 1,
        },
      });
    }

    // Add some comments
    if (Math.random() > 0.3) {
      const commenter = voters[Math.floor(Math.random() * voters.length)];
      await prisma.comment.create({
        data: {
          content: getRandomComment(),
          userId: commenter.id,
          proposalId: created.id,
        },
      });
    }
  }

  // Create one completed proposal
  await prisma.proposal.create({
    data: {
      title: "Add upvote/downvote system to proposals",
      description:
        "The core voting mechanic - let users upvote proposals they want to see built and downvote ones they don't. Show the net score prominently. This is the foundation of the whole site.",
      category: "feature",
      authorId: users[0].id,
      score: 89,
      status: "completed",
      wonAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("Seed data created successfully!");
}

function getRandomComment() {
  const comments = [
    "Love this idea! Would definitely make the site better.",
    "This should be priority #1 in my opinion.",
    "I was just thinking about this. +1 from me!",
    "Could we also add keyboard shortcuts while we're at it?",
    "Great suggestion. Maybe we could phase this in gradually?",
    "Yes please! I've been wanting this since day one.",
    "This would be a game changer for the community.",
    "Makes sense. The implementation shouldn't be too complex either.",
    "Agreed, but let's make sure it works well on mobile too.",
    "This + the dark mode toggle would be perfect.",
  ];
  return comments[Math.floor(Math.random() * comments.length)];
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
