/* Tezyoz — matn yordamchilari (brauzer va Node uchun) */
(function (root) {
  "use strict";

  const PAIRS = [
    ["o'", "ў"], ["g'", "ғ"], ["sh", "ш"], ["ch", "ч"], ["yo", "ё"], ["yu", "ю"], ["ya", "я"], ["ye", "е"]
  ];
  const ONE = {
    a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н",
    o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з", c: "ц", w: "в", "'": "ъ"
  };
  const isLetter = (c) => /[a-z]/i.test(c || "");
  const up = (s) => s.toUpperCase();

  /** O'zbek lotin yozuvini kirill yozuviga o'giradi */
  function translitUz(text) {
    let out = "";
    for (let i = 0; i < text.length; ) {
      const two = text.slice(i, i + 2), low2 = two.toLowerCase();
      // "yo'l" = y + o', "yo" emas
      const pair = PAIRS.find((p) => p[0] === low2 && !(low2[0] === "y" && text[i + 2] === "'"));
      if (pair) {
        const cyr = pair[1];
        out += two[0] === two[0].toUpperCase() && isLetter(two[0]) ? up(cyr) : cyr;
        i += 2;
        continue;
      }
      const c = text[i], low = c.toLowerCase();
      if (low === "e" && !isLetter(text[i - 1])) out += c === "E" ? "Э" : "э";
      else if (ONE[low] !== undefined && (low !== "'" || isLetter(text[i - 1]))) out += c !== low ? up(ONE[low]) : ONE[low];
      else out += c;
      i++;
    }
    return out;
  }

  /** Maqollarni uzunligi bo'yicha saralash: short | medium | long | all */
  function byLength(list, len) {
    if (len === "short") return list.filter((q) => q.length < 35);
    if (len === "medium") return list.filter((q) => q.length >= 35 && q.length < 50);
    if (len === "long") return list.filter((q) => q.length >= 50);
    return list;
  }

  /** Foydalanuvchi matnini so'zlarga ajratish */
  function splitText(text) {
    return String(text).replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  }

  const api = { translitUz, byLength, splitText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TZText = api;
})(typeof window !== "undefined" ? window : this);
