<div align="center">

<img src="https://oybek2009-chess.github.io/img/tezyoz.webp" alt="Tezyoz skrinshoti" width="100%">

# ⌨️ Tezyoz

**O'zbek, ingliz va rus tillarida yozish tezligini o'lchaydigan minimalistik test.**

[![Ochish](https://img.shields.io/badge/Ochish-oybek2009--chess.github.io%2Ftezyoz%2F-7c3aed?style=for-the-badge&logo=googlechrome&logoColor=white)](https://oybek2009-chess.github.io/tezyoz/)
[![Portfolio](https://img.shields.io/badge/Portfolio-oybek2009--chess.github.io-4f46e5?style=for-the-badge&logo=github&logoColor=white)](https://oybek2009-chess.github.io/)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white) ![Litsenziya](https://img.shields.io/badge/litsenziya-MIT-22c55e?style=flat-square)

</div>

## ✨ Imkoniyatlar
- **To'rt rejim:** vaqt (15, 30, 60, 120 s yoki o'z qiymatingiz), so'zlar (10, 25, 50, 100), maqollar (qisqa, o'rta, uzun) va o'z matningiz.
- **To'rt til:** English, O'zbekcha, Ўзбекча (kirill), Русский; ixtiyoriy tinish belgilari va raqamlar. `o'` va `g'` qiyin bo'lsa, apostrofsiz o'zbekcha so'zlar rejimi bor.
- **Natijalar:** WPM, xom tezlik, aniqlik, barqarorlik, belgilar statistikasi va har soniyadagi tezlik grafigi.
- **Xatolar bilan ishlash:** xato so'zlar ro'yxati, "shu so'zlarni takrorlash" va "xato so'zlarni mashq qilish" tugmalari, klaviaturada xatolar xaritasi va eng qiyin 5 ta tugma.
- **Ekrandagi klaviatura:** keyingi tugma yonadi; QWERTY, ЙЦУКЕН va o'zbek kirill joylashuvlari.
- **Reyting jadvali:** har bir test turi bo'yicha, bugun / hafta / hamma vaqt kesimida (onlayn yoki shu brauzerda).
- **Statistika sahifasi:** tezlik o'sishi grafigi, faollik kalendari, ketma-ket kunlar, rekordlar, CSV eksport.
- **Sozlamalar:** qiyinlik (oddiy, ekspert, usta), 7 ta shrift, kursor shakllari, klaviatura ovozlari (klik, mexanik, yozuv mashinasi va boshqalar), diqqat rejimi, sozlamalarni nusxalash va import qilish.
- **10 ta rang mavzusi** va kunduzgi / tungi rejim (☀/☾).
- **Internetsiz ishlaydi** (onlayn reytingdan tashqari) va telefon uchun moslashgan; ilova sifatida qo'shish mumkin.
- **Tugmalar:** `Tab` + `Enter` yoki `Esc` — qayta boshlash, `Ctrl` + `Backspace` — butun so'zni o'chirish.

## 🛠️ Texnologiyalar
Kutubxona va build bosqichisiz: oddiy HTML, CSS va JavaScript. Offline rejim uchun service worker (`sw.js`), onlayn reyting uchun Supabase. Hisoblash funksiyalari (`js/stats.js`) Node'ning o'rnatilgan test vositasi bilan tekshiriladi.

## 🚀 Ishga tushirish
Saytni oching: **[oybek2009-chess.github.io/tezyoz](https://oybek2009-chess.github.io/tezyoz/)**.

Mahalliy: repozitoriyni yuklab oling va `index.html` ni brauzerda oching yoki lokal server bilan:

```bash
npm start
npm test      # testlar
```

<details>
<summary>Onlayn reytingni o'z Supabase bazangizga ulash</summary>

Sayt Supabase'ga ulangan va reyting umumiy. Fork qilsangiz, `js/config.js` ni bo'shatsangiz reyting faqat brauzerda saqlanadi. O'z bazangizni ulash uchun:

1. [supabase.com](https://supabase.com) da bepul akkaunt va yangi loyiha oching.
2. **SQL Editor** bo'limida [`supabase/schema.sql`](supabase/schema.sql) matnini qo'yib, **Run** tugmasini bosing.
3. **Project Settings → API Keys** bo'limidan **Publishable key** (`sb_publishable_...`) va bosh sahifadan **Project URL** ni nusxalang.
4. Ularni [`js/config.js`](js/config.js) fayliga yozing:

   ```js
   window.TZConfig = {
     supabaseUrl: "https://xxxxxxxx.supabase.co",
     supabaseKey: "sb_publishable_..." // ochiq (publishable) kalit
   };
   ```

5. Commit qilib, GitHub'ga push qiling.

Publishable (yoki eski `anon`) kalit ochiq kalit, uni saytga qo'yish xavfsiz: bazadagi qoidalar faqat o'qish va yangi natija qo'shishga ruxsat beradi. `secret` yoki `service_role` kalitini hech qachon saytga qo'ymang.

Eslatma: sayt brauzerda ishlagani uchun reytingni aldashdan to'liq himoya yo'q; baza faqat aqlga sig'maydigan natijalarni (masalan 350 wpm dan yuqori) qaytaradi.
</details>

<details>
<summary>Loyiha tuzilmasi</summary>

```
index.html            sahifa
css/style.css         uslublar va rang mavzulari
js/words.js           so'zlar va maqollar
js/text.js            kirillga o'girish va matn yordamchilari
js/keyboard.js        klaviatura joylashuvlari
js/board.js           reyting jadvali (Supabase yoki brauzer)
js/progress.js        statistika sahifasi hisob-kitoblari
js/stats.js           WPM, aniqlik va boshqa hisoblar
js/config.js          onlayn reyting sozlamalari
js/app.js             test mantig'i va interfeys
sw.js                 oflayn rejim (service worker)
supabase/schema.sql   reyting uchun baza sxemasi
tests/                unit testlar
```
</details>

So'z yoki maqol qo'shish uchun `js/words.js` ni tahrirlab, pull request yuboring.

## 📄 Litsenziya
[MIT](LICENSE) — kodni nom ko'rsatib erkin ishlatish mumkin.

---

<div align="center">
<sub>Muallif: <b>Oybek</b> · <a href="https://t.me/x3_stone">Telegram @x3_stone</a> · <a href="https://oybek2009-chess.github.io/">Portfolio</a></sub>
</div>
