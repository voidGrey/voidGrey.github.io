# voidgrey.netlify.app

Canlı CV'm: <https://voidgrey.netlify.app> ([English](https://voidgrey.netlify.app/en/))

Astro ile üretilen statik bir site. Arka plandaki gözler bir Web Worker içinde, Canvas 2D ile karakterlerden çizilir.

## Güncelleme

- İçerik: `src/data/content.js`. Site ve PDF CV aynı dosyadan üretilir.
- Arayüz metinleri: `src/data/ui.js`
- Son commit tarihleri GitHub'dan ziyaret anında gelir.
- Yayın: `npm run build` sonrasında `dist/` klasörü Netlify'daki `voidgrey` projesine yüklenir. Adres `content.js` içindeki `site` alanındadır.

## Komutlar

```sh
npm install
npm run dev          # yerel geliştirme
npm run build        # site ve PDF'ler, dist/ (Chrome veya Edge gerekir)
npm run pdf:private  # telefon numaralı PDF, private/ (.env içinde CV_PHONE gerekir)
```
