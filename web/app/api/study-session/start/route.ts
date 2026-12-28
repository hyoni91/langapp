import { getDecodedSession } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { syncStudy } from "@/lib/studySession";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  // 公開ホームではログインを要求しない。
  const session = await getDecodedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await prisma.user.findUnique({ where: { firebaseUid: session.uid } });
  if (!user) return NextResponse.json({ error: "Unknown user" }, { status: 401 });

  const resume = request.nextUrl.searchParams.has("resume");
  return NextResponse.json(await syncStudy(user.id, resume ? "resume" : "start"));
}
