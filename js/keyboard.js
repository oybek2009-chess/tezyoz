/* Tezyoz — klaviatura joylashuvlari (brauzer va Node uchun) */
(function (root) {
  "use strict";

  const RU_SHIFT = { "!": "1", '"': "2", "№": "3", ";": "4", "%": "5", ":": "6", "?": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "/": "\\", ",": "." };

  const LAYOUTS = {
    qwerty: {
      name: "QWERTY",
      rows: ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
      shift: {
        "~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0",
        "_": "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/"
      }
    },
    ru: {
      name: "ЙЦУКЕН",
      rows: ["ё1234567890-=", "йцукенгшщзхъ\\", "фывапролджэ", "ячсмитьбю."],
      shift: RU_SHIFT
    },
    uzc: {
      name: "Ўзбек (кирилл)",
      rows: ["ё1234567890ғҳ", "йцукенгшўзхъ\\", "фқвапролджэ", "ячсмитьбю."],
      shift: RU_SHIFT
    }
  };

  /** Belgi qaysi tugmada va Shift kerakmi: { k, shift } yoki null */
  function baseKey(ch, id) {
    const lay = LAYOUTS[id] || LAYOUTS.qwerty;
    if (ch === " ") return { k: " ", shift: false };
    const low = ch.toLowerCase();
    if (lay.rows.some((r) => r.includes(low))) return { k: low, shift: ch !== low };
    if (lay.shift[ch]) return { k: lay.shift[ch], shift: true };
    return null;
  }

  /** Matnga qarab joylashuvni tanlash */
  function detect(text) {
    if (/[ўқғҳ]/i.test(text)) return "uzc";
    if (/[а-яё]/i.test(text)) return "ru";
    return "qwerty";
  }

  /** Tugmalar bo'yicha statistika: eng ko'p xato qilinganlari */
  function weakest(stats, limit, minN) {
    return Object.keys(stats)
      .map((k) => ({ k, n: stats[k].n, bad: stats[k].bad, rate: stats[k].bad / stats[k].n }))
      .filter((x) => x.bad > 0 && x.n >= (minN || 1))
      .sort((a, b) => b.rate - a.rate || b.bad - a.bad)
      .slice(0, limit || 5);
  }

  const api = { LAYOUTS, baseKey, detect, weakest };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TZKeys = api;
})(typeof window !== "undefined" ? window : this);
