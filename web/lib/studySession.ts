import { prisma } from "@/lib/prisma";
import type { StudySession } from "@prisma/client";
import { BREAK_MS, studyClock } from "./studyClock";

type Action = "start" | "resume" | "check" | { stop: string };

export async function syncStudy(firebaseUid: string, action: Action) {
  return prisma.$transaction(async (tx) => {
    // タブの同時起動と終了通知を利用者ごとに直列化する。
    const [setting] = await tx.$queryRaw<{ userId: string; minutesPerSession: number | null }[]>`
      SELECT u.id AS "userId", t."minutesPerSession"
      FROM "User" u
      LEFT JOIN "TimeLimitSetting" t ON t."userId" = u.id
      WHERE u."firebaseUid" = ${firebaseUid}
      FOR UPDATE OF u
    `;
    if (!setting) return null;
    const { userId } = setting;
    const limit = (setting.minutesPerSession ?? 20) * 60_000;
    const now = Date.now();
    // 長期利用者でも全履歴を取得せず、直近の休憩までを読む。
    const rows: StudySession[] = [];
    let cursor = now;
    while (true) {
      const batch = await tx.studySession.findMany({
        where: { userId },
        orderBy: [{ startedAt: "desc" }, { id: "desc" }],
        take: 32,
        ...(rows.length ? { cursor: { id: rows[rows.length - 1].id }, skip: 1 } : {}),
      });
      for (const row of batch) {
        if (row.endedAt && cursor - row.endedAt.getTime() >= BREAK_MS) break;
        rows.push(row);
        cursor = row.startedAt.getTime();
      }
      if (batch.length < 32 || rows.at(-1)?.id !== batch.at(-1)?.id) break;
    }
    const clock = studyClock(rows, now, limit);
    const latest = rows[0];
    let sessionId: string | null = null;
    if (latest?.endedAt === null) {
      const stop = typeof action === "object" && action.stop === latest.id;
      const keep = clock.running && !stop;
      if (keep) sessionId = latest.id;
      if (!keep || action === "resume" || action === "start") {
        await tx.studySession.update({
          where: { id: latest.id },
          data: {
            endedAt: keep ? null : new Date(clock.end),
            durationSec: Math.max(0, Math.floor((clock.end - latest.startedAt.getTime()) / 1000)),
          },
        });
      }
    }
    if (!sessionId && !clock.rest &&
        (action === "start" || (action === "resume" && !clock.fresh))) {
      const row = await tx.studySession.create({
        data: { userId, startedAt: new Date(now), durationSec: 0 },
      });
      sessionId = row.id;
    }
    return { userId, clock: { sessionId, remaining: clock.remaining, rest: clock.rest } };
  });
}
