import { getDecodedSession } from "@/lib/authServer";
import { prisma } from "@/lib/prisma";
import { syncStudy } from "@/lib/studySession";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const decoded = await getDecodedSession();
  if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { wordId, action } = (await request.json().catch(() => null)) ?? {};
  if (typeof wordId !== "string" || !wordId.trim() ||
      (action !== "learn" && action !== "quiz_end")) {
    return NextResponse.json({ error: "Invalid study event" }, { status: 400 });
  }

  const study = await syncStudy(decoded.uid, "check");
  if (!study) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (study.clock.rest > 0) {
    return NextResponse.json({ error: "休憩中です" }, { status: 403 });
  }

  // 所有者と記録済みかどうかを同じ単語の範囲で確認する。
  const userId = study.userId;
  const word = await prisma.word.findUnique({
    where: { id: wordId, userId },
    select: {
      studyEvent: { where: { userId, action }, select: { id: true }, take: 1 },
    },
  });
  if (!word) return NextResponse.json({ error: "Word not found" }, { status: 404 });
  if (word.studyEvent.length) {
    return NextResponse.json({ message: "Event already recorded" });
  }

  const event = await prisma.studyEvent.create({
    data: { userId, wordId, action, lang: "ja" },
  });
  return NextResponse.json(event, { status: 201 });
}
