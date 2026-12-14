/* Tezyoz — reyting jadvali: Supabase (onlayn) yoki brauzer (mahalliy) */
(function (root) {
  "use strict";

  const MODES = { time: [15, 30, 60, 120], words: [10, 25, 50, 100] };
  const LANGS = ["en", "uz", "uzc", "ru"];

  /** Ismni tozalash: 2–20 belgi, ortiqcha bo'shliqlarsiz. Yaroqsiz bo'lsa null */
  function cleanName(s) {
    const n = String(s == null ? "" : s).trim().replace(/\s+/g, " ");
    if (n.length < 2 || n.length > 20 || /[<>]/.test(n)) return null;
    return n;
  }

  /** Natija reytingga yuborilishi mumkinmi */
  function eligible(r) {
    return !!MODES[r.mode] && MODES[r.mode].includes(r.n) && LANGS.includes(r.lang) &&
      r.wpm >= 1 && r.wpm <= 350 && r.acc >= 75 && r.acc <= 100;
  }

  const category = (e) => [e.mode, e.n, e.lang, e.punc ? 1 : 0, e.num ? 1 : 0].join("-");

  /** Davr boshlanishi (ms): day — bugun, week — so'nggi 7 kun, all — hammasi */
  function since(period, now) {
    if (period === "day") { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime(); }
    if (period === "week") return now - 7 * 864e5;
    return 0;
  }

  /** Har bir o'yinchining eng yaxshi natijasi, tezlik bo'yicha saralangan */
  function rank(entries, f, now, limit) {
    const t = since(f.period, now), cat = category(f), best = new Map();
    for (const e of entries) {
      if (category(e) !== cat || new Date(e.created_at).getTime() < t) continue;
      const k = String(e.name).toLowerCase(), b = best.get(k);
      if (!b || e.wpm > b.wpm || (e.wpm === b.wpm && e.acc > b.acc)) best.set(k, e);
    }
    return [...best.values()].sort((a, b) => b.wpm - a.wpm || b.acc - a.acc).slice(0, limit || 50);
  }

  /** Reyting ombori: config to'liq bo'lsa Supabase, aks holda localStorage */
  function create(cfg, store) {
    const url = cfg && cfg.supabaseUrl ? String(cfg.supabaseUrl).replace(/\/+$/, "") : "";
    const key = cfg && cfg.supabaseKey ? String(cfg.supabaseKey) : "";
    const online = !!(url && key);
    const headers = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };

    async function submit(e) {
      const row = { name: e.name, wpm: e.wpm, raw: e.raw, acc: e.acc, cons: e.cons, mode: e.mode, n: e.n, lang: e.lang, punc: !!e.punc, num: !!e.num };
      if (online) {
        const r = await fetch(url + "/rest/v1/scores", { method: "POST", headers: Object.assign({ Prefer: "return=minimal" }, headers), body: JSON.stringify(row) });
        if (!r.ok) throw new Error("Server javobi: " + r.status);
        return;
      }
      const all = store("tz-board") || [];
      all.push(Object.assign(row, { created_at: new Date().toISOString() }));
      store("tz-board", all.slice(-1000));
    }

    async function list(f) {
      const now = Date.now();
      if (!online) return rank(store("tz-board") || [], f, now);
      const q = new URLSearchParams({
        select: "name,wpm,acc,created_at,mode,n,lang,punc,num",
        mode: "eq." + f.mode, n: "eq." + f.n, lang: "eq." + f.lang,
        punc: "eq." + !!f.punc, num: "eq." + !!f.num, order: "wpm.desc", limit: "500"
      });
      const t = since(f.period, now);
      if (t) q.append("created_at", "gte." + new Date(t).toISOString());
      const r = await fetch(url + "/rest/v1/scores?" + q, { headers });
      if (!r.ok) throw new Error("Server javobi: " + r.status);
      return rank(await r.json(), f, now);
    }

    return { online, submit, list };
  }

  const api = { MODES, cleanName, eligible, since, rank, create };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TZBoard = api;
})(typeof window !== "undefined" ? window : this);
