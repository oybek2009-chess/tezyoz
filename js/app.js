/* Tezyoz — asosiy ilova */
(function () {
  "use strict";

  const { words: BASE_WORDS, quotes: BASE_QUOTES } = window.TZWords;
  const St = window.TZStats, Tx = window.TZText, Kb = window.TZKeys, Pg = window.TZProgress;
  const $ = (id) => document.getElementById(id);
  const escS = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- tillar ---------- */
  const WORDS = Object.assign({}, BASE_WORDS, { uzc: BASE_WORDS.uz.map(Tx.translitUz) });
  const QUOTES = Object.assign({}, BASE_QUOTES, { uzc: BASE_QUOTES.uz.map(Tx.translitUz) });
  /* apostrofsiz o'zbekcha: o'zbek → ozbek, g'alaba → galaba */
  const stripApos = (s) => s.replace(/['‘’ʻʼ`]/g, "");
  const UZ_PLAIN = { words: BASE_WORDS.uz.map(stripApos), quotes: BASE_QUOTES.uz.map(stripApos) };
  const wordList = () => (S.lang === "uz" && !S.apos ? UZ_PLAIN.words : WORDS[S.lang]);
  const quoteList = () => (S.lang === "uz" && !S.apos ? UZ_PLAIN.quotes : QUOTES[S.lang]);
  const APOS_LIKE = "‘’ʻʼ`";

  /* ---------- saqlash ---------- */
  const store = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      if (v === null) return localStorage.removeItem(k);
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  };

  /* ---------- sozlamalar sxemasi ---------- */
  const N = { time: [15, 30, 60, 120], words: [10, 25, 50, 100] };
  const ONOFF = [[true, "yoqiq"], [false, "o'chiq"]];
  const TABS = [["test", "Test"], ["view", "Ko'rinish"], ["sound", "Ovoz"], ["data", "Ma'lumotlar"]];
  const OPTS = [
    { t: "test", k: "difficulty", n: "Qiyinlik", d: "Ekspert: xato so'zdan keyin bo'shliq bossangiz test tugaydi. Usta: bitta xato harf bilan test tugaydi.", v: [["normal", "oddiy"], ["expert", "ekspert"], ["master", "usta"]] },
    { t: "test", k: "stopOnError", n: "Xatoda to'xtash", d: "Harfda: xato harf yozilmaydi. So'zda: so'z to'g'ri bo'lmaguncha keyingisiga o'tolmaysiz.", v: [["off", "o'chiq"], ["letter", "harfda"], ["word", "so'zda"]] },
    { t: "test", k: "confidence", n: "Ishonch rejimi", d: "Yoqiq: oldingi so'zga qaytib bo'lmaydi. Maksimal: Backspace umuman ishlamaydi.", v: [["off", "o'chiq"], ["on", "yoqiq"], ["max", "maksimal"]] },
    { t: "test", k: "blind", n: "Ko'r rejim", d: "Xatolar yozish paytida ko'rinmaydi, faqat natijada chiqadi.", v: ONOFF },
    { t: "test", k: "minWpm", n: "Minimal tezlik (wpm)", d: "Tezlik shundan pastga tushsa, 3 soniyadan keyin test to'xtaydi. 0 — o'chiq.", num: [0, 300] },
    { t: "test", k: "minAcc", n: "Minimal aniqlik (%)", d: "Aniqlik shundan pastga tushsa, 3 soniyadan keyin test to'xtaydi. 0 — o'chiq.", num: [0, 100] },
    { t: "test", k: "restartKey", n: "Tez qayta boshlash tugmasi", v: [["both", "Tab+Enter va Esc"], ["tab", "Tab+Enter"], ["esc", "Esc"]] },
    { t: "test", k: "apos", n: "O'zbekchada o' va g' belgisi (')", d: "O'chiq bo'lsa, o'zbekcha so'zlar apostrofsiz beriladi: o'zbek → ozbek, g'alaba → galaba. Yoqiq bo'lsa, ' o'rniga ‘ ’ ʻ ʼ yoki ` belgilarining istalganini yozish mumkin.", v: ONOFF },
    { t: "test", k: "caps", n: "Caps Lock ogohlantirishi", v: ONOFF },
    { t: "view", k: "skin", n: "Rang mavzusi", skin: true },
    { t: "view", k: "font", n: "Shrift", v: [["JetBrains Mono", "JetBrains Mono"], ["Roboto Mono", "Roboto Mono"], ["Fira Code", "Fira Code"], ["IBM Plex Mono", "IBM Plex Mono"], ["Source Code Pro", "Source Code Pro"], ["Ubuntu Mono", "Ubuntu Mono"], ["Space Grotesk", "Space Grotesk"]] },
    { t: "view", k: "size", n: "Matn o'lchami", v: [["s", "kichik"], ["m", "o'rta"], ["l", "katta"], ["xl", "juda katta"]] },
    { t: "view", k: "lines", n: "Ko'rinadigan qatorlar", v: [[2, "2"], [3, "3"], [4, "4"], [5, "5"]] },
    { t: "view", k: "caret", n: "Kursor shakli", v: [["line", "chiziq"], ["block", "blok"], ["under", "tagchiziq"], ["off", "yo'q"]] },
    { t: "view", k: "smooth", n: "Silliq kursor", v: ONOFF },
    { t: "view", k: "hl", n: "Xatoni belgilash", d: "Harf: har bir harf darhol ranglanadi. So'z: so'z tugagandan keyin butunlay ranglanadi.", v: [["letter", "harf"], ["word", "so'z"]] },
    { t: "view", k: "showTimer", n: "Taymer va hisoblagich", v: ONOFF },
    { t: "view", k: "showBar", n: "Jarayon chizig'i", v: ONOFF },
    { t: "view", k: "showWpm", n: "Jonli tezlik", v: ONOFF },
    { t: "view", k: "showAcc", n: "Jonli aniqlik", v: ONOFF },
    { t: "view", k: "kb", n: "Ekrandagi klaviatura", d: "Keyingi tugma: qaysi tugmani bosish kerakligi ko'rsatiladi. Bosilgan tugma: bosgan tugmangiz yashil yoki qizil yonadi.", v: [["next", "keyingi tugma"], ["press", "bosilgan tugma"], ["both", "ikkalasi"], ["off", "o'chiq"]] },
    { t: "view", k: "heat", n: "Natijada xatolar xaritasi", d: "Test tugagach qaysi tugmalarda ko'p xato qilganingiz klaviaturada ko'rsatiladi.", v: ONOFF },
    { t: "view", k: "focus", n: "Diqqat rejimi", d: "Yozish paytida menyu va pastki qism yashiriladi.", v: ONOFF },
    { t: "sound", k: "sound", n: "Klaviatura ovozi", d: "Har bir tugma bosilganda chiqadigan ovoz. Bo'shliq biroz pastroq eshitiladi.", v: [["off", "o'chiq"], ["click", "klik"], ["mech", "mexanik"], ["type", "yozuv mashinasi"], ["beep", "signal"], ["pop", "pufak"], ["drop", "tomchi"], ["note", "musiqa"], ["retro", "retro"]] },
    { t: "sound", k: "vol", n: "Ovoz balandligi", v: [[0.15, "juda past"], [0.3, "past"], [0.6, "o'rta"], [1, "baland"]] },
    { t: "sound", k: "errSound", n: "Xato ovozi", d: "Xato harf yozilganda klaviatura ovozi o'rniga shu ovoz chiqadi.", v: [["off", "o'chiq"], ["low", "past"], ["thud", "zarba"], ["buzz", "g'uvillash"]] },
    { t: "sound", k: "sfx", n: "Voqea ovozlari", d: "Test boshlanganda va tugaganda, yangi rekordda va test to'xtatilganda qisqa ohang chalinadi.", v: ONOFF },
    { t: "sound", k: "tickSound", n: "Oxirgi soniyalar", d: "Vaqt rejimida oxirgi 5 soniyada har soniyada chiqillaydi.", v: ONOFF }
  ];
  const D = {
    mode: "time", n: 30, lang: "en", punc: false, num: false, apos: false, quoteLen: "all", shuffle: false,
    difficulty: "normal", stopOnError: "off", confidence: "off", blind: false, minWpm: 0, minAcc: 0, restartKey: "both", caps: true,
    skin: "", font: "JetBrains Mono", size: "m", lines: 3, caret: "line", smooth: true, hl: "letter",
    showTimer: true, showBar: true, showWpm: true, showAcc: true, focus: true, kb: "next", heat: true,
    sound: "click", soundPick: "click", vol: 0.6, errSound: "off", sfx: true, tickSound: false
  };
  const SKINS = [
    { id: "", name: "tizim bo'yicha", a: "#fafaf7", b: "#111214" },
    { id: "kun", name: "kun", a: "#fafaf7", b: "#ff6a1a" },
    { id: "tun", name: "tun", a: "#111214", b: "#ff6a1a" },
    { id: "qum", name: "qum", a: "#efe6d2", b: "#b5541c" },
    { id: "dengiz", name: "dengiz", a: "#0c2230", b: "#2ee6c8" },
    { id: "olcha", name: "olcha", a: "#2a0f17", b: "#ff8fab" },
    { id: "orman", name: "o'rmon", a: "#e8efe4", b: "#2f7d3b" },
    { id: "siyoh", name: "siyoh", a: "#f4f1ff", b: "#4b3fd6" },
    { id: "kofe", name: "kofe", a: "#2b211b", b: "#e0a96d" },
    { id: "muz", name: "muz", a: "#eef6fb", b: "#1478b8" }
  ];
  const SIZES = { s: "clamp(18px,2vw,22px)", m: "clamp(20px,2.6vw,28px)", l: "clamp(24px,3.2vw,34px)", xl: "clamp(28px,4vw,42px)" };

  function sanitize(src) {
    const out = Object.assign({}, D);
    if (!src || typeof src !== "object") return out;
    if (typeof src.errSound === "boolean") src = Object.assign({}, src, { errSound: src.errSound ? "low" : "off" });
    for (const k of Object.keys(D)) {
      if (!(k in src)) continue;
      const o = OPTS.find((x) => x.k === k), v = src[k];
      if (o && o.v) { if (o.v.some((p) => p[0] === v)) out[k] = v; }
      else if (o && o.num) { const x = Math.round(+v); if (x >= o.num[0] && x <= o.num[1]) out[k] = x; }
      else if (k === "skin") { if (SKINS.some((s) => s.id === v)) out[k] = v; }
      else if (k === "mode") { if (["time", "words", "quote", "custom"].includes(v)) out[k] = v; }
      else if (k === "lang") { if (WORDS[v]) out[k] = v; }
      else if (k === "quoteLen") { if (["all", "short", "medium", "long"].includes(v)) out[k] = v; }
      else if (k === "soundPick") { if (v !== "off" && OPTS[OPTS.findIndex((x) => x.k === "sound")].v.some((p) => p[0] === v)) out[k] = v; }
      else if (k === "n") { const x = Math.round(+v); if (x >= 1 && x <= 10000) out[k] = x; }
      else if (typeof v === typeof D[k]) out[k] = v;
    }
    return out;
  }
  const S = sanitize(store("tz-cfg"));
  let customText = store("tz-text") || "";

  /* ---------- holat ---------- */
  const SENT = " ";
  const inp = $("in"), wordsEl = $("words"), box = $("box"), main = $("main"), root = document.documentElement;
  let words = [], typed = [""], wi = 0, started = false, done = false, t0 = 0, timer = 0, run = "time", practice = false;
  let keyStats = {}, keyEls = new Map(), kbId = "qwerty";
  let okK = 0, badK = 0, secKeys = 0, secErr = 0, hist = [], tabArm = false, caret = null, last = null, failReason = "";

  /* ---------- so'z yaratish ---------- */
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function gen(n) {
    const list = wordList(), out = [];
    let cap = S.punc, prev = "";
    for (let i = 0; i < n; i++) {
      let w = rnd(list);
      if (w === prev) w = rnd(list);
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
        else if (r < 0.32 && w.length > 3) w = w + "-" + rnd(list);
      }
      out.push(w);
    }
    return out;
  }
  function freshWords() {
    if (S.mode === "quote") {
      const pool = Tx.byLength(quoteList(), S.quoteLen);
      return rnd(pool.length ? pool : quoteList()).split(" ");
    }
    if (S.mode === "custom") {
      const w = Tx.splitText(customText);
      return w.length ? (S.shuffle ? shuffle(w) : w) : ["matn", "kiritilmagan"];
    }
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
  const cls = (i) => "w" + (i < wi ? " done" + (typed[i] !== words[i] ? " err" : "") : i === wi ? " cur" : "");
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
    const L = S.blind ? [...el.children].filter((x) => !x.classList.contains("ex")) : [...el.children];
    const t = Math.min(typed[wi].length, S.blind ? words[wi].length : Infinity);
    let x, y;
    if (t < words[wi].length) { x = L[t].offsetLeft; y = L[t].offsetTop; }
    else { const l = L[L.length - 1]; x = l.offsetLeft + l.offsetWidth; y = l.offsetTop; }
    caret.style.left = x + "px";
    caret.style.top = y + "px";
    wordsEl.style.transform = `translateY(${-Math.max(0, el.offsetTop - el.offsetHeight)}px)`;
    updateKb();
  }
  function setLive() {
    const elapsed = started ? (performance.now() - t0) / 1000 : 0;
    if (run === "time") $("count").textContent = Math.max(0, S.n - Math.floor(elapsed));
    else $("count").textContent = `${wi}/${words.length}`;
    $("lacc").textContent = started ? Math.round(St.accuracy(okK, badK)) + "%" : "";
    const p = run === "time" ? Math.min(1, (Math.floor(elapsed) + (started ? 1 : 0)) / S.n) : wi / words.length;
    $("bar").firstElementChild.style.width = (started || run !== "time" ? p * 100 : 0) + "%";
  }

  /* ---------- ovoz ---------- */
  let actx = null, noise = null;
  function ctx() {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  function tone(type, f1, f2, dur, gain, delay) {
    const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (delay || 0);
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * S.vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function burst(freq, q, gain, kind) {
    const a = ctx(), t = a.currentTime;
    if (!noise) {
      noise = a.createBuffer(1, a.sampleRate * 0.05, a.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise; f.type = kind || "bandpass"; f.frequency.value = freq; f.Q.value = q;
    g.gain.value = gain * S.vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start(t);
  }
  /* musiqa rejimi uchun pentatonik notalar: ketma-ket yurib, kuy kabi eshitiladi */
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  let noteI = 3;
  function keySound(k, space) {
    const low = space ? 0.72 : 1;
    if (k === "click") tone("triangle", (900 + Math.random() * 200) * low, 0, 0.03, 0.07);
    else if (k === "mech") { burst((space ? 380 : 520) + Math.random() * 120, 0.9, 0.9, "lowpass"); tone("triangle", (space ? 110 : 150) + Math.random() * 20, 70, 0.05, 0.09); }
    else if (k === "type") { burst((1800 + Math.random() * 600) * low, 1.2, 0.5); if (space) tone("sine", 2600, 0, 0.05, 0.025, 0.012); }
    else if (k === "beep") tone("sine", 620 * low, 0, 0.06, 0.08);
    else if (k === "pop") tone("sine", 900 * low, 220, 0.07, 0.1);
    else if (k === "drop") tone("sine", 380 * low + Math.random() * 60, 1300 * low, 0.07, 0.11);
    else if (k === "note") {
      noteI = Math.max(0, Math.min(PENTA.length - 1, noteI + [-2, -1, 1, 1, 2][Math.floor(Math.random() * 5)]));
      const fr = space ? PENTA[0] / 2 : PENTA[noteI];
      tone("sine", fr, 0, 0.22, 0.07); tone("triangle", fr * 2, 0, 0.08, 0.015);
    }
    else if (k === "retro") tone("square", (space ? 330 : 660 + Math.floor(Math.random() * 3) * 110), 0, 0.04, 0.035);
  }
  function errTone(k) {
    if (k === "low") tone("square", 180, 0, 0.09, 0.05);
    else if (k === "thud") { tone("sine", 140, 55, 0.12, 0.22); burst(300, 0.8, 0.5, "lowpass"); }
    else if (k === "buzz") { tone("sawtooth", 110, 0, 0.13, 0.05); tone("sawtooth", 116, 0, 0.13, 0.04); }
  }
  function beep(ok, force, space) {
    try {
      if (!ok && S.errSound !== "off") return errTone(S.errSound);
      keySound(force || S.sound, space);
    } catch (e) { /* ovoz yo'q */ }
  }
  /* voqea ohanglari */
  const MELODY = {
    start: [[659.25, 0, 0.09], [987.77, 0.07, 0.14]],
    finish: [[523.25, 0, 0.14], [659.25, 0.1, 0.14], [783.99, 0.2, 0.28]],
    pb: [[523.25, 0, 0.12], [659.25, 0.09, 0.12], [783.99, 0.18, 0.12], [1046.5, 0.27, 0.16], [783.99, 0.42, 0.1], [1046.5, 0.5, 0.42]],
    fail: [[392, 0, 0.18], [349.23, 0.16, 0.18], [261.63, 0.32, 0.42]]
  };
  function sfx(name, force) {
    if (!force && !S.sfx) return;
    try {
      const wave = name === "fail" ? "triangle" : "sine";
      for (const [fr, at, dur] of MELODY[name]) { tone(wave, fr, 0, dur, 0.09, at); tone("triangle", fr * 2, 0, dur * 0.6, 0.012, at); }
    } catch (e) { /* ovoz yo'q */ }
  }
  function tickTone(last) {
    try { tone("sine", last ? 1320 : 1760, 0, 0.05, last ? 0.12 : 0.07); } catch (e) { /* */ }
  }

  /* ---------- test jarayoni ---------- */
  function reset(how) {
    clearInterval(timer);
    practice = false;
    if (how === "same" && last) words = last.slice();
    else if (how === "practice") {
      const m = St.mistakes(words, typed, wi, 50).map((x) => x.word);
      words = shuffle([].concat(m, m, m)).slice(0, 60);
      practice = true;
    } else words = freshWords();
    if (!practice) last = words.slice();
    run = !practice && S.mode === "time" ? "time" : "list";
    typed = [""]; wi = 0; started = false; done = false; failReason = "";
    okK = 0; badK = 0; secKeys = 0; secErr = 0; hist = []; tabArm = false;
    main.classList.remove("fin");
    document.body.classList.remove("typing");
    $("lwpm").textContent = "";
    $("bar").firstElementChild.style.transition = "none";
    wordsEl.style.transform = "";
    keyStats = {};
    renderAll(); renderKb(); setLive();
    requestAnimationFrame(() => { place(); $("bar").firstElementChild.style.transition = ""; });
    focusIn();
  }
  function start() {
    started = true;
    t0 = performance.now();
    caret.classList.remove("idle");
    if (S.focus) document.body.classList.add("typing");
    sfx("start");
    timer = setInterval(tick, 1000);
    setLive();
  }
  function tick() {
    const s = hist.length + 1, sec = (performance.now() - t0) / 1000;
    const w = Math.round(St.wpm(St.correctChars(words, typed, wi), sec));
    const acc = St.accuracy(okK, badK);
    hist.push({ s, wpm: w, raw: secKeys * 12, err: secErr });
    secKeys = 0; secErr = 0;
    $("lwpm").textContent = w + " wpm";
    setLive();
    if (run === "time" && (s >= S.n || sec >= S.n)) return finish();
    if (run === "time" && S.tickSound && S.n - s <= 5) tickTone(S.n - s === 1);
    if (s >= 3 && S.minWpm && w < S.minWpm) return finish(`Tezlik ${S.minWpm} wpm dan pastga tushdi`);
    if (s >= 3 && S.minAcc && acc < S.minAcc) return finish(`Aniqlik ${S.minAcc}% dan pastga tushdi`);
  }
  function key(ok, space) { if (ok) okK++; else { badK++; secErr++; } secKeys++; beep(ok, null, space); }
  function onChar(c) {
    if (APOS_LIKE.includes(c)) c = "'";
    if (done) return;
    if (!started) start();
    if (c === " ") {
      if (typed[wi] === "") return;
      const right = typed[wi] === words[wi];
      // bo'shliq faqat so'z tugamasdan bosilsa xato hisoblanadi (harf xatolari o'z tugmasiga yoziladi)
      const early = typed[wi].length < words[wi].length;
      stat(" ", !early); flash(" ", right);
      if (!right && S.stopOnError === "word") { key(false, true); return; }
      key(right, true);
      if (!right && S.difficulty === "expert") { wi++; typed[wi] = ""; return finish("Ekspert rejimi: xato so'z yuborildi"); }
      wi++; typed[wi] = "";
      renderWord(wi - 1); renderWord(wi);
      if (run === "list" && wi >= words.length) return finish();
      if (run === "time" && words.length - wi < 40) append(60);
    } else {
      if (typed[wi].length >= words[wi].length + 15) return;
      const exp = words[wi][typed[wi].length];
      const ok = exp === c;
      stat(exp === undefined ? " " : exp, ok); flash(c, ok);
      if (!ok && S.stopOnError === "letter") { key(false); return; }
      typed[wi] += c;
      key(ok);
      renderWord(wi);
      if (!ok && S.difficulty === "master") { wi++; typed[wi] = ""; return finish("Usta rejimi: xato harf yozildi"); }
      if (run === "list" && wi === words.length - 1 && typed[wi] === words[wi]) { wi++; typed[wi] = ""; return finish(); }
    }
    setLive(); place();
  }
  function back(whole) {
    if (done || !started || S.confidence === "max") return;
    if (typed[wi] === "") {
      if (wi === 0 || typed[wi - 1] === words[wi - 1] || S.confidence === "on") return;
      typed.pop(); wi--;
      renderWord(wi + 1);
    }
    typed[wi] = whole ? "" : typed[wi].slice(0, -1);
    renderWord(wi); setLive(); place();
  }

  /* ---------- natija ---------- */
  let lastResult = "";
  function finish(reason) {
    done = true;
    failReason = reason || "";
    clearInterval(timer);
    document.body.classList.remove("typing");
    const elapsed = (performance.now() - t0) / 1000;
    const sec = run === "time" && !reason ? S.n : Math.max(elapsed, 0.5);
    if ((run !== "time" || reason) && secKeys) {
      const part = Math.max(0.2, sec - hist.length);
      hist.push({ s: Math.round(sec * 10) / 10, wpm: Math.round(St.wpm(St.correctChars(words, typed, wi), sec)), raw: Math.round((secKeys * 12) / part), err: secErr });
    }
    const cs = St.charStats(words, typed, wi);
    const wpm = Math.round(St.wpm(St.correctChars(words, typed, wi), sec));
    const raw = Math.round(St.wpm(okK + badK, sec));
    const acc = Math.round(St.accuracy(okK, badK));
    const cons = Math.round(St.consistency(hist.map((h) => h.raw)));
    const label = testLabel();

    $("fail").hidden = !reason;
    $("fail").textContent = reason ? "Test to'xtatildi: " + reason : "";
    $("r-wpm").textContent = wpm;
    $("r-acc").textContent = acc + "%";
    $("r-raw").textContent = raw;
    $("r-chars").textContent = `${cs.ok}/${cs.bad}/${cs.extra}/${cs.missed}`;
    $("r-cons").textContent = cons + "%";
    $("r-time").textContent = (Math.round(sec * 10) / 10) + "s";
    $("r-type").textContent = label;

    const canPb = !reason && !practice && S.mode !== "custom";
    const bk = "tz-best-" + bestKey(), prev = store(bk) || 0, isPb = canPb && wpm > prev && acc >= 75 && sec >= 5;
    if (isPb) store(bk, wpm);
    $("pb").style.display = isPb ? "inline-block" : "none";
    sfx(reason ? "fail" : isPb ? "pb" : "finish");

    renderHeat();
    const m = St.mistakes(words, typed, wi, 30);
    $("mist-w").hidden = !m.length;
    $("practice").hidden = !m.length;
    $("mist").innerHTML = m.map((x) => `<span>${escS(x.word)}<s>${escS(x.typed)}</s></span>`).join("");

    if (!reason) {
      const h = store("tz-hist") || [];
      h.unshift({ d: Date.now(), t: label, wpm, acc, raw, cons, sec: Math.round(sec * 10) / 10, mode: practice ? "practice" : S.mode, n: S.mode === "quote" || S.mode === "custom" ? 0 : S.n, lang: S.mode === "custom" ? "" : S.lang });
      store("tz-hist", h.slice(0, 500));
    }
    /* barcha testlar bo'yicha tugmalar statistikasi */
    if (Object.keys(keyStats).length) {
      const all = store("tz-keys") || {}, lay = all[kbId] || (all[kbId] = {});
      for (const [k, s] of Object.entries(keyStats)) { const t = lay[k] || (lay[k] = { n: 0, bad: 0 }); t.n += s.n; t.bad += s.bad; }
      store("tz-keys", all);
    }
    renderHist();

    lastResult = `Tezyoz: ${wpm} wpm, ${acc}% aniqlik (${label})`;
    showBest();
    prepSend({ wpm, raw, acc, cons, sec, reason });
    main.classList.add("fin");
    draw();
    window.scrollTo(0, 0);
    $("again").focus({ preventScroll: true });
  }
  const LANGS = { en: "en", uz: "uz", uzc: "uz-kirill", ru: "ru" };
  function testLabel() {
    if (practice) return "xatolar mashqi · " + LANGS[S.lang];
    if (S.mode === "custom") return "o'z matni";
    const base = S.mode === "time" ? `vaqt ${S.n}s` : S.mode === "words" ? `${S.n} so'z` : "maqol";
    const ex = S.mode === "quote" ? [] : [S.punc ? "belgilar" : "", S.num ? "raqamlar" : ""].filter(Boolean);
    const diff = S.difficulty !== "normal" ? [S.difficulty === "expert" ? "ekspert" : "usta"] : [];
    const ap = S.lang === "uz" && S.apos && S.mode !== "custom" ? ["o' g'"] : [];
    return [base, LANGS[S.lang], ...ex, ...ap, ...diff].join(" · ");
  }
  function bestKey() { return [S.mode, S.mode === "quote" ? S.quoteLen : S.n, S.lang, S.punc ? 1 : 0, S.num ? 1 : 0, S.difficulty].join("-") + (S.lang === "uz" && S.apos ? "-apos" : ""); }
  function showBest() {
    if (S.mode === "custom") { $("best").textContent = "O'z matningiz bilan mashq"; return; }
    const b = store("tz-best-" + bestKey());
    $("best").innerHTML = `Rekord (${escS(testLabel())}): <strong>${b ? b + " wpm" : "—"}</strong>`;
  }
  function renderHist() {
    const h = store("tz-hist") || [];
    $("hist-w").hidden = !h.length;
    const p = (x) => String(x).padStart(2, "0");
    const fmt = (d) => { const x = new Date(d); return `${p(x.getDate())}.${p(x.getMonth() + 1)} ${p(x.getHours())}:${p(x.getMinutes())}`; };
    $("hist").tBodies[0].innerHTML = h.slice(0, 10).map((r) => `<tr><td>${fmt(r.d)}</td><td>${escS(r.t)}</td><td>${+r.wpm}</td><td>${+r.acc}%</td></tr>`).join("");
  }

  /* ---------- reyting ---------- */
  const Bd = window.TZBoard, board = Bd.create(window.TZConfig, store);
  const LNAMES = { en: "English", uz: "O'zbekcha", uzc: "Ўзбекча", ru: "Русский" };
  const pad = (x) => String(x).padStart(2, "0");
  const fmtDay = (d) => { const x = new Date(d); return `${pad(x.getDate())}.${pad(x.getMonth() + 1)}.${x.getFullYear()}`; };
  let pending = null;
  function prepSend(r) {
    let why = "";
    if (r.reason) why = "To'xtatilgan test reytingga kirmaydi.";
    else if (practice) why = "Mashq natijasi reytingga kirmaydi.";
    else if (S.mode === "quote" || S.mode === "custom") why = "Reyting faqat vaqt va so'zlar rejimlari uchun.";
    else if (!Bd.MODES[S.mode].includes(S.n)) why = "Reyting faqat standart qiymatlar uchun (masalan 15, 30, 60, 120 soniya).";
    else if (r.acc < 75) why = "Reytingga kirish uchun aniqlik kamida 75% bo'lishi kerak.";
    else if (r.sec < 5 || r.wpm > 350) why = "Bu natija reytingga kirmaydi.";
    pending = why ? null : { wpm: r.wpm, raw: r.raw, acc: r.acc, cons: r.cons, mode: S.mode, n: S.n, lang: S.lang, punc: S.punc, num: S.num };
    $("lb-send").hidden = !pending;
    $("lb-why").hidden = !why;
    $("lb-why").textContent = why;
    $("lb-name").value = store("tz-name") || "";
    $("lb-msg").textContent = "";
    $("lb-go").disabled = false;
  }
  $("lb-f").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!pending) return;
    const name = Bd.cleanName($("lb-name").value);
    if (!name) { $("lb-msg").textContent = "Ism 2 dan 20 tagacha belgidan iborat bo'lsin."; return; }
    store("tz-name", name);
    const e = Object.assign({}, pending, { name });
    $("lb-go").disabled = true;
    if (board.online && navigator.onLine === false) { $("lb-msg").textContent = "Internet yo'q. Internet ulangach shu tugmani qayta bosing — natijangiz saqlanib turibdi."; $("lb-go").disabled = false; return; }
    $("lb-msg").textContent = "yuborilmoqda…";
    try {
      await board.submit(e);
      pending = null;
      const list = await board.list(Object.assign({ period: "all" }, e));
      const pos = list.findIndex((x) => String(x.name).toLowerCase() === name.toLowerCase()) + 1;
      $("lb-msg").textContent = pos ? `Qo'shildi ✓ Bu turdagi reytingda ${pos}-o'rindasiz.` : "Qo'shildi ✓";
    } catch (er) {
      $("lb-msg").textContent = "Yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.";
      $("lb-go").disabled = false;
    }
  });

  const LB = { mode: "time", n: 30, lang: "en", punc: false, num: false, period: "all" };
  let lbReq = 0;
  function lbFilters() {
    const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => {
      const on = k === "x" ? LB[v] : String(LB[k]) === String(v);
      return `<button type="button" id="lb-${k}-${v}" data-lb="${k}" data-v="${v}" class="${on ? "on" : ""}" aria-pressed="${!!on}">${escS(l)}</button>`;
    }).join("")}</div>`;
    $("lb-fil").innerHTML =
      seg("mode", [["time", "vaqt"], ["words", "so'zlar"]]) +
      seg("n", Bd.MODES[LB.mode].map((n) => [n, LB.mode === "time" ? n + "s" : n])) +
      seg("lang", Object.entries(LNAMES)) +
      seg("x", [["punc", "tinish belgilari"], ["num", "raqamlar"]]) +
      seg("period", [["day", "bugun"], ["week", "hafta"], ["all", "hamma vaqt"]]);
  }
  async function loadBoard() {
    lbFilters();
    $("lb-src").textContent = board.online
      ? "Umumiy onlayn reyting. Har bir o'yinchining eng yaxshi natijasi ko'rsatiladi."
      : "Mahalliy reyting: natijalar faqat shu brauzerda saqlanadi. Umumiy onlayn reyting hali ulanmagan.";
    const id = ++lbReq;
    if (board.online && navigator.onLine === false) { $("lb-body").innerHTML = "<p class=\"note\">Internet yo'q. Onlayn reytingni ko'rish uchun internetga ulaning. Testlar va statistika internetsiz ham ishlaydi.</p>"; return; }
    $("lb-body").innerHTML = '<p class="note">yuklanmoqda…</p>';
    try {
      const rows = await board.list(LB);
      if (id !== lbReq) return;
      const me = String(store("tz-name") || "").toLowerCase();
      $("lb-body").innerHTML = rows.length
        ? `<div class="scroll"><table class="board"><thead><tr><th>#</th><th>ism</th><th>wpm</th><th>aniqlik</th><th>sana</th></tr></thead><tbody>${rows.map((r, i) =>
            `<tr class="${String(r.name).toLowerCase() === me ? "me" : ""}"><td>${i + 1}</td><td>${escS(r.name)}</td><td>${+r.wpm}</td><td>${+r.acc}%</td><td>${fmtDay(r.created_at)}</td></tr>`).join("")}</tbody></table></div>`
        : "<p class=\"note\">Bu turda hali natija yo'q. Birinchi bo'ling!</p>";
    } catch (er) {
      if (id === lbReq) $("lb-body").innerHTML = "<p class=\"note\">Reytingni yuklab bo'lmadi. Internetni tekshiring.</p>";
    }
  }
  function openBoard() {
    if (started && !done) reset();
    if (Bd.MODES[S.mode]) { LB.mode = S.mode; if (Bd.MODES[S.mode].includes(S.n)) LB.n = S.n; }
    if (!Bd.MODES[LB.mode].includes(LB.n)) LB.n = Bd.MODES[LB.mode][1];
    LB.lang = S.lang; LB.punc = S.punc; LB.num = S.num;
    $("lb").showModal();
    loadBoard();
  }
  $("open-lb").addEventListener("click", openBoard);
  $("open-lb2").addEventListener("click", openBoard);
  $("close-lb").addEventListener("click", () => $("lb").close());
  $("lb").addEventListener("close", () => { if (!done) focusIn(); });
  $("lb").addEventListener("click", (e) => {
    if (e.target === $("lb")) return $("lb").close();
    const b = e.target.closest("button[data-lb]");
    if (!b) return;
    const k = b.dataset.lb, v = b.dataset.v;
    if (k === "x") LB[v] = !LB[v];
    else if (k === "n") LB.n = +v;
    else LB[k] = v;
    if (!Bd.MODES[LB.mode].includes(LB.n)) LB.n = Bd.MODES[LB.mode][1];
    loadBoard();
  });

  /* ---------- klaviatura ---------- */
  function layoutId() {
    if (S.mode === "custom") return Kb.detect(customText);
    return S.lang === "ru" ? "ru" : S.lang === "uzc" ? "uzc" : "qwerty";
  }
  function kbHTML(id, heat, src) {
    const lay = Kb.LAYOUTS[id], data = src || keyStats;
    const cell = (k, label, c) => {
      let extra = "", cl = "k" + (c ? " " + c : "");
      if (heat) {
        const s = data[k];
        if (s && s.n) {
          extra = ` style="--h:${Math.round(Math.min(1, (s.bad / s.n) * 3) * 100)}%" title="${escS(label || "bo'shliq")}: ${s.n} marta, ${s.bad} xato"`;
          cl += " hm";
        } else cl += " no";
      }
      return `<span class="${cl}" data-k="${escS(k)}"${extra}>${escS(label)}</span>`;
    };
    const keys = (row) => [...row].map((ch) => cell(ch, ch)).join("");
    const r = lay.rows;
    return [
      keys(r[0]) + cell("bksp", "⌫", "w2 fn"),
      cell("tab", "tab", "w15 fn") + keys(r[1]),
      cell("caps", "caps", "w2 fn") + keys(r[2]) + cell("enter", "enter", "w2 fn"),
      cell("shift", "shift", "w25 fn") + keys(r[3]) + cell("shift", "shift", "w25 fn"),
      cell(" ", "", "sp")
    ].map((x) => `<div class="kr">${x}</div>`).join("");
  }
  function renderKb() {
    kbId = layoutId();
    const el = $("kb");
    el.hidden = S.kb === "off";
    if (el.hidden) return;
    el.innerHTML = kbHTML(kbId, false);
    keyEls = new Map();
    el.querySelectorAll(".k").forEach((k) => { const a = keyEls.get(k.dataset.k) || []; a.push(k); keyEls.set(k.dataset.k, a); });
  }
  const keyOn = (k, c, on) => (keyEls.get(k) || []).forEach((e) => e.classList.toggle(c, on));
  let nextKeys = [];
  function updateKb() {
    nextKeys.forEach((k) => keyOn(k, "next", false));
    nextKeys = [];
    if (S.kb !== "next" && S.kb !== "both") return;
    if (done || !words[wi]) return;
    const cur = typed[wi] || "", w = words[wi];
    if (!w.startsWith(cur)) nextKeys = ["bksp"];
    else {
      const b = Kb.baseKey(cur.length < w.length ? w[cur.length] : " ", kbId);
      if (b) nextKeys = b.shift ? [b.k, "shift"] : [b.k];
    }
    nextKeys.forEach((k) => keyOn(k, "next", true));
  }
  function flash(c, ok) {
    if (S.kb !== "press" && S.kb !== "both") return;
    const b = Kb.baseKey(c, kbId);
    if (!b) return;
    const cls = ok ? "hit" : "miss";
    keyOn(b.k, cls, true);
    setTimeout(() => keyOn(b.k, cls, false), 140);
  }
  function stat(ch, ok) {
    const b = Kb.baseKey(ch, kbId);
    if (!b) return;
    const s = keyStats[b.k] || (keyStats[b.k] = { n: 0, bad: 0 });
    s.n++;
    if (!ok) s.bad++;
  }
  function renderHeat() {
    const show = S.heat && Object.keys(keyStats).length > 0;
    $("heat-w").hidden = !show;
    if (!show) return;
    $("heat").innerHTML = kbHTML(kbId, true);
    let w = Kb.weakest(keyStats, 5, 2);
    if (!w.length) w = Kb.weakest(keyStats, 5, 1);
    $("weak").innerHTML = w.length
      ? "Eng qiyin tugmalar: " + w.map((x) => `<b>${escS(x.k === " " ? "bo'shliq" : x.k)}</b> ${Math.round(x.rate * 100)}% xato (${x.bad}/${x.n})`).join(" · ")
      : "Birorta ham xato tugma bosilmadi.";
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
    d.forEach((h, i) => { if (i % step === 0 || i === d.length - 1) g += `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === d.length - 1 && d.length > 1 ? "end" : "middle"}">${h.s}</text>`; });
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

  /* ---------- ko'rinish sozlamalarini qo'llash ---------- */
  const loadedFonts = new Set(["JetBrains Mono", "Space Grotesk"]);
  function apply() {
    if (S.skin) root.dataset.skin = S.skin; else delete root.dataset.skin;
    if (!loadedFonts.has(S.font)) {
      loadedFonts.add(S.font);
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = `https://fonts.googleapis.com/css2?family=${S.font.replace(/ /g, "+")}:wght@400&display=swap`;
      document.head.appendChild(l);
    }
    root.style.setProperty("--tfont", `"${S.font}", "JetBrains Mono", ui-monospace, monospace`);
    root.style.setProperty("--tsize", SIZES[S.size]);
    root.style.setProperty("--lines", S.lines);
    const b = document.body.classList;
    ["line", "block", "under", "off"].forEach((c) => b.toggle("caret-" + c, S.caret === c));
    b.toggle("nosmooth", !S.smooth);
    b.toggle("blind", S.blind);
    b.toggle("hlw", S.hl === "word");
    $("count").hidden = !S.showTimer;
    $("lwpm").hidden = !S.showWpm;
    $("lacc").hidden = !S.showAcc;
    $("bar").hidden = !S.showBar;
    if (!S.caps) $("caps").hidden = true;
    renderThemeBtn();
    renderSndBtn();
    if (!started) renderKb();
    store("tz-cfg", S);
    store("tz-skin", S.skin);
    if (document.fonts && document.fonts.load) document.fonts.load(`16px "${S.font}"`).then(() => { if (!done) place(); }, () => {});
    if (!done) requestAnimationFrame(place);
  }

  /* ---------- kiritish ---------- */
  const dialogOpen = () => !!document.querySelector("dialog[open]");
  /* telefonda klaviatura faqat foydalanuvchi bosganda ochiladi */
  const coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  const BLUR_TEXT = coarse ? "Davom ettirish uchun shu yerga bosing" : "Davom ettirish uchun shu yerni bosing yoki istalgan tugmani bosing";
  let tapped = false;
  function focusIn() {
    if (dialogOpen() || statsOpen()) return;
    if (coarse && !tapped) {
      $("blur").textContent = "Yozishni boshlash uchun shu yerga bosing";
      box.classList.add("blur", "start");
      return;
    }
    if (!composing) resetInput();
    inp.focus({ preventScroll: true });
    box.classList.remove("blur", "start");
  }
  /* Android klaviaturalari harflarni "kompozitsiya" bilan yozadi: bu paytda qiymatga tegmay,
     oldingi holat bilan farqini olamiz, aks holda harflar ikki marta yozilishi mumkin */
  let composing = false, prevVal = SENT;
  function resetInput() {
    inp.value = SENT; prevVal = SENT;
    try { inp.setSelectionRange(1, 1); } catch (e) { /* */ }
  }
  function applyDiff(v) {
    let p = 0;
    while (p < prevVal.length && p < v.length && prevVal[p] === v[p]) p++;
    for (let i = prevVal.length; i > Math.max(p, SENT.length); i--) back(false);
    if (p < SENT.length && v.length < SENT.length) back(false);
    for (const c of v.slice(Math.max(p, SENT.length))) onChar(c);
    prevVal = v.length >= SENT.length ? v : SENT;
  }
  inp.addEventListener("compositionstart", () => { composing = true; prevVal = inp.value; });
  inp.addEventListener("compositionend", () => {
    composing = false;
    if (inp.value !== prevVal) applyDiff(inp.value);
    resetInput();
  });
  inp.addEventListener("input", (e) => {
    if (composing || e.isComposing) { applyDiff(inp.value); return; }
    const v = inp.value;
    if (v.length < SENT.length) back(e.inputType === "deleteWordBackward" || e.inputType === "deleteSoftLineBackward");
    else for (const c of v.slice(SENT.length)) onChar(c);
    resetInput();
  });
  /* matnni qo'yib yoki sudrab tashlab aldab bo'lmaydi */
  ["paste", "drop"].forEach((t) => inp.addEventListener(t, (e) => e.preventDefault()));
  inp.addEventListener("keydown", (e) => {
    if (S.caps) $("caps").hidden = !(e.getModifierState && e.getModifierState("CapsLock"));
    if (e.key === "Backspace" && (e.ctrlKey || e.altKey || e.metaKey)) { e.preventDefault(); back(true); }
  });
  inp.addEventListener("blur", () => {
    setTimeout(() => { if (!done && document.activeElement !== inp) { $("blur").textContent = BLUR_TEXT; box.classList.add("blur"); } }, 80);
  });
  box.addEventListener("click", () => { tapped = true; focusIn(); });
  document.addEventListener("keydown", (e) => {
    if (dialogOpen()) return;
    if (statsOpen()) { if (e.key === "Escape") { e.preventDefault(); closeStats(true); } return; }
    const tabOk = S.restartKey !== "esc", escOk = S.restartKey !== "tab";
    if (e.key === "Tab" && tabOk) { e.preventDefault(); tabArm = true; $(done ? "again" : "restart").focus(); return; }
    if (e.key === "Escape" && escOk) { e.preventDefault(); reset(); return; }
    if (e.key === "Enter" && tabArm) { e.preventDefault(); reset(); return; }
    tabArm = false;
    if (!done && document.activeElement !== inp && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest("button,a,input,textarea"))) focusIn();
  });
  document.addEventListener("mousemove", (e) => { if (!coarse || e.movementX || e.movementY) document.body.classList.remove("typing"); });

  $("restart").addEventListener("click", (e) => { e.stopPropagation(); reset(); });
  $("again").addEventListener("click", () => reset());
  $("repeat").addEventListener("click", () => reset("same"));
  $("practice").addEventListener("click", () => reset("practice"));
  async function copyText(text, btn, label) {
    try { await navigator.clipboard.writeText(text); btn.textContent = "nusxalandi ✓"; }
    catch (e) { btn.textContent = "nusxalab bo'lmadi"; }
    setTimeout(() => (btn.textContent = label), 1600);
  }
  $("copy").addEventListener("click", () => copyText(lastResult, $("copy"), "natijani nusxalash"));
  $("clear").addEventListener("click", () => {
    const b = $("clear");
    if (!b.dataset.sure) {
      b.dataset.sure = "1"; b.textContent = "statistika ham o'chadi. Aniqmi? Yana bosing";
      setTimeout(() => { delete b.dataset.sure; b.textContent = "tarixni tozalash"; }, 4000);
      return;
    }
    delete b.dataset.sure; b.textContent = "tarixni tozalash";
    store("tz-hist", null); renderHist();
  });

  /* ---------- yuqori menyu ---------- */
  function renderNav() {
    const g = $("g-n");
    if (S.mode === "quote") {
      g.innerHTML = [["all", "hammasi"], ["short", "qisqa"], ["medium", "o'rta"], ["long", "uzun"]]
        .map(([k, n]) => `<button type="button" id="q-${k}" data-ql="${k}" class="${S.quoteLen === k ? "on" : ""}">${n}</button>`).join("");
    } else if (S.mode === "custom") {
      g.innerHTML = `<button type="button" id="edit-text" data-edit="1">✎ matnni tahrirlash</button>`;
    } else {
      const list = N[S.mode], isCustom = !list.includes(S.n);
      g.innerHTML = list.map((n) => `<button type="button" id="n-${n}" data-n="${n}" class="${n === S.n ? "on" : ""}">${n}</button>`).join("") +
        `<button type="button" id="n-custom" data-cn="1" class="${isCustom ? "on" : ""}" aria-label="O'z qiymatingiz">${isCustom ? S.n : "✎"}</button>`;
    }
    const plain = S.mode === "time" || S.mode === "words";
    $("g-extra").hidden = $("sep-extra").hidden = !plain;
    $("b-apos").hidden = S.lang !== "uz";
    $("g-lang").hidden = $("sep-lang").hidden = S.mode === "custom";
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === S.mode));
    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
    document.querySelectorAll("[data-k]").forEach((b) => { b.classList.toggle("on", S[b.dataset.k]); b.setAttribute("aria-pressed", String(S[b.dataset.k])); });
    renderSkins($("skins"));
    store("tz-cfg", S);
    showBest();
  }
  document.querySelector("nav").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.cn) return openCustom();
    if (b.dataset.edit) return openText();
    if (b.dataset.mode && b.dataset.mode !== S.mode) {
      S.mode = b.dataset.mode;
      if (S.mode === "time") S.n = 30;
      if (S.mode === "words") S.n = 25;
      if (S.mode === "custom" && !Tx.splitText(customText).length) { renderNav(); return openText(); }
    }
    if (b.dataset.n) S.n = +b.dataset.n;
    if (b.dataset.ql) S.quoteLen = b.dataset.ql;
    if (b.dataset.lang) S.lang = b.dataset.lang;
    if (b.dataset.k) S[b.dataset.k] = !S[b.dataset.k];
    renderNav(); reset();
  });

  /* ---------- o'z qiymati va o'z matni ---------- */
  function openCustom() {
    $("cust-l").textContent = S.mode === "time" ? "Necha soniya? (1–3600)" : "Nechta so'z? (1–1000)";
    $("cust-n").max = S.mode === "time" ? 3600 : 1000;
    $("cust-n").value = S.n;
    $("cust").showModal();
    $("cust-n").select();
  }
  $("cust-x").addEventListener("click", () => $("cust").close());
  $("cust-f").addEventListener("submit", () => {
    const v = Math.round(+$("cust-n").value);
    if (v >= 1 && v <= +$("cust-n").max) S.n = v;
  });
  $("cust").addEventListener("close", () => { renderNav(); reset(); });

  function openText() {
    $("txt-a").value = customText;
    $("txt-s").checked = S.shuffle;
    $("txt").showModal();
    $("txt-a").focus();
  }
  $("txt-x").addEventListener("click", () => $("txt").close());
  $("txt-f").addEventListener("submit", () => {
    customText = $("txt-a").value.slice(0, 20000);
    S.shuffle = $("txt-s").checked;
    store("tz-text", customText);
  });
  $("txt").addEventListener("close", () => {
    if (S.mode === "custom" && !Tx.splitText(customText).length) S.mode = "time", S.n = 30;
    renderNav(); reset();
  });

  /* ---------- tez ovoz tugmasi ---------- */
  const SND_ON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const SND_OFF = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function renderSndBtn() {
    const on = S.sound !== "off", b = $("snd");
    const name = on ? (OPTS.find((x) => x.k === "sound").v.find((p) => p[0] === S.sound) || [, ""])[1] : "";
    b.innerHTML = (on ? SND_ON : SND_OFF) + `<span>${on ? "ovoz: " + escS(name) : "ovoz o'chiq"}</span>`;
    b.setAttribute("aria-pressed", String(on));
    b.title = on ? "Klaviatura ovozini o'chirish" : "Klaviatura ovozini yoqish";
    b.classList.toggle("on", on);
  }
  $("snd").addEventListener("click", (e) => {
    e.stopPropagation();
    if (S.sound === "off") { S.sound = S.soundPick || "click"; beep(true); }
    else { S.soundPick = S.sound; S.sound = "off"; }
    apply();
    if (!done) focusIn();
  });

  /* ---------- kunduzgi / tungi rejim ---------- */
  const DARK_SKINS = ["tun", "dengiz", "olcha", "kofe"];
  const sysDark = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  const isDark = () => (S.skin ? DARK_SKINS.includes(S.skin) : !!(sysDark && sysDark.matches));
  const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" fill="currentColor"/></svg>';
  function renderThemeBtn() {
    const dark = isDark(), b = $("theme");
    b.innerHTML = (dark ? SUN : MOON) + `<span class="t"> ${dark ? "kunduzgi" : "tungi"}</span>`;
    b.setAttribute("aria-label", dark ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish");
    b.title = dark ? "Kunduzgi rejim" : "Tungi rejim";
  }
  $("theme").addEventListener("click", () => {
    S.skin = isDark() ? "kun" : "tun";
    apply();
    renderSkins($("skins"));
    if (!done) focusIn();
  });
  if (sysDark) {
    const onSys = () => { if (!S.skin) renderThemeBtn(); };
    if (sysDark.addEventListener) sysDark.addEventListener("change", onSys); else if (sysDark.addListener) sysDark.addListener(onSys);
  }

  /* ---------- rang mavzulari ---------- */
  function renderSkins(el) {
    el.innerHTML = SKINS.map((k) => `<button type="button" data-skin="${k.id}" class="skin${k.id === S.skin ? " on" : ""}" style="--a:${k.a};--b:${k.b}" title="${k.name}" aria-label="Mavzu: ${k.name}" aria-pressed="${k.id === S.skin}"></button>`).join("");
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button.skin");
    if (!b) return;
    S.skin = b.dataset.skin;
    apply();
    renderSkins($("skins"));
    if ($("set").open) renderSettings();
    else if (!done) focusIn();
  });

  /* ---------- sozlamalar oynasi ---------- */
  let tab = "test";
  function optHTML(o) {
    let ctl;
    if (o.skin) ctl = `<div class="skins" id="set-skins"></div>`;
    else if (o.num) ctl = `<input type="number" id="opt-${o.k}" data-num="${o.k}" min="${o.num[0]}" max="${o.num[1]}" value="${S[o.k]}">`;
    else ctl = `<div class="seg">${o.v.map((p, i) => `<button type="button" id="opt-${o.k}-${i}" data-opt="${o.k}" data-i="${i}" class="${S[o.k] === p[0] ? "on" : ""}" aria-pressed="${S[o.k] === p[0]}">${escS(p[1])}</button>`).join("")}</div>`;
    return `<div class="opt"><div class="on-l"><h3>${o.n}</h3>${o.d ? `<p>${o.d}</p>` : ""}</div>${ctl}</div>`;
  }
  function dataHTML() {
    return `<div class="opt"><div class="on-l"><h3>Sozlamalarni nusxalash</h3><p>Boshqa qurilmaga ko'chirish uchun sozlamalaringiz matn ko'rinishida nusxalanadi.</p></div>
      <div class="seg"><button type="button" id="exp">nusxalash</button></div></div>
      <div class="opt col"><div class="on-l"><h3>Sozlamalarni import qilish</h3><p>Nusxalangan matnni shu yerga qo'ying.</p></div>
      <textarea id="imp-a" rows="3" aria-label="Import qilinadigan sozlamalar"></textarea>
      <div class="seg"><button type="button" id="imp">import qilish</button><span id="imp-m" class="msg"></span></div></div>
      <div class="opt"><div class="on-l"><h3>Standart sozlamalar</h3><p>Barcha sozlamalar boshlang'ich holatga qaytadi.</p></div>
      <div class="seg"><button type="button" id="rst">qaytarish</button></div></div>
      <div class="opt"><div class="on-l"><h3>Natijalar va rekordlarni o'chirish</h3><p>Tarix va barcha rekordlar bu brauzerdan o'chiriladi. Buni qaytarib bo'lmaydi.</p></div>
      <div class="seg"><button type="button" id="wipe" class="danger">o'chirish</button></div></div>`;
  }
  function renderSettings() {
    $("set-tabs").innerHTML = TABS.map(([k, n]) => `<button type="button" id="tab-${k}" data-tab="${k}" class="${tab === k ? "on" : ""}" aria-pressed="${tab === k}">${n}</button>`).join("");
    $("set-body").innerHTML = tab === "data" ? dataHTML() : OPTS.filter((o) => o.t === tab).map(optHTML).join("");
    const sk = $("set-skins");
    if (sk) renderSkins(sk);
  }
  $("open-set").addEventListener("click", () => { renderSettings(); $("set").showModal(); });
  $("close-set").addEventListener("click", () => $("set").close());
  $("set").addEventListener("close", () => { renderNav(); reset(); });
  $("set").addEventListener("click", (e) => {
    if (e.target === $("set")) return $("set").close();
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; return renderSettings(); }
    if (b.dataset.opt) {
      const o = OPTS.find((x) => x.k === b.dataset.opt);
      S[o.k] = o.v[+b.dataset.i][0];
      apply(); renderSettings();
      if (o.k === "sound" && S.sound !== "off") S.soundPick = S.sound;
      if (o.k === "sound" || o.k === "vol") beep(true, S.sound === "off" ? "click" : S.sound);
      if (o.k === "errSound" && S.errSound !== "off") beep(false);
      if (o.k === "sfx" && S.sfx) sfx("finish", true);
      if (o.k === "tickSound" && S.tickSound) { tickTone(false); setTimeout(() => tickTone(true), 350); }
      $(b.id) && $(b.id).focus();
      return;
    }
    if (b.id === "exp") return copyText(JSON.stringify(S), b, "nusxalash");
    if (b.id === "imp") {
      try {
        const v = JSON.parse($("imp-a").value);
        if (!v || typeof v !== "object") throw 0;
        Object.assign(S, sanitize(Object.assign({}, S, v)));
        apply(); renderSettings();
        $("imp-m").textContent = "import qilindi ✓";
      } catch (er) { $("imp-m").textContent = "matn noto'g'ri"; }
      return;
    }
    if (b.id === "rst") { Object.assign(S, D); apply(); renderSettings(); return; }
    if (b.id === "wipe") {
      if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "aniqmi? yana bosing"; return; }
      try { Object.keys(localStorage).filter((k) => k.startsWith("tz-best-") || k === "tz-hist" || k === "tz-keys").forEach((k) => localStorage.removeItem(k)); } catch (er) { /* */ }
      b.textContent = "o'chirildi ✓"; delete b.dataset.sure;
      renderHist(); showBest();
      if (statsOpen()) renderStats();
    }
  });
  $("set").addEventListener("change", (e) => {
    const k = e.target.dataset && e.target.dataset.num;
    if (!k) return;
    const o = OPTS.find((x) => x.k === k), v = Math.round(+e.target.value);
    S[k] = Math.max(o.num[0], Math.min(o.num[1], isFinite(v) ? v : 0));
    e.target.value = S[k];
    apply();
  });

  /* ---------- statistika sahifasi ---------- */
  const SF = { lang: "all", mode: "all" };
  let statsShown = 20;
  const statsOpen = () => document.body.classList.contains("st-open");
  const fmtDur = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} soat ${m} daq` : m >= 10 ? `${m} daq` : m ? `${m} daq ${s % 60} s` : `${s} s`; };
  const pad2 = (x) => String(x).padStart(2, "0");
  const fmtDate = (d) => { const x = new Date(d); return `${pad2(x.getDate())}.${pad2(x.getMonth() + 1)}.${x.getFullYear()} ${pad2(x.getHours())}:${pad2(x.getMinutes())}`; };
  const OYLAR = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];

  function openStats(push) {
    if (!done && started) reset();
    document.body.classList.add("st-open");
    document.body.classList.remove("typing");
    $("stats-pg").hidden = false;
    statsShown = 20;
    renderStats();
    window.scrollTo(0, 0);
    if (push && location.hash !== "#statistika") { history.pushState({ tzStats: 1 }, "", "#statistika"); }
    $("st-back").focus({ preventScroll: true });
  }
  function closeStats(push) {
    if (!statsOpen()) return;
    document.body.classList.remove("st-open");
    $("stats-pg").hidden = true;
    if (push && location.hash === "#statistika") {
      if (history.state && history.state.tzStats) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
    renderNav(); reset();
  }
  function segHTML(key, items) {
    return items.map(([v, n]) => `<button type="button" data-sf="${key}" data-v="${v}" class="${SF[key] === v ? "on" : ""}" aria-pressed="${SF[key] === v}">${n}</button>`).join("");
  }
  function progressSVG(list) {
    const el = $("st-chart"), W = el.clientWidth || 600, H = el.clientHeight || 220, p = { l: 40, r: 10, t: 14, b: 24 };
    const d = list.slice().reverse(); // eskidan yangiga
    if (!d.length) { el.innerHTML = ""; return; }
    const ma = Pg.movingAvg(d.map((r) => r.wpm), 10);
    const top = Math.ceil(Math.max(20, ...d.map((r) => r.wpm)) / 20) * 20;
    const X = (i) => p.l + (d.length < 2 ? (W - p.l - p.r) / 2 : (i * (W - p.l - p.r)) / (d.length - 1));
    const Y = (v) => p.t + (1 - v / top) * (H - p.t - p.b);
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = (top * k) / 4, y = Y(v); g += `<line x1="${p.l}" x2="${W - p.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${p.l - 8}" y="${y + 4}" text-anchor="end">${v}</text>`; }
    const step = Math.max(1, Math.ceil(d.length / 7));
    d.forEach((r, i) => { if (i % step === 0 || i === d.length - 1) g += `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === d.length - 1 && d.length > 1 ? "end" : "middle"}">${i + 1}</text>`; });
    const rr = d.length > 120 ? 1.6 : 3;
    d.forEach((r, i) => { g += `<circle cx="${X(i).toFixed(1)}" cy="${Y(r.wpm).toFixed(1)}" r="${rr}" fill="var(--mute)" opacity=".55"><title>${escS(r.t)}: ${r.wpm} wpm</title></circle>`; });
    if (d.length > 1) g += `<path d="${ma.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("")}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    el.innerHTML = g;
  }
  function calendarHTML(all) {
    const counts = Pg.daily(all), WEEKS = 26;
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const dow = (today.getDay() + 6) % 7; // dushanba = 0
    const start = new Date(today); start.setDate(start.getDate() - dow - (WEEKS - 1) * 7);
    const max = Math.max(1, ...Object.values(counts));
    let cells = "", months = "", lastM = -1;
    for (let w = 0; w < WEEKS; w++) {
      const first = new Date(start); first.setDate(first.getDate() + w * 7);
      if (first.getMonth() !== lastM) { months += `<span style="grid-column:${w + 1}">${OYLAR[first.getMonth()]}</span>`; lastM = first.getMonth(); }
      for (let i = 0; i < 7; i++) {
        const x = new Date(start); x.setDate(x.getDate() + w * 7 + i);
        if (x > today) { cells += `<i class="fut" style="grid-column:${w + 1};grid-row:${i + 1}"></i>`; continue; }
        const c = counts[Pg.dayKey(x.getTime())] || 0, lv = c ? Math.min(4, Math.ceil((c / max) * 4)) : 0;
        cells += `<i class="l${lv}" style="grid-column:${w + 1};grid-row:${i + 1}" title="${pad2(x.getDate())}.${pad2(x.getMonth() + 1)}: ${c} ta test"></i>`;
      }
    }
    return `<div class="cal-m">${months}</div><div class="cal-g">${cells}</div>`;
  }
  function renderStats() {
    const all = Pg.normalize(store("tz-hist") || []);
    const list = Pg.filter(all, SF);
    $("st-lang").innerHTML = segHTML("lang", [["all", "hamma tillar"], ["en", "English"], ["uz", "O'zbekcha"], ["uzc", "Ўзбекча"], ["ru", "Русский"]]);
    $("st-mode").innerHTML = segHTML("mode", [["all", "hamma rejimlar"], ["time", "vaqt"], ["words", "so'zlar"], ["quote", "maqol"], ["custom", "o'z matni"], ["practice", "mashq"]]);
    $("st-empty").hidden = all.length > 0;
    $("st-body").hidden = all.length === 0;
    $("st-lang").parentElement.hidden = all.length === 0;
    if (!all.length) return;

    const s = Pg.summary(list), k = Pg.streak(all);
    const trend = s.prev10 !== null && list.length >= 13 ? Math.round(s.last10 - s.prev10) : null;
    const tr = trend === null ? "" : `<em class="${trend >= 0 ? "up" : "down"}">${trend >= 0 ? "▲" : "▼"} ${Math.abs(trend)}</em>`;
    $("st-cards").innerHTML = [
      ["testlar", s.count],
      ["yozilgan vaqt", fmtDur(s.seconds)],
      ["eng yuqori tezlik", s.best + " <small>wpm</small>"],
      ["o'rtacha tezlik", Math.round(s.avg) + " <small>wpm</small>"],
      ["oxirgi 10 ta", Math.round(s.last10) + " <small>wpm</small>" + tr],
      ["o'rtacha aniqlik", Math.round(s.acc) + "%"],
      ["ketma-ket kunlar", k.current + " <small>kun</small>"],
      ["eng uzun seriya", k.longest + " <small>kun</small>"]
    ].map(([n, v]) => `<div><span>${n}</span><strong>${v}</strong></div>`).join("");

    $("st-chart-w").hidden = list.length === 0;
    $("st-none").hidden = list.length > 0;
    requestAnimationFrame(() => progressSVG(list.slice(0, 300)));
    $("st-cal").innerHTML = calendarHTML(all);
    $("st-days").textContent = `Jami ${k.days} kun mashq qilingan.`;

    const bests = [];
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith("tz-best-")) continue;
        const b = Pg.bestLabel(key), v = store(key);
        if (!b || !(v > 0)) continue;
        if (SF.lang !== "all" && b.lang !== SF.lang) continue;
        if (SF.mode !== "all" && b.mode !== SF.mode) continue;
        bests.push({ label: b.label, wpm: v });
      }
    } catch (e) { /* */ }
    bests.sort((a, b) => b.wpm - a.wpm);
    $("st-pb-w").hidden = !bests.length;
    $("st-pb").tBodies[0].innerHTML = bests.map((b) => `<tr><td>${escS(b.label)}</td><td>${b.wpm}</td></tr>`).join("");

    const gr = Pg.groups(list);
    $("st-gr-w").hidden = !gr.length;
    $("st-gr").tBodies[0].innerHTML = gr.slice(0, 12).map((g) => `<tr><td>${escS(g.t)}</td><td>${g.n}</td><td>${Math.round(g.avg)}</td><td>${g.best}</td><td>${Math.round(g.acc)}%</td></tr>`).join("");

    const keys = store("tz-keys") || {};
    const lid = SF.lang === "ru" ? "ru" : SF.lang === "uzc" ? "uzc" : SF.lang === "all" ? Object.keys(keys).sort((a, b) => Object.keys(keys[b]).length - Object.keys(keys[a]).length)[0] || "qwerty" : "qwerty";
    const ks = keys[lid] || {};
    $("st-kb-w").hidden = !Object.keys(ks).length;
    if (Object.keys(ks).length) {
      $("st-kb").innerHTML = kbHTML(lid, true, ks);
      const w = Kb.weakest(ks, 6, 10);
      $("st-weak").innerHTML = w.length ? "Eng ko'p xato qilinadigan tugmalar: " + w.map((x) => `<b>${escS(x.k === " " ? "bo'shliq" : x.k)}</b> ${(x.rate * 100).toFixed(1)}%`).join(" · ") : "Hali yetarli ma'lumot yo'q: har bir tugma kamida 10 marta bosilishi kerak.";
    }

    $("st-all").tBodies[0].innerHTML = list.slice(0, statsShown).map((r) => `<tr><td>${fmtDate(r.d)}</td><td>${escS(r.t)}</td><td>${r.wpm}</td><td>${r.acc}%</td><td>${r.sec ? Math.round(r.sec) + "s" : "—"}</td></tr>`).join("");
    $("st-more").hidden = list.length <= statsShown;
    $("st-all-w").hidden = !list.length;
  }
  $("open-st").addEventListener("click", () => openStats(true));
  $("st-back").addEventListener("click", () => closeStats(true));
  $("stats-pg").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.sf) { SF[b.dataset.sf] = b.dataset.v; statsShown = 20; renderStats(); return; }
    if (b.id === "st-more") { statsShown += 30; renderStats(); }
    if (b.id === "st-csv") {
      const blob = new Blob(["\ufeff" + Pg.toCSV(Pg.filter(Pg.normalize(store("tz-hist") || []), SF))], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "tezyoz-natijalar.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  });
  window.addEventListener("popstate", () => { if (location.hash === "#statistika") openStats(false); else closeStats(false); });
  new ResizeObserver(() => { if (statsOpen()) progressSVG(Pg.filter(Pg.normalize(store("tz-hist") || []), SF).slice(0, 300)); }).observe($("st-chart"));

  /* ---------- ishga tushirish ---------- */
  apply();
  renderNav();
  renderHist();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!started) place(); });
  reset();
  if (location.hash === "#statistika") openStats(false);

  /* ---------- oflayn rejim ---------- */
  function netState() { document.body.classList.toggle("offline", navigator.onLine === false); }
  window.addEventListener("online", netState);
  window.addEventListener("offline", netState);
  netState();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((reg) => {
        /* birinchi ochilishda yuklangan barcha fayllar saqlanadi */
        const urls = [location.href.split("#")[0]].concat(
          performance.getEntriesByType("resource").map((r) => r.name)
            .filter((u) => u.startsWith(location.origin) || /fonts\.(googleapis|gstatic)\.com/.test(u))
        );
        ["assets/icon-192.png", "assets/icon-512.png", "assets/icon-mask-512.png", "assets/icon-180.png", "manifest.webmanifest", "assets/favicon.svg"].forEach((p) => urls.push(new URL(p, location.href).href));
        if (reg.active) reg.active.postMessage({ cache: [...new Set(urls)] });
      }).catch(() => { /* oflayn rejim ishlamasa ham sayt ishlaydi */ });
    });
  }
})();
