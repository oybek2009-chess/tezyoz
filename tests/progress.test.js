const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../js/progress.js");

const day = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();

test("eski yorliqdan rejim va til topiladi", () => {
  assert.deepEqual(P.parseLabel("vaqt 30s · en · belgilar"), { mode: "time", n: 30, lang: "en" });
  assert.deepEqual(P.parseLabel("25 so'z · uz-kirill"), { mode: "words", n: 25, lang: "uzc" });
  assert.deepEqual(P.parseLabel("maqol · ru"), { mode: "quote", n: 0, lang: "ru" });
  assert.equal(P.parseLabel("o'z matni").mode, "custom");
  assert.equal(P.parseLabel("xatolar mashqi · uz").mode, "practice");
});

test("normalize buzuq yozuvlarni tashlaydi va eski yozuvga vaqt qo'shadi", () => {
  const l = P.normalize([{ d: 1, t: "vaqt 60s · en", wpm: 50, acc: 90 }, null, { d: "x", wpm: 1, acc: 1 }, { d: 2, t: "10 so'z · uz", wpm: 40, acc: 95, sec: 12.5, mode: "words", lang: "uz" }]);
  assert.equal(l.length, 2);
  assert.equal(l[0].sec, 60);
  assert.equal(l[0].lang, "en");
  assert.equal(l[1].sec, 12.5);
  assert.deepEqual(P.normalize("yo'q"), []);
});

test("summary va filter", () => {
  const l = P.normalize([
    { d: 3, t: "vaqt 15s · en", wpm: 80, acc: 100 },
    { d: 2, t: "vaqt 15s · uz", wpm: 40, acc: 90 },
    { d: 1, t: "10 so'z · en", wpm: 60, acc: 80, sec: 10 }
  ]);
  const s = P.summary(l);
  assert.equal(s.count, 3);
  assert.equal(s.best, 80);
  assert.equal(s.avg, 60);
  assert.equal(s.seconds, 40);
  assert.equal(s.prev10, null);
  assert.equal(P.filter(l, { lang: "en" }).length, 2);
  assert.equal(P.filter(l, { lang: "en", mode: "time" }).length, 1);
  assert.equal(P.filter(l, { lang: "all", mode: "all" }).length, 3);
  assert.equal(P.summary([]).best, 0);
});

test("streak: joriy va eng uzun seriya", () => {
  const l = [day(2026, 12, 14), day(2026, 12, 13), day(2026, 12, 13, 9), day(2026, 12, 12), day(2026, 12, 5), day(2026, 12, 4)].map((d) => ({ d, wpm: 1, acc: 1 }));
  assert.deepEqual(P.streak(l, day(2026, 12, 14, 20)), { current: 3, longest: 3, days: 5 });
  // bugun hali yozilmagan, kecha yozilgan — seriya uzilmaydi
  assert.equal(P.streak(l, day(2026, 12, 15, 8)).current, 3);
  assert.equal(P.streak(l, day(2026, 12, 16, 8)).current, 0);
  // oy almashishi
  const m = [day(2026, 11, 30), day(2026, 12, 1)].map((d) => ({ d, wpm: 1, acc: 1 }));
  assert.equal(P.streak(m, day(2026, 12, 1)).longest, 2);
});

test("daily, movingAvg, groups", () => {
  const l = P.normalize([
    { d: day(2026, 12, 14), t: "vaqt 30s · en", wpm: 50, acc: 90 },
    { d: day(2026, 12, 14, 8), t: "vaqt 30s · en", wpm: 70, acc: 100 },
    { d: day(2026, 12, 13), t: "maqol · uz", wpm: 30, acc: 80 }
  ]);
  assert.deepEqual(P.daily(l), { "2026-12-14": 2, "2026-12-13": 1 });
  assert.deepEqual(P.movingAvg([10, 20, 30, 40], 2), [10, 15, 25, 35]);
  const g = P.groups(l);
  assert.equal(g[0].t, "vaqt 30s · en");
  assert.equal(g[0].n, 2);
  assert.equal(g[0].avg, 60);
  assert.equal(g[0].best, 70);
});

test("rekord kalitidan yorliq", () => {
  assert.deepEqual(P.bestLabel("tz-best-time-30-uz-1-0-normal-apos"), { mode: "time", lang: "uz", label: "vaqt 30s · uz · belgilar · o' g'" });
  assert.equal(P.bestLabel("tz-best-quote-short-ru-0-0-expert").label, "maqol (qisqa) · ru · ekspert");
  assert.equal(P.bestLabel("tz-best-custom-0-en-0-0-normal"), null);
  assert.equal(P.bestLabel("tz-best-time-30-xx-0-0-normal"), null);
});

test("CSV eksport", () => {
  const csv = P.toCSV([{ d: Date.UTC(2026, 11, 14), t: 'a "b"', wpm: 50, acc: 90, raw: 55, cons: 70, sec: 30 }]);
  assert.equal(csv.split("\n")[1], '2026-12-14T00:00:00.000Z,"a ""b""",50,55,90,70,30');
});
