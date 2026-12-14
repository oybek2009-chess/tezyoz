const test = require("node:test");
const assert = require("node:assert/strict");
const K = require("../js/keyboard.js");

test("baseKey: oddiy va Shift bilan yoziladigan belgilar", () => {
  assert.deepEqual(K.baseKey("a", "qwerty"), { k: "a", shift: false });
  assert.deepEqual(K.baseKey("A", "qwerty"), { k: "a", shift: true });
  assert.deepEqual(K.baseKey("?", "qwerty"), { k: "/", shift: true });
  assert.deepEqual(K.baseKey("'", "qwerty"), { k: "'", shift: false });
  assert.deepEqual(K.baseKey(" ", "ru"), { k: " ", shift: false });
  assert.deepEqual(K.baseKey("Ж", "ru"), { k: "ж", shift: true });
  assert.deepEqual(K.baseKey(",", "ru"), { k: ".", shift: true });
  assert.deepEqual(K.baseKey("ў", "uzc"), { k: "ў", shift: false });
  assert.equal(K.baseKey("ў", "qwerty"), null);
});

test("detect: matndan joylashuvni aniqlash", () => {
  assert.equal(K.detect("salom dunyo"), "qwerty");
  assert.equal(K.detect("привет мир"), "ru");
  assert.equal(K.detect("ўзбек тили"), "uzc");
});

test("weakest: eng ko'p xato qilingan tugmalar", () => {
  const w = K.weakest({ a: { n: 10, bad: 1 }, b: { n: 4, bad: 2 }, c: { n: 5, bad: 0 }, d: { n: 1, bad: 1 } }, 5, 2);
  assert.deepEqual(w.map((x) => x.k), ["b", "a"]);
});
