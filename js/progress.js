/* Tezyoz — statistika sahifasi uchun hisob-kitoblar (DOM'siz, testlanadi) */
(function (root) {
  "use strict";

  const LANG_OF = { en: "en", uz: "uz", "uz-kirill": "uzc", ru: "ru" };

  /* eski yozuvlarda faqat "vaqt 30s · en · ..." degan yorliq bor: undan rejim va tilni topamiz */
  function parseLabel(t) {
    const parts = String(t || "").split(" · ");
    const head = parts[0] || "";
    let mode = "custom", n = 0;
    let m;
    if ((m = head.match(/^vaqt (\d+)s$/))) { mode = "time"; n = +m[1]; }
    else if ((m = head.match(/^(\d+) so'z$/))) { mode = "words"; n = +m[1]; }
    else if (head === "maqol") mode = "quote";
    else if (head.startsWith("xatolar mashqi")) mode = "practice";
    const lang = LANG_OF[parts[1]] || "";
    return { mode, n, lang };
  }

  /* yaroqli yozuvlar, eskidan yangiga emas — yangidan eskiga (saqlangan tartibda) */
  function normalize(hist) {
    if (!Array.isArray(hist)) return [];
    return hist
      .filter((r) => r && typeof r === "object" && isFinite(r.d) && isFinite(r.wpm) && isFinite(r.acc))
      .map((r) => {
        const p = parseLabel(r.t);
        const mode = r.mode || p.mode, n = +r.n || p.n;
        let sec = +r.sec;
        if (!(sec > 0)) sec = mode === "time" && n ? n : 0;
        return { d: +r.d, t: String(r.t || ""), wpm: +r.wpm, acc: +r.acc, raw: +r.raw || 0, cons: +r.cons || 0, sec, mode, n, lang: r.lang || p.lang };
      });
  }

  function filter(list, f) {
    f = f || {};
    return list.filter((r) => (!f.lang || f.lang === "all" || r.lang === f.lang) && (!f.mode || f.mode === "all" || r.mode === f.mode));
  }

  const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

  function summary(list) {
    const w = list.map((r) => r.wpm);
    const last = list.slice(0, 10), prev = list.slice(10, 20);
    return {
      count: list.length,
      seconds: list.reduce((s, r) => s + (r.sec || 0), 0),
      best: w.length ? Math.max(...w) : 0,
      avg: avg(w),
      acc: avg(list.map((r) => r.acc)),
      last10: avg(last.map((r) => r.wpm)),
      prev10: prev.length >= 3 ? avg(prev.map((r) => r.wpm)) : null
    };
  }

  /* mahalliy sana kaliti: 2026-12-14 */
  function dayKey(ts) {
    const x = new Date(ts), p = (v) => String(v).padStart(2, "0");
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
  }
  function addDays(ts, k) { const x = new Date(ts); x.setDate(x.getDate() + k); return x.getTime(); }

  function daily(list) {
    const m = {};
    for (const r of list) { const k = dayKey(r.d); m[k] = (m[k] || 0) + 1; }
    return m;
  }

  /* ketma-ket kunlar: bugun yoki kecha mashq qilingan bo'lsa joriy seriya davom etadi */
  function streak(list, now) {
    const days = new Set(list.map((r) => dayKey(r.d)));
    now = now || Date.now();
    let cur = 0, t = now;
    if (!days.has(dayKey(t))) t = addDays(t, -1);
    while (days.has(dayKey(t))) { cur++; t = addDays(t, -1); }
    const sorted = [...days].sort();
    let best = 0, run = 0, prev = null;
    for (const k of sorted) {
      const d = new Date(k + "T12:00:00").getTime();
      run = prev !== null && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    return { current: cur, longest: best, days: days.size };
  }

  /* oxirgi k ta natijaning o'rtachasi (eskidan yangiga tartibda beriladi) */
  function movingAvg(values, k) {
    return values.map((_, i) => avg(values.slice(Math.max(0, i - k + 1), i + 1)));
  }

  function groups(list) {
    const m = new Map();
    for (const r of list) {
      const g = m.get(r.t) || { t: r.t, n: 0, sum: 0, best: 0, acc: 0 };
      g.n++; g.sum += r.wpm; g.best = Math.max(g.best, r.wpm); g.acc += r.acc;
      m.set(r.t, g);
    }
    return [...m.values()]
      .map((g) => ({ t: g.t, n: g.n, avg: g.sum / g.n, best: g.best, acc: g.acc / g.n }))
      .sort((a, b) => b.n - a.n || b.best - a.best);
  }

  /* "tz-best-time-30-uz-1-0-normal-apos" → o'qiladigan yorliq */
  const LANG_NAME = { en: "en", uz: "uz", uzc: "uz-kirill", ru: "ru" };
  const QLEN = { all: "hammasi", short: "qisqa", medium: "o'rta", long: "uzun" };
  function bestLabel(key) {
    const p = String(key).replace(/^tz-best-/, "").split("-");
    const [mode, n, lang, punc, num, diff, apos] = p;
    if (!LANG_NAME[lang]) return null;
    const head = mode === "time" ? `vaqt ${n}s` : mode === "words" ? `${n} so'z` : mode === "quote" ? `maqol (${QLEN[n] || n})` : null;
    if (!head) return null;
    const ex = [punc === "1" ? "belgilar" : "", num === "1" ? "raqamlar" : "", apos === "apos" ? "o' g'" : "", diff === "expert" ? "ekspert" : diff === "master" ? "usta" : ""].filter(Boolean);
    return { mode, lang, label: [head, LANG_NAME[lang], ...ex].join(" · ") };
  }

  function toCSV(list) {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const rows = list.map((r) => [new Date(r.d).toISOString(), q(r.t), r.wpm, r.raw || "", r.acc, r.cons || "", r.sec || ""].join(","));
    return ["sana,test,wpm,xom,aniqlik,barqarorlik,soniya", ...rows].join("\n");
  }

  const api = { parseLabel, normalize, filter, summary, dayKey, daily, streak, movingAvg, groups, bestLabel, toCSV };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TZProgress = api;
})(typeof window !== "undefined" ? window : globalThis);
