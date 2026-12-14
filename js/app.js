/* Tezyoz — asosiy ilova */
(function () {
  "use strict";

  const { words: WORDS, quotes: QUOTES } = window.TZWords;
  const St = window.TZStats;
  const $ = (id) => document.getElementById(id);

  /* ---------- sozlamalar va saqlash ---------- */
  const N = { time: [15, 30, 60, 120], words: [10, 25, 50, 100], quote: [] };
  const SKINS = [
    { id: "", name: "tizim bo'yicha", a: "#fafaf7", b: "#111214" },
    { id: "kun", name: "kun", a: "#fafaf7", b: "#ff6a1a" },
    { id: "tun", name: "tun", a: "#111214", b: "#ff6a1a" },
    { id: "qum", name: "qum", a: "#efe6d2", b: "#b5541c" },
    { id: "dengiz", name: "dengiz", a: "#0c2230", b: "#2ee6c8" },
    { id: "olcha", name: "olcha", a: "#2a0f17", b: "#ff8fab" },
    { id: "orman", name: "o'rmon", a: "#e8efe4", b: "#2f7d3b" }
  ];
  const store = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  };
  const S = Object.assign({ mode: "time", n: 30, lang: "en", punc: false, num: false, sound: false, skin: "" }, store("tz-cfg") || {});
  if (!N[S.mode]) S.mode = "time";
  if (S.mode !== "quote" && !N[S.mode].includes(S.n)) S.n = N[S.mode][1];

  /* ---------- holat ---------- */
  const SENT = " ";
  const inp = $("in"), wordsEl = $("words"), box = $("box"), main = $("main");
  let words = [], typed = [""], wi = 0, started = false, done = false, t0 = 0, timer = 0;
  let okK = 0, badK = 0, secKeys = 0, secErr = 0, hist = [], tabArm = false, caret = null, last = null;

  /* ---------- so'z yaratish ---------- */
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  function gen(n) {
    const out = [];
    let cap = S.punc, prev = "";
    for (let i = 0; i < n; i++) {
      let w = rnd(WORDS[S.lang]);
      if (w === prev) w = rnd(WORDS[S.lang]);
      prev = w;
      if (S.num && Math.random() < 0.12) {
        w = String(Math.floor(Math.random() * (Math.random() < 0.5 ? 100 : 10000)));
      } else if (S.punc) {
        if (cap) w = w[0].toUpperCase() + w.slice(1);
        cap = false;
        const r = Math.random();
        if (r < 0.1) { w += "."; cap = true; }
        else if (r < 0.18) w += ",";
        else if (r < 0.21) { w += "?"; cap = true; }
        else if (r < 0.23) { w += "!"; cap = true; }
        else if (r < 0.25) w += ";";
        else if (r < 0.27) w += ":";
        else if (r < 0.29) w = '"' + w + '"';
        else if (r < 0.31) w = "(" + w + ")";
        else if (r < 0.32 && w.length > 3) w = w + "-" + rnd(WORDS[S.lang]);
      }
      out.push(w);
    }
    return out;
  }
  function freshWords() {
    if (S.mode === "quote") return rnd(QUOTES[S.lang]).split(" ");
    return gen(S.mode === "time" ? 100 : S.n);
  }

  /* ---------- chizish ---------- */
  const esc = (c) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c === '"' ? "&quot;" : c);
  function wordHTML(i) {
    const w = words[i], t = typed[i] || "";
    let h = "";
    for (let j = 0; j < w.length; j++) h += `<i class="${j < t.length ? (t[j] === w[j] ? "ok" : "bad") : ""}">${esc(w[j])}</i>`;
    for (let j = w.length; j < t.length; j++) h += `<i class="ex">${esc(t[j])}</i>`;
    return h;
  }
  const cls = (i) => "w" + (i < wi && typed[i] !== words[i] ? " err" : "");
  function renderAll() {
    wordsEl.innerHTML = words.map((_, i) => `<div class="${cls(i)}">${wordHTML(i)}</div>`).join("") + '<span id="caret" class="idle"></span>';
    caret = $("caret");
  }
  function renderWord(i) {
    const el = wordsEl.children[i];
    if (!el || el === caret) return;
    el.className = cls(i);
    el.innerHTML = wordHTML(i);
  }
  function append(n) {
    const from = words.length;
    words.push(...gen(n));
    caret.insertAdjacentHTML("beforebegin", words.slice(from).map((_, k) => `<div class="w">${wordHTML(from + k)}</div>`).join(""));
  }
  function place() {
    const el = wordsEl.children[wi];
    if (!el || el === caret) return;
    const L = el.children, t = typed[wi].length;
    let x, y;
    if (t < words[wi].length) { x = L[t].offsetLeft; y = L[t].offsetTop; }
    else { const l = L[L.length - 1]; x = l.offsetLeft + l.offsetWidth; y = l.offsetTop; }
    caret.style.left = x + "px";
    caret.style.top = y + "px";
    wordsEl.style.transform = `translateY(${-Math.max(0, el.offsetTop - el.offsetHeight)}px)`;
  }
  function setLive() {
    if (S.mode === "time") $("count").textContent = started ? Math.max(0, S.n - Math.floor((performance.now() - t0) / 1000)) : S.n;
    else $("count").textContent = `${wi}/${words.length}`;
    $("lacc").textContent = started ? Math.round(St.accuracy(okK, badK)) + "%" : "";
  }

  /* ---------- ovoz ---------- */
  let actx = null;
  function beep(ok) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = ok ? "triangle" : "square";
      o.frequency.value = ok ? 900 + Math.random() * 200 : 220;
      g.gain.setValueAtTime(ok ? 0.05 : 0.04, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.03 : 0.08));
      o.connect(g).connect(actx.destination);
      o.start(t); o.stop(t + 0.09);
    } catch (e) { /* ovoz yo'q */ }
  }

  /* ---------- test jarayoni ---------- */
  function reset(same) {
    clearInterval(timer);
    words = same && last ? last.slice() : freshWords();
    last = words.slice();
    typed = [""]; wi = 0; started = false; done = false;
    okK = 0; badK = 0; secKeys = 0; secErr = 0; hist = []; tabArm = false;
    main.classList.remove("fin");
    document.body.classList.remove("typing");
    $("lwpm").textContent = "";
    wordsEl.style.transform = "";
    renderAll(); setLive();
    requestAnimationFrame(place);
    focusIn();
  }
  function start() {
    started = true;
    t0 = performance.now();
    caret.classList.remove("idle");
    document.body.classList.add("typing");
    timer = setInterval(tick, 1000);
  }
  function tick() {
    const s = hist.length + 1, sec = (performance.now() - t0) / 1000;
    const w = Math.round(St.wpm(St.correctChars(words, typed, wi), sec));
    hist.push({ s, wpm: w, raw: secKeys * 12, err: secErr });
    secKeys = 0; secErr = 0;
    $("lwpm").textContent = w + " wpm";
    setLive();
    if (S.mode === "time" && s >= S.n) finish();
  }
  function key(ok) { if (ok) okK++; else { badK++; secErr++; } secKeys++; beep(ok); }
  function onChar(c) {
    if (done) return;
    if (!started) start();
    if (c === " ") {
      if (typed[wi] === "") return;
      key(typed[wi] === words[wi]);
      wi++; typed[wi] = "";
      renderWord(wi - 1);
      if (S.mode !== "time" && wi >= words.length) return finish();
      if (S.mode === "time" && words.length - wi < 40) append(60);
    } else {
      if (typed[wi].length >= words[wi].length + 15) return;
      typed[wi] += c;
      key(words[wi][typed[wi].length - 1] === c);
      renderWord(wi);
      if (S.mode !== "time" && wi === words.length - 1 && typed[wi] === words[wi]) { wi++; typed[wi] = ""; return finish(); }
    }
    setLive(); place();
  }
  function back(whole) {
    if (done || !started) return;
    if (typed[wi] === "") {
      if (wi === 0 || typed[wi - 1] === words[wi - 1]) return;
      typed.pop(); wi--;
    }
    typed[wi] = whole ? "" : typed[wi].slice(0, -1);
    renderWord(wi); setLive(); place();
  }

  /* ---------- natija ---------- */
  function finish() {
    done = true;
    clearInterval(timer);
    document.body.classList.remove("typing");
    const elapsed = (performance.now() - t0) / 1000;
    const sec = S.mode === "time" ? S.n : Math.max(elapsed, 0.5);
    if (S.mode !== "time" && secKeys) {
      const part = Math.max(0.2, sec - hist.length);
      hist.push({ s: Math.round(sec * 10) / 10, wpm: Math.round(St.wpm(St.correctChars(words, typed, wi), sec)), raw: Math.round((secKeys * 12) / part), err: secErr });
    }
    const cs = St.charStats(words, typed, wi);
    const wpm = Math.round(St.wpm(St.correctChars(words, typed, wi), sec));
    const raw = Math.round(St.wpm(okK + badK, sec));
    const acc = Math.round(St.accuracy(okK, badK));
    const cons = Math.round(St.consistency(hist.map((h) => h.raw)));
    const label = testLabel();

    $("r-wpm").textContent = wpm;
    $("r-acc").textContent = acc + "%";
    $("r-raw").textContent = raw;
    $("r-chars").textContent = `${cs.ok}/${cs.bad}/${cs.extra}/${cs.missed}`;
    $("r-cons").textContent = cons + "%";
    $("r-time").textContent = (Math.round(sec * 10) / 10) + "s";
    $("r-type").textContent = label;

    const bk = "tz-best-" + bestKey(), prev = store(bk) || 0, isPb = wpm > prev && acc >= 75 && sec >= 5;
    if (isPb) store(bk, wpm);
    $("pb").style.display = isPb ? "inline-block" : "none";

    const m = St.mistakes(words, typed, wi, 30);
    $("mist-w").hidden = !m.length;
    $("mist").innerHTML = m.map((x) => `<span>${escS(x.word)}<s>${escS(x.typed)}</s></span>`).join("");

    const h = store("tz-hist") || [];
    h.unshift({ d: Date.now(), t: label, wpm, acc });
    store("tz-hist", h.slice(0, 50));
    renderHist();

    lastResult = `Tezyoz: ${wpm} wpm, ${acc}% aniqlik (${label})`;
    showBest();
    main.classList.add("fin");
    draw();
    $("again").focus();
  }
  let lastResult = "";
  const escS = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function testLabel() {
    const base = S.mode === "time" ? `vaqt ${S.n}s` : S.mode === "words" ? `${S.n} so'z` : "maqol";
    const ex = [S.punc && S.mode !== "quote" ? "belgilar" : "", S.num && S.mode !== "quote" ? "raqamlar" : ""].filter(Boolean);
    return [base, S.lang, ...ex].join(" · ");
  }
  function bestKey() { return [S.mode, S.mode === "quote" ? 0 : S.n, S.lang, S.punc ? 1 : 0, S.num ? 1 : 0].join("-"); }
  function showBest() {
    const b = store("tz-best-" + bestKey());
    $("best").innerHTML = `Rekord (${escS(testLabel())}): <strong>${b ? b + " wpm" : "—"}</strong>`;
  }
  function renderHist() {
    const h = store("tz-hist") || [];
    $("hist-w").hidden = !h.length;
    const fmt = (d) => { const x = new Date(d); return `${String(x.getDate()).padStart(2, "0")}.${String(x.getMonth() + 1).padStart(2, "0")} ${String(x.getHours()).padStart(2, "0")}:${String(x.getMinutes()).padStart(2, "0")}`; };
    $("hist").tBodies[0].innerHTML = h.slice(0, 10).map((r) => `<tr><td>${fmt(r.d)}</td><td>${escS(r.t)}</td><td>${+r.wpm}</td><td>${+r.acc}%</td></tr>`).join("");
  }

  /* ---------- grafik ---------- */
  const svg = $("chart");
  function draw() {
    if (!main.classList.contains("fin")) return;
    const W = svg.clientWidth, H = svg.clientHeight, p = { l: 40, r: 10, t: 22, b: 24 };
    const d = hist.length ? hist : [{ s: 1, wpm: 0, raw: 0, err: 0 }];
    const top = Math.ceil(Math.max(10, ...d.map((h) => Math.max(h.wpm, h.raw))) / 20) * 20;
    const X = (i) => p.l + (d.length < 2 ? (W - p.l - p.r) / 2 : (i * (W - p.l - p.r)) / (d.length - 1));
    const Y = (v) => p.t + (1 - v / top) * (H - p.t - p.b);
    let g = "";
    for (let k = 0; k <= 4; k++) {
      const v = (top * k) / 4, y = Y(v);
      g += `<line x1="${p.l}" x2="${W - p.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${p.l - 8}" y="${y + 4}" text-anchor="end">${Math.round(v)}</text>`;
    }
    const step = Math.max(1, Math.ceil(d.length / 8));
    d.forEach((h, i) => { if (i % step === 0 || i === d.length - 1) g += `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${h.s}</text>`; });
    const path = (k) => d.map((h, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(h[k]).toFixed(1)).join("");
    g += `<path d="${path("raw")}" fill="none" stroke="var(--mute)" stroke-width="2" stroke-linejoin="round"/>`;
    g += `<path d="${path("wpm")}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round"/>`;
    if (d.length < 2) g += `<circle cx="${X(0)}" cy="${Y(d[0].wpm)}" r="5" fill="var(--acc)"/>`;
    d.forEach((h, i) => {
      if (h.err) g += `<g stroke="var(--err)" stroke-width="2"><line x1="${X(i) - 4}" y1="6" x2="${X(i) + 4}" y2="14"/><line x1="${X(i) + 4}" y1="6" x2="${X(i) - 4}" y2="14"/></g>`;
    });
    svg.innerHTML = g;
  }
  const ro = new ResizeObserver(() => { draw(); if (!done && caret) place(); });
  ro.observe(svg); ro.observe(wordsEl);

  /* ---------- kiritish ---------- */
  function focusIn() {
    inp.value = SENT;
    inp.focus({ preventScroll: true });
    try { inp.setSelectionRange(1, 1); } catch (e) { /* ba'zi brauzerlar */ }
    box.classList.remove("blur");
  }
  inp.addEventListener("input", () => {
    const v = inp.value;
    if (v.length < SENT.length) back(false);
    else for (const c of v.slice(SENT.length)) onChar(c);
    inp.value = SENT;
    try { inp.setSelectionRange(1, 1); } catch (e) { /* */ }
  });
  inp.addEventListener("keydown", (e) => {
    $("caps").hidden = !(e.getModifierState && e.getModifierState("CapsLock"));
    if (e.key === "Backspace" && (e.ctrlKey || e.altKey || e.metaKey)) { e.preventDefault(); back(true); }
  });
  inp.addEventListener("blur", () => {
    setTimeout(() => { if (!done && document.activeElement !== inp) box.classList.add("blur"); }, 80);
  });
  box.addEventListener("click", focusIn);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); tabArm = true; $(done ? "again" : "restart").focus(); return; }
    if (e.key === "Escape") { e.preventDefault(); reset(); return; }
    if (e.key === "Enter" && tabArm) { e.preventDefault(); reset(); return; }
    tabArm = false;
    if (!done && document.activeElement !== inp && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest("button,a"))) focusIn();
  });
  document.addEventListener("mousemove", () => document.body.classList.remove("typing"));

  $("restart").addEventListener("click", (e) => { e.stopPropagation(); reset(); });
  $("again").addEventListener("click", () => reset());
  $("repeat").addEventListener("click", () => reset(true));
  $("copy").addEventListener("click", async () => {
    const b = $("copy");
    try { await navigator.clipboard.writeText(lastResult); b.textContent = "nusxalandi ✓"; }
    catch (e) { b.textContent = "nusxalab bo'lmadi"; }
    setTimeout(() => (b.textContent = "natijani nusxalash"), 1600);
  });
  $("clear").addEventListener("click", () => { store("tz-hist", []); renderHist(); });

  /* ---------- menyu ---------- */
  function renderNav() {
    $("g-n").innerHTML = N[S.mode].map((n) => `<button type="button" id="n-${n}" data-n="${n}" class="${n === S.n ? "on" : ""}">${n}</button>`).join("");
    $("g-n").hidden = $("sep-n").hidden = S.mode === "quote";
    $("g-extra").style.visibility = S.mode === "quote" ? "hidden" : "";
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === S.mode));
    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
    document.querySelectorAll("[data-k]").forEach((b) => { b.classList.toggle("on", S[b.dataset.k]); b.setAttribute("aria-pressed", String(S[b.dataset.k])); });
    $("sound").textContent = "ovoz: " + (S.sound ? "yoqiq" : "o'chiq");
    $("sound").classList.toggle("on", S.sound);
    $("sound").setAttribute("aria-pressed", String(S.sound));
    $("skins").innerHTML = SKINS.map((k) => `<button type="button" id="skin-${k.id || "auto"}" data-skin="${k.id}" class="${k.id === S.skin ? "on" : ""}" style="--a:${k.a};--b:${k.b}" title="${k.name}" aria-label="Mavzu: ${k.name}"></button>`).join("");
    if (S.skin) document.documentElement.dataset.skin = S.skin; else delete document.documentElement.dataset.skin;
    store("tz-cfg", S);
    store("tz-skin", S.skin);
    showBest();
  }
  document.querySelector("nav").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mode && b.dataset.mode !== S.mode) { S.mode = b.dataset.mode; S.n = S.mode === "time" ? 30 : S.mode === "words" ? 25 : 0; }
    if (b.dataset.n) S.n = +b.dataset.n;
    if (b.dataset.lang) S.lang = b.dataset.lang;
    if (b.dataset.k) S[b.dataset.k] = !S[b.dataset.k];
    renderNav(); reset();
  });
  $("sound").addEventListener("click", () => { S.sound = !S.sound; renderNav(); beep(true); });
  $("skins").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    S.skin = b.dataset.skin;
    renderNav();
    if (!done) focusIn();
  });

  /* ---------- ishga tushirish ---------- */
  renderNav();
  renderHist();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!started) place(); });
  reset();
})();
