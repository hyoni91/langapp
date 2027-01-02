import { getDecodedSession } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const decoded = await getDecodedSession();
  if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { firebaseUid: decoded.uid },
    select: { id: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const tags = await prisma.tag.findMany({
    where: {
      userId: user.id,
      name: { contains: req.nextUrl.searchParams.get("q") ?? "" },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(tags);
}
