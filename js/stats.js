/* Tezyoz — sof hisoblash funksiyalari (brauzer va Node uchun) */
(function (root) {
  "use strict";

  /** To'g'ri yozilgan belgilar: to'liq to'g'ri so'zlar + bo'shliqlar + joriy so'zning to'g'ri boshlanishi */
  function correctChars(words, typed, wi) {
    let c = 0;
    for (let i = 0; i < wi; i++) if (typed[i] === words[i]) c += words[i].length + 1;
    const cur = typed[wi] || "";
    if (words[wi] !== undefined && words[wi].startsWith(cur)) c += cur.length;
    return c;
  }

  /** Daqiqadagi so'zlar soni (1 so'z = 5 belgi) */
  function wpm(chars, seconds) {
    return seconds > 0 ? chars / 5 / (seconds / 60) : 0;
  }

  /** Aniqlik foizda (0–100) */
  function accuracy(ok, bad) {
    const t = ok + bad;
    return t ? (ok / t) * 100 : 0;
  }

  /** Barqarorlik: 100 * (1 - variatsiya koeffitsienti), 0..100 oralig'ida */
  function consistency(values) {
    if (!values.length) return 0;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    if (!mean) return 0;
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
    return Math.max(0, Math.min(100, (1 - sd / mean) * 100));
  }

  /** Yakunlangan so'zlar bo'yicha belgilar: to'g'ri / xato / ortiqcha / tushib qolgan */
  function charStats(words, typed, count) {
    const r = { ok: 0, bad: 0, extra: 0, missed: 0 };
    for (let i = 0; i < count; i++) {
      const w = words[i], t = typed[i] || "";
      const n = Math.max(w.length, t.length);
      for (let j = 0; j < n; j++) {
        if (j >= w.length) r.extra++;
        else if (j >= t.length) r.missed++;
        else if (t[j] === w[j]) r.ok++;
        else r.bad++;
      }
    }
    return r;
  }

  /** Xato yozilgan so'zlar ro'yxati (takrorlarsiz) */
  function mistakes(words, typed, count, limit) {
    const seen = new Set(), out = [];
    for (let i = 0; i < count && out.length < (limit || 30); i++) {
      if (typed[i] !== words[i] && !seen.has(words[i])) {
        seen.add(words[i]);
        out.push({ word: words[i], typed: typed[i] || "" });
      }
    }
    return out;
  }

  const api = { correctChars, wpm, accuracy, consistency, charStats, mistakes };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TZStats = api;
})(typeof window !== "undefined" ? window : this);
