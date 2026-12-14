const test = require("node:test");
const assert = require("node:assert/strict");
const B = require("../js/board.js");

test("cleanName: ismni tekshirish", () => {
  assert.equal(B.cleanName("  Ali   Valiyev "), "Ali Valiyev");
  assert.equal(B.cleanName("a"), null);
  assert.equal(B.cleanName("x".repeat(21)), null);
  assert.equal(B.cleanName("<b>hi</b>"), null);
  assert.equal(B.cleanName(undefined), null);
});

test("eligible: faqat standart rejim va 75%+ aniqlik", () => {
  const ok = { mode: "time", n: 30, lang: "uz", wpm: 60, acc: 95 };
  assert.equal(B.eligible(ok), true);
  assert.equal(B.eligible({ ...ok, n: 45 }), false);
  assert.equal(B.eligible({ ...ok, acc: 70 }), false);
  assert.equal(B.eligible({ ...ok, wpm: 400 }), false);
  assert.equal(B.eligible({ ...ok, mode: "quote" }), false);
});

test("rank: har bir o'yinchining eng yaxshisi, tur va davr bo'yicha", () => {
  const now = Date.parse("2026-12-14T12:00:00Z");
  const base = { mode: "time", n: 30, lang: "en", punc: false, num: false };
  const e = (name, wpm, acc, daysAgo, extra) => ({ ...base, name, wpm, acc, created_at: new Date(now - daysAgo * 864e5).toISOString(), ...extra });
  const rows = [
    e("Ali", 50, 90, 0), e("ali", 70, 95, 2), e("Vali", 70, 98, 0), e("Gani", 90, 99, 10),
    e("Sora", 120, 99, 0, { lang: "ru" })
  ];
  const all = B.rank(rows, { ...base, period: "all" }, now);
  assert.deepEqual(all.map((x) => [x.name, x.wpm]), [["Gani", 90], ["Vali", 70], ["ali", 70]]);
  const week = B.rank(rows, { ...base, period: "week" }, now);
  assert.deepEqual(week.map((x) => x.name), ["Vali", "ali"]);
});

test("create: Supabase sozlanmagan bo'lsa mahalliy saqlaydi", async () => {
  const mem = {};
  const store = (k, v) => (v === undefined ? mem[k] : (mem[k] = v));
  const b = B.create({ supabaseUrl: "", supabaseKey: "" }, store);
  assert.equal(b.online, false);
  await b.submit({ name: "Ali", wpm: 60, raw: 65, acc: 96, cons: 80, mode: "time", n: 30, lang: "uz", punc: false, num: false });
  const list = await b.list({ mode: "time", n: 30, lang: "uz", punc: false, num: false, period: "day" });
  assert.equal(list.length, 1);
  assert.equal(list[0].name, "Ali");
});
