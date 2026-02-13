import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Must be logged in" }, { status: 401 });
  }

  const { id } = await params;
  const { value } = await req.json();

  if (value !== 1 && value !== -1 && value !== 0) {
    return NextResponse.json({ error: "Invalid vote value" }, { status: 400 });
  }

  const proposal = await prisma.proposal.findUnique({ where: { id } });
  if (!proposal) {
    return NextResponse.json(
      { error: "Proposal not found" },
      { status: 404 }
    );
  }

  const existingVote = await prisma.vote.findUnique({
    where: { userId_proposalId: { userId: user.id, proposalId: id } },
  });

  let scoreDelta = 0;

  if (value === 0 && existingVote) {
    // Remove vote
    scoreDelta = -existingVote.value;
    await prisma.vote.delete({ where: { id: existingVote.id } });
  } else if (existingVote) {
    // Update vote
    scoreDelta = value - existingVote.value;
    await prisma.vote.update({
      where: { id: existingVote.id },
      data: { value },
    });
  } else if (value !== 0) {
    // New vote
    scoreDelta = value;
    await prisma.vote.create({
      data: { userId: user.id, proposalId: id, value },
    });
  }

  const updated = await prisma.proposal.update({
    where: { id },
    data: { score: { increment: scoreDelta } },
  });

  return NextResponse.json({
    score: updated.score,
    userVote: value,
  });
}
