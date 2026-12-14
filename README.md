# Tezyoz

O'zbek va ingliz tillarida yozish tezligini o'lchaydigan minimalistik test.
Hech qanday kutubxona va yig'ish (build) bosqichi yo'q: oddiy HTML, CSS va JavaScript.

*A minimalist typing speed test for Uzbek and English. Plain HTML/CSS/JS, no build step.*

## Imkoniyatlar

- **Uch rejim:** vaqt (15, 30, 60, 120 s), so'zlar (10, 25, 50, 100) va maqollar
- **Ikki til:** English va O'zbekcha
- **Qo'shimchalar:** tinish belgilari va raqamlar
- **Natijalar:** WPM, xom tezlik, aniqlik, barqarorlik, belgilar statistikasi, har soniyadagi tezlik grafigi
- **Xato so'zlar** ro'yxati va **"shu so'zlarni takrorlash"** tugmasi
- **Rekordlar** va **so'nggi natijalar tarixi** (brauzerda saqlanadi)
- **7 ta rang mavzusi:** tizim bo'yicha, kun, tun, qum, dengiz, olcha, o'rmon
- Klaviatura ovozi, Caps Lock ogohlantirishi, yozish paytida chalg'ituvchi qismlar yashiriladi
- Telefon va planshetda ham ishlaydi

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

## Tuzilma

```
index.html            sahifa
css/style.css         uslublar va rang mavzulari
js/words.js           so'zlar va maqollar
js/stats.js           WPM, aniqlik va boshqa hisoblar
js/app.js             test mantig'i va interfeys
tests/                unit testlar
```

## Hissa qo'shish

So'zlar yoki maqollar qo'shish uchun `js/words.js` faylini tahrirlang va pull request yuboring.

## Litsenziya

[MIT](LICENSE)
