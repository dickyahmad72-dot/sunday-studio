# Kontrak episode

Satu objek JSON UTF-8 per episode. Lihat contoh lengkap di episodes/01-the-sunday-call/episode.json bila tersedia. Berikut contoh struktur untuk uji satu klip empat detik.

```json
{
  "title": "One More Cup",
  "seconds": 4,
  "language": "EN",
  "reference": "Create a vertical dark minimalist cut-paper illustration of a woman in a teal sweater with two ivory cups at a small oak table. Cool dawn light, amber rim. No lettering.",
  "style": "Vertical 9:16. Dark minimalist 2D cut-paper animation. Midnight blue silhouettes, teal, one amber accent.",
  "constraints": "Single shot, ambient sound only, no text, speech or music.",
  "caption": "Who would you pour the second cup for?",
  "test": 1,
  "fallback": "Jika dua cangkir menyatu, mulai dengan kedua cangkir terpisah dan gerakkan hanya uapnya.",
  "scenes": [
    {
      "name": "Dua cangkir",
      "seconds": 4,
      "shot": "Locked overhead shot. Two ivory cups on an oak table. A woman in a teal sleeve slides one cup toward an empty chair. Thin steam rises. A quiet ceramic scrape.",
      "note": "Tahan kamera sampai terlihat kursi kosong di seberang meja.",
      "cues": [[0.2, 2.9, "She still made tea for two."]]
    }
  ]
}
```

- Waktu cue dalam detik relatif dari AWAL ADEGAN, sampai tiga desimal. Setiap cue adalah [mulai, selesai, teks]. Adegan sunyi memakai []. Teks di cues juga menjadi naskah VO. Gunakan maksimal dua baris pendek per cue. Pisahkan frasa panjang.
- seconds di tingkat episode sama dengan jumlah semua scene. test merupakan nomor adegan paling sulit, mulai dari 1. language merupakan kode seperti EN atau ID.
- reference berisi prompt gambar master atau nama file acuan dan cara pakainya. style dan constraints otomatis mengapit setiap shot. Tulis shot dalam bahasa Inggris dan note dalam bahasa Indonesia. Catat gerak kamera dan audio di shot.
- Jalankan dari akar proyek. Ganti lokasi JSON sesuai episode. Gunakan lokasi absolut skrip jika folder skill dipindah.

```sh
python3 .agents/skills/sunday-reels/scripts/export.py episodes/02-one-more-cup/episode.json
```

File akan ditulis di subfolder baru bernama paket, paket-02, dan seterusnya. Jika mengerjakan secara manual, buat 01-Storyboard.md, 02-Google-Flow.txt, 03-Voiceover.txt, 04-Subtitle-EN.srt (ganti EN mengikuti bahasa), 05-Caption.txt dan 06-Referensi.txt. Berikan jalur ke paket terbaru. Cek timing terhadap rekaman asli setelah audio tersedia.
