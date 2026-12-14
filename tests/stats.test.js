const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../js/stats.js");

test("correctChars: to'g'ri so'zlar va bo'shliqlar sanaladi", () => {
  const words = ["salom", "dunyo", "tez"];
  assert.equal(S.correctChars(words, ["salom", "dunyo", ""], 2), 12);
  assert.equal(S.correctChars(words, ["salom", "dunyx", "te"], 2), 6 + 2);
  assert.equal(S.correctChars(words, ["salom", "dunyo", "tx"], 2), 12);
});

test("wpm: 5 belgi = 1 so'z", () => {
  assert.equal(S.wpm(250, 60), 50);
  assert.equal(S.wpm(125, 30), 50);
  assert.equal(S.wpm(10, 0), 0);
});

test("accuracy", () => {
  assert.equal(S.accuracy(9, 1), 90);
  assert.equal(S.accuracy(0, 0), 0);
});

test("consistency: bir xil tezlik = 100%", () => {
  assert.equal(S.consistency([60, 60, 60]), 100);
  assert.equal(S.consistency([]), 0);
  assert.ok(S.consistency([10, 100, 10, 100]) < 50);
});

test("charStats: to'g'ri/xato/ortiqcha/tushib qolgan", () => {
  const r = S.charStats(["abc", "de"], ["abx", "deff"], 2);
  assert.deepEqual(r, { ok: 4, bad: 1, extra: 2, missed: 0 });
  const r2 = S.charStats(["abcd"], ["ab"], 1);
  assert.deepEqual(r2, { ok: 2, bad: 0, extra: 0, missed: 2 });
});

test("mistakes: takrorsiz xato so'zlar", () => {
  const m = S.mistakes(["a", "b", "a"], ["x", "b", "y"], 3);
  assert.deepEqual(m, [{ word: "a", typed: "x" }]);
});
