import test from "node:test";
import assert from "node:assert/strict";
import { studyClock, BREAK_MS } from "../lib/studyClock.ts";

const minute = 60_000;
const limit = 20 * minute;
const origin = Date.UTC(2026, 0, 1);
const date = m => new Date(origin + m * minute);
const closed = (a, b) => ({ startedAt: date(a), endedAt: date(b) });
const open = (a, seconds) => ({ startedAt: date(a), endedAt: null, durationSec: seconds });
const clock = (m, ...rows) => studyClock(rows, +date(m), limit);

test("正解やページ移動で同期しても終了時刻は変わらない", () => {
  for (const m of [0, 2, 7, 19]) {
    const result = clock(m, open(0, m * 60));
    assert.equal(result.running, true);
    assert.equal(result.remaining + m * minute, limit);
  }
});

test("短い休憩が複数あっても利用時間を合算する", () => {
  assert.equal(clock(19, open(18, 55), closed(13, 15), closed(0, 10)).remaining, 7 * minute);
});

test("休憩がちょうど10分になったら設定時間に戻す", () => {
  const rows = [closed(0, 10)];
  assert.equal(studyClock(rows, +date(20) - 1, limit).remaining, 10 * minute);
  assert.equal(clock(20, ...rows).fresh, true);
  assert.equal(clock(20, ...rows).remaining, limit);
});

test("10分利用、3分休憩、10分利用後は再起動しても33分まで休憩", () => {
  const first = closed(0, 10);
  assert.equal(clock(23, open(13, 590), first).rest, BREAK_MS);
  const rows = [closed(13, 23), first];
  assert.equal(clock(29, ...rows).rest, 4 * minute);
  assert.equal(studyClock(rows, +date(33) - 1, limit).rest, 1);
  assert.equal(clock(33, ...rows).remaining, limit);
});

test("終了通知が欠落しても最後の同期から30秒で停止する", () => {
  assert.equal(clock(8, open(0, 300)).remaining, 14.5 * minute);
  assert.equal(clock(16, open(0, 300)).fresh, true);
});

test("遅れた終了通知でも休憩の起点は時間切れの瞬間", () => {
  assert.equal(clock(24, open(0, 1195)).rest, 6 * minute);
});
