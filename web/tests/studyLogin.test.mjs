import assert from "node:assert/strict";
import test from "node:test";

// 起動済みのローカルNext.jsを対象に STUDY_TEST_PORT=3000 node --test tests/studyLogin.test.mjs
const port = process.env.STUDY_TEST_PORT;
const origin = `http://127.0.0.1:${Number(port)}`;
const local = { skip: !port && "Set STUDY_TEST_PORT to run against a local server" };

for (const path of ["/audioQuiz", "/lesson"]) {
  test(`未ログインの ${path} はログイン画面へ移動する`, local, async () => {
    const res = await fetch(origin + path, { redirect: "manual" });
    assert.equal(res.status, 307);
    const location = new URL(res.headers.get("location"), origin);
    assert.equal(location.pathname, "/login");
    assert.equal(location.searchParams.get("next"), path);
  });
}

test("未ログインでもホームは表示できる", local, async () => {
  const res = await fetch(origin + "/", { redirect: "manual" });
  assert.equal(res.status, 200);
});

test("学習開始APIは未認証時にリダイレクトせず401を返す", local, async () => {
  const res = await fetch(origin + "/api/study-session/start", {
    method: "POST", redirect: "manual",
  });
  assert.equal(res.status, 401);
});
