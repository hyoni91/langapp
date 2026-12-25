export const BREAK_MS = 10 * 60_000;
export const PING_MS = 15_000;

type Segment = {
  startedAt: Date;
  endedAt: Date | null;
  durationSec: number | null;
};

// 終了通知が届かない場合も、最後の記録から最大2周期で計測を止める。
export function checkpoint(row: Segment, now: number) {
  const last = row.startedAt.getTime() + (row.durationSec ?? 0) * 1000;
  return Math.min(now, last + 2 * PING_MS);
}

// 新しい順に、連続した10分の休憩に達するまで実際の利用区間を合算する。
export function studyClock(rows: Segment[], now: number, limit: number) {
  const active = rows[0]?.endedAt === null ? rows[0] : null;
  let cursor = active ? active.startedAt.getTime() : now;
  let lastEnd = 0;
  let used = 0;
  for (const row of rows) {
    if (!row.endedAt) continue;
    const end = Math.min(cursor, row.endedAt.getTime());
    if (cursor - end >= BREAK_MS) break;
    if (!lastEnd) lastEnd = end;
    cursor = Math.min(cursor, row.startedAt.getTime());
    used += end - cursor;
  }

  const start = active?.startedAt.getTime() ?? now;
  const deadline = start + Math.max(0, limit - used);
  const end = active ? Math.min(deadline, checkpoint(active, now)) : lastEnd;
  const running = !!active && end === now && now < deadline;
  const fresh = !running && (!end || now - end >= BREAK_MS);
  const remaining = fresh ? limit : Math.max(0, limit - used - (active ? end - start : 0));
  return {
    running, fresh, end, remaining,
    rest: remaining === 0 ? Math.max(0, end + BREAK_MS - now) : 0,
  };
}
