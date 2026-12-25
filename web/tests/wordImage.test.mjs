import test from "node:test";
import assert from "node:assert/strict";
import { prepareWordImage } from "../lib/wordImage.ts";

const jpeg = new File([new Uint8Array(120000)], "photo.jpg", { type: "image/jpeg" });

function browser(t, width, height, result) {
  const canvas = {
    getContext: () => ({ drawImage() {} }),
    toBlob: callback => callback(result),
  };
  const bitmap = { width, height, close: t.mock.fn() };
  globalThis.createImageBitmap = t.mock.fn(async () => bitmap);
  globalThis.document = { createElement: () => canvas };
  t.after(() => {
    delete globalThis.createImageBitmap;
    delete globalThis.document;
  });
  return { canvas, bitmap };
}

test("縦長写真は長辺800pxでWebP化し、デコードした画像を解放する", async t => {
  const { canvas, bitmap } = browser(t, 1200, 2400, new Blob(["small"], { type: "image/webp" }));
  const file = await prepareWordImage(jpeg);
  assert.deepEqual([canvas.width, canvas.height], [400, 800]);
  assert.equal(file.type, "image/webp");
  assert.match(file.name, /\.webp$/);
  assert.equal(bitmap.close.mock.callCount(), 1);
});

test("容量が増える場合とWebP非対応の場合は元のファイルを返す", async t => {
  const { canvas } = browser(t, 640, 480, new Blob([jpeg], { type: "image/webp" }));
  assert.equal(await prepareWordImage(jpeg), jpeg);
  assert.deepEqual([canvas.width, canvas.height], [640, 480]);
  canvas.toBlob = cb => cb(new Blob(["png"], { type: "image/png" }));
  assert.equal(await prepareWordImage(jpeg), jpeg);
});

test("アニメーション画像はデコードせずに保持する", async t => {
  browser(t, 1000, 1000, null);
  const apng = new File([new Uint8Array(12), "acTL"], "animated.png", { type: "image/png" });
  assert.equal(await prepareWordImage(apng), apng);
  assert.equal(globalThis.createImageBitmap.mock.callCount(), 0);
});
