# Bertahan di Pulau

[![make.fun](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/gustzy2000-dev/survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/gustzy2000-dev/survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

Game survival 2D orisinal berbahasa Indonesia yang berjalan luring di
browser desktop dari file statis. Kamu terdampar di sebuah pulau: kumpulkan
kayu, batu, dan buah beri, bangun api unggun dan tempat berteduh, dan
bertahanlah dari babi hutan di siang hari serta serigala di malam hari.
Skor = jumlah hari kamu bertahan hidup.

## Cara main

```sh
node serve.ts
# buka http://127.0.0.1:8125/
```

| Tombol | Aksi |
| --- | --- |
| WASD / panah | Bergerak |
| E | Kumpulkan (kayu, batu, buah beri) |
| B | Bangun api unggun, lalu tempat berteduh |
| F | Makan |
| Spasi | Serang |
| Enter | Mulai |
| R | Main lagi setelah game over |

Tombol-tombol di bawah layar juga bisa diklik dengan mouse.

## Aturan main

- **Siang dan malam:** satu hari penuh 90 detik; malam dimulai setelah 60%
  hari berlalu. Serigala hanya muncul di malam hari.
- **Lapar:** lapar berkurang terus; kalau habis, kesehatan ikut turun. Makan
  buah beri atau daging dari ancaman yang dikalahkan.
- **Bangun:** api unggun (5 kayu + 3 batu) memulihkan kesehatan di dekatnya;
  tempat berteduh (10 kayu + 5 batu) membuat serigala menjauh di malam hari.
- **Ancaman:** babi hutan di siang hari, serigala di malam hari. Kalahkan
  mereka dengan Spasi untuk +2 makanan.

## Tangkapan layar

Tampilan diam untuk tangkapan layar tersedia lewat `?shot=`:

- `?shot=title` — layar judul
- `?shot=day` — siang hari, sedang menebang pohon
- `?shot=night` — malam hari, api unggun dan serigala
- `?shot=built` — tempat berteduh dan api unggun sudah berdiri

## Struktur

- `game/` — permainan (HTML + modul JavaScript, semua gambar digambar dari
  kode, semua bunyi dibuat dengan WebAudio; tanpa aset luar dan tanpa
  jaringan)
- `screenshots/` — 4 tangkapan layar dari permainan
- `main.ts` — menulis `dossier.json` untuk make.fun (Node 22)
- `vendor/makefun-game.ts` — pustaka dossier dari kit make.fun (tidak diubah)

## Kompetisi

Entry untuk [Make the best survival game](https://make.fun/bounty/best-survival-game-20261130-2200)
di make.fun. Semua kode, gambar, bunyi, dan nama adalah karya orisinal —
bukan salinan game komersial apa pun.
