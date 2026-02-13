import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarColor: true,
      createdAt: true,
      _count: {
        select: {
          proposals: true,
          votes: true,
          comments: true,
        },
      },
      proposals: {
        orderBy: { score: "desc" },
        take: 20,
        include: {
          _count: { select: { comments: true } },
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const totalScore = await prisma.proposal.aggregate({
    where: { authorId: user.id },
    _sum: { score: true },
  });

  return NextResponse.json({
    user: {
      ...user,
      totalScore: totalScore._sum.score || 0,
      proposalCount: user._count.proposals,
      voteCount: user._count.votes,
      commentCount: user._count.comments,
      proposals: user.proposals.map((p) => ({
        ...p,
        commentCount: p._count.comments,
        _count: undefined,
      })),
      _count: undefined,
    },
  });
}
