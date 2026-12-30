# Sunday Studio 2.0

Studio lokal SafaMarwah Production untuk mengelola Reels dan Shorts vertikal. Tampilan berbahasa Indonesia, dengan gaya awal Dark Minimalist dan narasi Inggris.

## Mulai di Mac

1. Ekstrak ZIP. Di Antigravity, pilih **Open Folder**, lalu buka **folder utama proyek** yang berisi file ini dan index.html. Jangan buka folder induk atau hanya subfolder ui.
2. Di terminal proyek Antigravity, jalankan perintah berikut. Cara alternatifnya, buka index.html di Google Chrome dari Finder.

```sh
open -a "Google Chrome" index.html
```

3. Pilih **The Sunday Call → Buka editor → 03 Dua detik → Prompt Flow**. Di Flow gunakan Style-C.png sebagai acuan dan pilih rasio 9:16. Dashboard ini tidak menggunakan kredit, merender video, atau mengunggah ke media sosial.
4. Dari **Ekspor** lihat dulu SRT atau unduh ZIP. Untuk menghasilkan bahan episode berikutnya, gunakan chat Agent di Antigravity.

```text
/sunday-reels Buat episode 04 tentang penjahit yang selalu menyimpan satu kancing dari setiap seragam sekolah anaknya. Durasi 28 detik, 6 scene, voice-over Inggris. Pakai Style C. Buat paket lengkap, tulis episode.json dan perbarui indeks dashboard.
```

5. Setelah agen selesai, muat ulang tab dashboard. Pilih **Dari Antigravity → Impor** di baris episode baru. Jika Python 3 tidak tersedia, gunakan **Impor episode** dan pilih episode.json secara langsung.

Jika perintah skill belum muncul, mulai chat baru di folder yang sama dan ketik “Baca .agents/skills/sunday-reels/SKILL.md lalu gunakan petunjuknya untuk episode baru.” Di Finder, Command + Shift + titik menampilkan folder tersembunyi.

## Alur kerja

- **Dasbor** menampilkan episode yang terakhir dibuka dan jumlah prompt yang sudah berisi nama, arahan, dan catatan. Klip selesai dihitung dari centang per scene. Angka di dasbor berasal dari proyek lokal.
- **Episode** menyediakan pencarian, filter status, duplikasi dan arsip. Klik judul untuk mengedit. Duplikasi menyalin naskah dan mereset tanggal, progres klip serta unggahan.
- **Detail** mengatur premis, status produksi, bahasa, tanggal target, platform, caption, gaya bersama dan batasan. Jika mulai dari sini, unduh JSON dan gunakan **Salin brief Antigravity**. Lampirkan JSON ke chat Agent bersama perintah tersebut.
- **Scene** mengatur nama, durasi, prompt, catatan dan cue. Pilih panah untuk mengubah urutan. Prompt lengkap memadukan gaya, instruksi shot dan batasan. Waktu cue relatif terhadap awal scene dalam detik. Periksa durasi lagi sesudah merekam VO.
- **Aset** menerima gambar, audio dan klip. Unggah dari editor scene untuk menautkan ke scene tertentu. Gunakan Sampul pada kartu gambar untuk mengganti cover. Format pemutaran video bergantung pada codec yang didukung browser.
- **Kalender** menggunakan tanggal target di Detail. Terbit adalah status manual. Kalender tidak mengirim pengingat dan tidak menjadwalkan unggahan ke platform.
- **Ekspor** mengecek cue yang tumpang tindih, panjang subtitle dan kelengkapan. Paket ZIP berisi storyboard, prompt Flow, VO, SRT, caption, arahan visual dan episode.json. JSON draf dapat diunduh meskipun episode belum selesai.

## Menjaga data

Gunakan browser, profil, dan lokasi folder yang sama. Jangan gunakan mode samaran. Metadata episode memakai localStorage dan file media memakai IndexedDB. Jangan mengedit salinan yang sama dari dua tab. Memindahkan folder, menghapus data situs atau mengganti profil dapat membuat data lokal tidak tersedia. Jika ada peringatan penyimpanan, segera ekspor.

**Episode → Cadangkan** menyimpan JSON seluruh episode dan arsip. **Impor JSON** memulihkan sebagai salinan baru. File cadangan tidak memuat media. Simpan berkas asli atau pilih **Aset → ZIP unggahan** untuk unggahan tiap episode sampai 128 MB. Untuk ukuran lebih besar, unduh satu per satu. Saat memulihkan, tautkan kembali aset dari berkas asli. Tiga sampul contoh tersedia di Style-C.png dan covers/.

Dashboard dan folder proyek memakai penyimpanan berbeda. Perintah /sunday-reels menulis file proyek. Perubahan di dashboard tetap lokal sampai diekspor. Impor selalu membuat salinan agar versi sebelumnya tetap tersedia. Arsipkan versi lama setelah memeriksa penggantinya.

## Contoh dan pemeliharaan

- EP 01, The Sunday Call • 28 detik. Contoh produksi dengan 6 scene dan SRT.
- EP 02, One More Bowl • 24 detik. Contoh naskah baru tentang teman makan malam Ibu.
- EP 03, The Second Umbrella • 24 detik. Kerangka ide dengan arahan dan cue yang sengaja masih kosong. Lengkapi dulu untuk ekspor ZIP.

Dashboard tidak memerlukan instalasi paket. Skrip tambahan untuk agen memakai Python 3.8 atau lebih baru. Untuk memperbarui daftar masukan setelah mengedit berkas secara manual, jalankan dari root proyek.

```sh
python3 .agents/skills/sunday-reels/scripts/refresh.py
```

Untuk mengekspor versi folder menggunakan Python, jalankan perintah berikut.

```sh
python3 .agents/skills/sunday-reels/scripts/export.py episodes/01-the-sunday-call/episode.json
```

Uji unit opsional memakai Node.js 20 atau lebih baru dengan `node tests/check.cjs`. Lisensi Lucide dan JSZip tersedia di ui/lib. [Dokumentasi skill Antigravity](https://antigravity.google/docs/skills/) · [Panduan Google Flow](https://support.google.com/flow/answer/16353334?hl=en)

## Lisensi dan privasi

Kode asli memakai [lisensi MIT](LICENSE). Hak atas naskah dan ilustrasi contoh [tetap dicadangkan](CONTENT-RIGHTS.md). Simpan proyek produksi di salinan terpisah. Sebelum mengunggah perubahan ke GitHub, periksa isi ui/from-agent.js karena skrip refresh menyalin isi episode lokal ke berkas itu.
