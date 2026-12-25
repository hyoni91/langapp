import { getJstDate, jstMonthStart } from "./time";
import { prisma } from "@/lib/prisma";

function formatHM(totalSec: number, locale: "ja" | "ko" = "ja"): string {
  const mTotal = Math.floor(totalSec / 60);
  const h = Math.floor(mTotal / 60);
  const m = mTotal % 60;
  return locale === "ja"
    ? (h === 0 ? `${m}分` : `${h}時間 ${m}分`)
    : (h === 0 ? `${m}분` : `${h}시간 ${m}분`);
}

type Summary = {
  secToday: number;
  secMonth: number;
  secTotal: number;
  todayWords: number;
  totalWords: number;
};

export async function getDashboardData(userId: string, locale: "ja" | "ko" = "ja") {
  const now = new Date();
  const { start } = getJstDate(now);
  const tomorrow = new Date(start.getTime() + 86_400_000);
  const monthStart = jstMonthStart(now);

  // セッションとイベントを別々に集計してから結合し、履歴の重複計上を防ぐ。
  const [summary] = await prisma.$queryRaw<Summary[]>`
    WITH sessions AS (
      SELECT "startedAt", COALESCE("durationSec", GREATEST(0, FLOOR(EXTRACT(
        EPOCH FROM (COALESCE("endedAt", ${now}::timestamp) - "startedAt")
      )))) AS seconds
      FROM "StudySession" WHERE "userId" = ${userId}
    ), totals AS (
      SELECT
        COALESCE(SUM(seconds) FILTER (WHERE "startedAt" >= ${start} AND "startedAt" < ${tomorrow}), 0)::float8 AS "secToday",
        COALESCE(SUM(seconds) FILTER (WHERE "startedAt" >= ${monthStart}), 0)::float8 AS "secMonth",
        COALESCE(SUM(seconds), 0)::float8 AS "secTotal"
      FROM sessions
    ), words AS (
      SELECT
        (COUNT(DISTINCT "wordId") FILTER (WHERE "createdAt" >= ${start} AND "createdAt" < ${tomorrow}))::int AS "todayWords",
        COUNT(DISTINCT "wordId")::int AS "totalWords"
      FROM "StudyEvent"
      WHERE "userId" = ${userId} AND action IN ('learn', 'quiz_end')
    )
    SELECT * FROM totals CROSS JOIN words
  `;
  const { secToday, secMonth, secTotal } = summary;

  return {
    today: {
      seconds: secToday,
      minutes: Math.floor(secToday / 60),
      label: formatHM(secToday, locale),                 // "X時間 Y分" / "X시간 Y분"
      wordCount: summary.todayWords,              // 오늘 유니크 단어 수
    },
    monthly: {
      seconds: secMonth,
      minutes: Math.floor(secMonth / 60),
      label: formatHM(secMonth, locale),
    },
    total: {
      seconds: secTotal,
      minutes: Math.floor(secTotal / 60),
      label: formatHM(secTotal, locale),
      wordCount: summary.totalWords,              // 누적 유니크 단어 수
    },
  };
}
