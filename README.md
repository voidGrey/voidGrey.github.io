# voidgrey.github.io

Canlı CV'm: <https://voidgrey.github.io> ([English](https://voidgrey.github.io/en/))

Astro ile üretilen statik bir site. Arka plandaki gözler bir Web Worker içinde, Canvas 2D ile karakterlerden çizilir.

## Güncelleme

- İçerik: `src/data/content.js`. Site ve PDF CV aynı dosyadan üretilir.
- Arayüz metinleri: `src/data/ui.js`
- Son commit tarihleri her derlemede GitHub'dan gelir. Site `main` dalına her gönderimde ve her gün yeniden yayınlanır.

## Komutlar

```sh
npm install
npm run dev          # yerel geliştirme
npm run build        # site ve PDF'ler, dist/ (Chrome veya Edge gerekir)
npm run pdf:private  # telefon numaralı PDF, private/ (.env içinde CV_PHONE gerekir)
```
