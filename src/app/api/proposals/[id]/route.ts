import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();

  const proposal = await prisma.proposal.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarColor: true,
        },
      },
      _count: {
        select: { comments: true },
      },
      ...(user
        ? {
            votes: {
              where: { userId: user.id },
              select: { value: true },
            },
          }
        : {}),
    },
  });

  if (!proposal) {
    return NextResponse.json(
      { error: "Proposal not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    proposal: {
      ...proposal,
      commentCount: proposal._count.comments,
      userVote: user ? (proposal.votes?.[0]?.value ?? 0) : 0,
      _count: undefined,
      votes: undefined,
    },
  });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Must be logged in" }, { status: 401 });
  }

  const { id } = await params;
  const proposal = await prisma.proposal.findUnique({ where: { id } });

  if (!proposal) {
    return NextResponse.json(
      { error: "Proposal not found" },
      { status: 404 }
    );
  }

  if (proposal.authorId !== user.id) {
    return NextResponse.json(
      { error: "Not authorized" },
      { status: 403 }
    );
  }

  await prisma.proposal.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
