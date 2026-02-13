import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  // Get currently building proposal
  const building = await prisma.proposal.findFirst({
    where: { status: "building" },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarColor: true,
        },
      },
      _count: { select: { comments: true } },
    },
  });

  // Get last completed proposal
  const lastCompleted = await prisma.proposal.findFirst({
    where: { status: "completed" },
    orderBy: { completedAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarColor: true,
        },
      },
    },
  });

  // Get current leader (top open proposal)
  const leader = await prisma.proposal.findFirst({
    where: { status: "open" },
    orderBy: { score: "desc" },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarColor: true,
        },
      },
    },
  });

  return NextResponse.json({
    building: building
      ? {
          ...building,
          commentCount: building._count.comments,
          _count: undefined,
        }
      : null,
    lastCompleted,
    leader,
  });
}
