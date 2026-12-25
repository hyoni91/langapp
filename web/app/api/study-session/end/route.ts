import { getDecodedSessionOrRedirect } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { syncStudy } from "@/lib/studySession";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { uid } = await getDecodedSessionOrRedirect();
  const user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
  if (!user) return NextResponse.json({ error: "Unknown user" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (typeof body?.sessionId !== "string") {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }
  await syncStudy(user.id, { stop: body.sessionId });
  return new Response(null, { status: 204 });
}
