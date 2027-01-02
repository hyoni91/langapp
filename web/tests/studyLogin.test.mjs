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
  const html = await res.text();
  assert.match(html, /ログインしてはじめる/);
  assert.match(html, /href="\/login\?next=\/"/);
  assert.doesNotMatch(html, /href="\/dashboard"/);
  assert.equal(res.status, 200);
});

test("学習開始APIは未認証時にリダイレクトせず401を返す", local, async () => {
  const res = await fetch(origin + "/api/study-session/start", {
    method: "POST", redirect: "manual",
  });
  assert.equal(res.status, 401);
});

test("ログイン画面にはGoogleだけを表示する", local, async () => {
  const res = await fetch(origin + "/login?next=/audioQuiz");
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Googleでログイン/);
  assert.doesNotMatch(html, /メールでログイン|または|新規登録|type="(?:email|password)"|href="\/register"/);
});

for (const [path, method] of [["/api/tags", "GET"], ["/api/study-event", "POST"]]) {
  test(`未認証の ${path} は401を返す`, local, async () => {
    for (const cookie of ["", "session=invalid-test-session"]) {
      const res = await fetch(origin + path, { method, headers: { cookie }, redirect: "manual" });
      assert.equal(res.status, 401);
    }
  });
}
