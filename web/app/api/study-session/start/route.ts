import { getDecodedSessionOrRedirect } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { syncStudy } from "@/lib/studySession";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  // 公開ホームではログインを要求しない。
  if (!request.cookies.has("session")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { uid } = await getDecodedSessionOrRedirect();
  const user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
  if (!user) return NextResponse.json({ error: "Unknown user" }, { status: 401 });

  const resume = request.nextUrl.searchParams.has("resume");
  return NextResponse.json(await syncStudy(user.id, resume ? "resume" : "start"));
}
