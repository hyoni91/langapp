import assert from "node:assert/strict";
import test from "node:test";
import { canReturnTo } from "../lib/backNavigation.ts";

test("学習画面から直前のダッシュボードやホームに戻れる", () => {
  for (const path of ["/lesson", "/audioQuiz", "/post"]) {
    assert.equal(canReturnTo(path, "/dashboard"), true);
    assert.equal(canReturnTo(path, "/"), true);
  }
});

test("直接アクセス、外部URL、同じページはホームへ移動する", () => {
  for (const path of [undefined, "https://example.org/", "/api/quiz", "/lesson"]) {
    assert.equal(canReturnTo("/lesson", path), false);
  }
});

test("登録画面からログインには戻れるが認証後やログアウト後は往復しない", () => {
  assert.equal(canReturnTo("/register", "/login"), true);
  assert.equal(canReturnTo("/login", "/dashboard"), false);
  assert.equal(canReturnTo("/dashboard", "/login"), false);
});
