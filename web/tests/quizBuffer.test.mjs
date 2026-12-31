import test from "node:test";
import assert from "node:assert/strict";
import { createQuizBuffer } from "../lib/quizBuffer.ts";

const quiz = { question: { id: "one" }, options: [] };

test("先読み中に回答しても同じ問題を二重取得しない", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(quiz));
  const buffer = createQuizBuffer();
  buffer.preload();
  buffer.preload();
  assert.deepEqual(await buffer.take(new AbortController().signal), quiz);
  assert.equal(fetch.mock.callCount(), 1);
});

test("先読みが失敗したら通常の取得を試す", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(quiz));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }));
  const buffer = createQuizBuffer();
  buffer.preload(true);
  assert.deepEqual(await buffer.take(new AbortController().signal), quiz);
  assert.equal(fetch.mock.callCount(), 2);
});

test("画面を離れたら先読みを中止し、次回は新しい問題を取得する", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(quiz));
  const buffer = createQuizBuffer();
  buffer.preload(true);
  buffer.clear();
  assert.equal(fetch.mock.calls[0].arguments[1].signal.aborted, true);
  await buffer.take(new AbortController().signal);
  assert.equal(fetch.mock.callCount(), 2);
});

test("休憩中の403応答では問題を渡さない", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 403 }));
  const buffer = createQuizBuffer();
  buffer.preload();
  await assert.rejects(buffer.take(new AbortController().signal), /Quiz unavailable/);
});
