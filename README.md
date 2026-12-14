# Tezyoz

O'zbek, ingliz va rus tillarida yozish tezligini o'lchaydigan minimalistik test.
Hech qanday kutubxona va yig'ish (build) bosqichi yo'q: oddiy HTML, CSS va JavaScript.

*A minimalist typing speed test for Uzbek (Latin and Cyrillic), English and Russian. Plain HTML/CSS/JS, no build step.*

## Imkoniyatlar

- **To'rt rejim:** vaqt (15, 30, 60, 120 s yoki o'z qiymatingiz), so'zlar (10, 25, 50, 100 yoki o'z qiymatingiz), maqollar (qisqa, o'rta, uzun) va o'z matningiz
- **To'rt til:** English, O'zbekcha, Ўзбекча (kirill), Русский
- **Qo'shimchalar:** tinish belgilari va raqamlar
- **Natijalar:** WPM, xom tezlik, aniqlik, barqarorlik, belgilar statistikasi, har soniyadagi tezlik grafigi
- **Xato so'zlar** ro'yxati, **"shu so'zlarni takrorlash"** va **"xato so'zlarni mashq qilish"** tugmalari
- **Ekrandagi klaviatura:** keyingi bosiladigan tugma (kerak bo'lsa Shift bilan) yonadi, bosilgan tugma yashil yoki qizil bo'ladi; QWERTY, ЙЦУКЕН va o'zbek kirill joylashuvlari
- **Xatolar xaritasi:** natijada qaysi tugmalarda ko'p xato qilganingiz klaviaturada rang bilan ko'rsatiladi va eng qiyin 5 ta tugma sanaladi
- **Reyting jadvali:** har bir test turi bo'yicha o'yinchilar tezligi; bugun, hafta va hamma vaqt kesimida (onlayn yoki shu brauzerda)
- **Apostrofsiz o'zbekcha:** `o'` va `g'` belgisini topish qiyin bo'lsa, so'zlar apostrofsiz beriladi (`ozbek`, `galaba`). Yoqilganda `'` o'rniga `‘ ’ ʻ ʼ` va `` ` `` ham qabul qilinadi
- **Rekordlar** va **so'nggi natijalar tarixi** (brauzerda saqlanadi)
- **10 ta rang mavzusi:** tizim bo'yicha, kun, tun, qum, dengiz, olcha, o'rmon, siyoh, kofe, muz
- **Internetsiz ishlaydi:** bir marta ochilgan sayt keyin internetsiz ham ochiladi (onlayn reytingdan tashqari)
- **Statistika sahifasi:** tezlik o'sishi grafigi, faollik kalendari, ketma-ket kunlar, rekordlar, test turlari bo'yicha jadval, barcha testlardagi xatolar xaritasi, CSV eksport
- **Kunduzgi / tungi rejim:** tepadagi ☀/☾ tugmasi bilan bir bosishda almashadi
- **Telefon uchun moslashgan:** ixcham menyu, bosib boshlash, yozishda faqat matn qoladi, sozlamalar va reyting pastdan chiqadigan oynada; telefon ekraniga ilova sifatida qo'shish mumkin

## Sozlamalar

| Bo'lim | Opsiyalar |
|---|---|
| Test | qiyinlik (oddiy, ekspert, usta), xatoda to'xtash (harfda, so'zda), ishonch rejimi, ko'r rejim, minimal tezlik va aniqlik, qayta boshlash tugmasi, Caps Lock ogohlantirishi |
| Ko'rinish | rang mavzusi, 7 ta shrift, matn o'lchami, ko'rinadigan qatorlar soni, kursor shakli (chiziq, blok, tagchiziq, yo'q), silliq kursor, xatoni harf yoki so'z bo'yicha belgilash, ekrandagi klaviatura (keyingi tugma, bosilgan tugma, ikkalasi, o'chiq), xatolar xaritasi, taymer, jarayon chizig'i, jonli tezlik va aniqlik, diqqat rejimi |
| Ovoz | klaviatura ovozi (klik, mexanik, yozuv mashinasi, signal, pufak, tomchi, musiqa, retro), ovoz balandligi, xato ovozi (past, zarba, g'uvillash), voqea ohanglari (boshlanish, tugash, yangi rekord, to'xtatildi), oxirgi 5 soniya chiqillashi |
| Ma'lumotlar | sozlamalarni nusxalash va import qilish, standart holatga qaytarish, natija va rekordlarni o'chirish |

## Tugmalar

| Tugma | Vazifa |
|---|---|
| `Tab` + `Enter` | Qayta boshlash |
| `Esc` | Qayta boshlash |
| `Ctrl` + `Backspace` | Butun so'zni o'chirish |

## Ishga tushirish

Repozitoriyni yuklab oling va `index.html` faylini brauzerda oching. Yoki lokal server bilan:

```bash
npm start
```

## Testlar

Hisoblash funksiyalari (`js/stats.js`) Node'ning o'rnatilgan test vositasi bilan tekshiriladi:

```bash
npm test
```

## GitHub Pages'ga joylash

1. Repozitoriyning **Settings → Pages** bo'limiga kiring.
2. **Source:** `Deploy from a branch`, **Branch:** `main`, papka: `/ (root)`.
3. Bir necha daqiqadan keyin sayt `https://<foydalanuvchi>.github.io/<repo>/` manzilida ochiladi.

## Onlayn reyting (Supabase)

Sayt Supabase'ga ulangan va reyting umumiy. Agar o'z nusxangizni (fork) qilsangiz, `js/config.js` ni bo'shatsangiz reyting faqat brauzerda saqlanadi. O'z bazangizni ulash uchun:

1. [supabase.com](https://supabase.com) da bepul akkaunt va yangi loyiha (project) oching.
2. Loyihada **SQL Editor** bo'limiga kiring, [`supabase/schema.sql`](supabase/schema.sql) faylidagi matnni qo'yib, **Run** tugmasini bosing.
3. **Project Settings → API Keys** bo'limidan **Publishable key** (`sb_publishable_...`) ni, loyiha bosh sahifasidan **Project URL** ni nusxalang.
4. Ularni [`js/config.js`](js/config.js) fayliga yozing:

   ```js
   window.TZConfig = {
     supabaseUrl: "https://xxxxxxxx.supabase.co",
     supabaseKey: "sb_publishable_..." // ochiq (publishable) kalit
   };
   ```

5. Commit qilib, GitHub'ga push qiling.

Publishable (yoki eski `anon`) kaliti ochiq kalit, uni saytga qo'yish xavfsiz: bazadagi qoidalar faqat o'qish va yangi natija qo'shishga ruxsat beradi. `secret` yoki `service_role` kalitini hech qachon saytga qo'ymang.

Eslatma: sayt brauzerda ishlagani uchun reytingni aldashdan to'liq himoya yo'q. Baza faqat aqlga sig'maydigan natijalarni (masalan 350 wpm dan yuqori) qaytaradi. Keraksiz yozuvlarni Supabase panelidagi **Table Editor** orqali o'chirish mumkin.

## Tuzilma

```
index.html            sahifa
css/style.css         uslublar va rang mavzulari
js/words.js           so'zlar va maqollar
js/text.js            kirillga o'girish va matn yordamchilari
js/keyboard.js        klaviatura joylashuvlari
js/board.js           reyting jadvali (Supabase yoki brauzer)
js/progress.js        statistika sahifasi hisob-kitoblari
sw.js                 oflayn rejim (service worker)
js/config.js          onlayn reyting sozlamalari
supabase/schema.sql   reyting uchun baza sxemasi
js/stats.js           WPM, aniqlik va boshqa hisoblar
js/app.js             test mantig'i va interfeys
tests/                unit testlar
```

## Hissa qo'shish

So'zlar yoki maqollar qo'shish uchun `js/words.js` faylini tahrirlang va pull request yuboring.

## Litsenziya

[MIT](LICENSE)
