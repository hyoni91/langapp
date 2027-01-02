import { getDecodedSession } from "@/lib/authServer";
import { syncStudy } from "@/lib/studySession";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  // 公開ホームではログインを要求しない。
  const session = await getDecodedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resume = request.nextUrl.searchParams.has("resume");
  const study = await syncStudy(session.uid, resume ? "resume" : "start");
  if (!study) return NextResponse.json({ error: "Unknown user" }, { status: 401 });
  return NextResponse.json(study.clock);
}
