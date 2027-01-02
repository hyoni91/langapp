import { getDecodedSessionOrRedirect } from "@/lib/authServer";
import { syncStudy } from "@/lib/studySession";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { uid } = await getDecodedSessionOrRedirect();
  const body = await request.json().catch(() => null);
  if (typeof body?.sessionId !== "string") {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }
  const study = await syncStudy(uid, { stop: body.sessionId });
  if (!study) return NextResponse.json({ error: "Unknown user" }, { status: 401 });
  return new Response(null, { status: 204 });
}
