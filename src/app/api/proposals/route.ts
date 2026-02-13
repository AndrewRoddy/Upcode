import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sort = searchParams.get("sort") || "hot";
  const status = searchParams.get("status") || "open";
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 20;

  const user = await getCurrentUser();

  const where: Record<string, unknown> = {};
  if (status !== "all") {
    where.status = status;
  }
  if (category) {
    where.category = category;
  }
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ];
  }

  let orderBy: Record<string, string>[] = [];
  let useHotRank = false;
  switch (sort) {
    case "new":
      orderBy = [{ createdAt: "desc" }];
      break;
    case "top":
      orderBy = [{ score: "desc" }];
      break;
    case "hot":
    default:
      useHotRank = true;
      orderBy = [{ createdAt: "desc" }];
      break;
  }

  const [proposals, total] = await Promise.all([
    prisma.proposal.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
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
    }),
    prisma.proposal.count({ where }),
  ]);

  let formatted = proposals.map((p) => ({
    ...p,
    commentCount: p._count.comments,
    userVote: user ? (p.votes?.[0]?.value ?? 0) : 0,
    _count: undefined,
    votes: undefined,
  }));

  // Hot rank: score weighted by recency (Reddit-style)
  if (useHotRank) {
    const now = Date.now();
    formatted.sort((a, b) => {
      const ageA = (now - new Date(a.createdAt).getTime()) / (1000 * 60 * 60); // hours
      const ageB = (now - new Date(b.createdAt).getTime()) / (1000 * 60 * 60);
      const hotA = a.score / Math.pow(ageA + 2, 1.5);
      const hotB = b.score / Math.pow(ageB + 2, 1.5);
      return hotB - hotA;
    });
  }

  return NextResponse.json({
    proposals: formatted,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Must be logged in" }, { status: 401 });
  }

  const { title, description, category } = await req.json();

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description are required" },
      { status: 400 }
    );
  }

  if (title.length > 200) {
    return NextResponse.json(
      { error: "Title must be under 200 characters" },
      { status: 400 }
    );
  }

  const proposal = await prisma.proposal.create({
    data: {
      title,
      description,
      category: category || "feature",
      authorId: user.id,
      score: 1,
      votes: {
        create: {
          userId: user.id,
          value: 1,
        },
      },
    },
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

  return NextResponse.json({ proposal }, { status: 201 });
}
