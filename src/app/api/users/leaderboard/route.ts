import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarColor: true,
      _count: {
        select: {
          proposals: true,
          votes: true,
          comments: true,
        },
      },
    },
    orderBy: {
      proposals: { _count: "desc" },
    },
    take: 10,
  });

  const leaderboard = users.map((u) => ({
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    avatarColor: u.avatarColor,
    proposalCount: u._count.proposals,
    voteCount: u._count.votes,
    commentCount: u._count.comments,
    karma: u._count.proposals * 10 + u._count.votes * 1 + u._count.comments * 3,
  }));

  leaderboard.sort((a, b) => b.karma - a.karma);

  return NextResponse.json({ leaderboard });
}
