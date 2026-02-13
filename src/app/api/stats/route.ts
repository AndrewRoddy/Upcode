import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [totalProposals, totalVotes, totalUsers, completedCount] =
    await Promise.all([
      prisma.proposal.count(),
      prisma.vote.count(),
      prisma.user.count(),
      prisma.proposal.count({ where: { status: "completed" } }),
    ]);

  return NextResponse.json({
    totalProposals,
    totalVotes,
    totalUsers,
    completedCount,
  });
}
