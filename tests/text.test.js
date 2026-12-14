const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../js/text.js");

test("translitUz: lotin → kirill", () => {
  assert.equal(T.translitUz("o'zbek"), "ўзбек");
  assert.equal(T.translitUz("g'alaba"), "ғалаба");
  assert.equal(T.translitUz("shahar"), "шаҳар");
  assert.equal(T.translitUz("choy"), "чой");
  assert.equal(T.translitUz("yo'l"), "йўл");
  assert.equal(T.translitUz("ertaga"), "эртага");
  assert.equal(T.translitUz("Bilim baxt."), "Билим бахт.");
  assert.equal(T.translitUz("san'at"), "санъат");
  assert.equal(T.translitUz("Sabr tagi sariq oltin."), "Сабр таги сариқ олтин.");
});

test("byLength: maqollarni uzunligi bo'yicha ajratish", () => {
  const list = ["a".repeat(10), "b".repeat(40), "c".repeat(60)];
  assert.deepEqual(T.byLength(list, "short"), [list[0]]);
  assert.deepEqual(T.byLength(list, "medium"), [list[1]]);
  assert.deepEqual(T.byLength(list, "long"), [list[2]]);
  assert.equal(T.byLength(list, "all").length, 3);
});

test("splitText: bo'shliqlarni tozalash", () => {
  assert.deepEqual(T.splitText("  salom\n\n dunyo\tbu  "), ["salom", "dunyo", "bu"]);
  assert.deepEqual(T.splitText("   "), []);
});
