# TemanBicara

Website edukasi **Bimbingan & Konseling (BK)** sekolah. Konsep, identitas visual, halaman, artikel, dan kuis dari project awal tetap dipertahankan. Versi ini menambahkan Ruang Refleksi dan backend Python yang ringan.

## Menjalankan versi sederhana (tanpa Flask)

Kamu tetap bisa membuka `index.html` langsung atau menjalankan server statis:

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000`. Seluruh fitur lama tetap dapat digunakan. Ruang Refleksi juga memiliki pertanyaan cadangan jika API Flask tidak aktif.

## Menjalankan versi Python + Flask

**Windows:** klik dua kali `start_windows.bat`. Skrip ini otomatis membuat virtual environment `.venv` dan memasang dependensi pada pemakaian pertama.

**Linux Mint / MX Linux:** buka terminal di folder project:

```bash
chmod +x start_linux.sh
./start_linux.sh
```

Kedua skrip memakai virtual environment `.venv`, sehingga dependensi tidak mengotori Python sistem. Di Linux, pastikan paket `python3-venv` sudah terpasang (`sudo apt install python3-venv`) bila pembuatan venv gagal.

Lalu buka `http://127.0.0.1:5000`.

Backend Flask menyediakan:
- `GET /api/health` — pemeriksaan status backend.
- `GET /api/prompt` — pertanyaan refleksi harian dari SQLite.
- `GET /api/prompts` — seluruh bank pertanyaan refleksi umum dari SQLite.

SQLite hanya menyimpan **bank pertanyaan umum**, bukan data siswa.

## Struktur tambahan

```text
app.py                 Backend Python Flask
requirements.txt       Dependensi Python
start_windows.bat      Peluncur Windows
start_linux.sh         Peluncur Linux
refleksi.html          Halaman Ruang Refleksi
refleksi.css           Gaya tambahan halaman refleksi
js/refleksi.js         Logika refleksi (skrip klasik, kompatibel file://)
data/temanbicara.db    Database bank pertanyaan (dibuat otomatis)
```

## Privasi dan batasan

- Mood dan catatan refleksi disimpan di `localStorage` browser pada perangkat pengguna. Data tersebut tidak dikirim ke Flask.
- Tombol **Hapus data** pada kuis dan konsultasi dapat dipakai untuk membersihkan data demo dari perangkat.
- Jangan gunakan fitur demo ini untuk menyimpan informasi konsultasi atau cerita yang sangat pribadi.
- Backend ini berjalan lokal pada `127.0.0.1`; belum menyediakan akun multi-pengguna, sinkronisasi, atau layanan konsultasi sungguhan.
- Jangan membuka server debug ke jaringan publik. Untuk penggunaan sekolah sungguhan, perlu perancangan keamanan, persetujuan, dan pengelolaan data yang sesuai.

## Fitur project awal yang dipertahankan

- Beranda, edukasi, layanan, konsultasi, tentang, dan profil lokal.
- Enam belas artikel edukasi.
- Kuis refleksi diri.
- Navigasi responsif dan interaksi yang sudah ada pada `Animasi.js`.
- Fitur baca artikel, pencarian/filter, mode baca, serta penyimpanan lokal yang sudah tersedia.
