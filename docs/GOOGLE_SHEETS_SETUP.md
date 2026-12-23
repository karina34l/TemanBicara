# Panduan Setup Ulang Formulir Konsultasi ke Google Sheets (Dari Awal)

Formulir di `konsultasi.html` mengirim data langsung ke **tab pertama (`Sheet1`)** di Google Sheets melalui **Google Apps Script (Web App)**.

## Langkah Setup (sekitar 3 menit)

1. **Buat Google Sheet baru**
   - Buka [Google Sheets](https://sheets.google.com) dan buat spreadsheet kosong baru (misalnya: `Konsultasi TemanBicara`).

2. **Buka Apps Script dari dalam Sheet**
   - Di menu atas Google Sheets, klik **Extensions → Apps Script** (*Ekstensi → Apps Script*).
   - *(Penting: buka dari dalam Google Sheet agar skrip otomatis terhubung ke Sheet tersebut.)*

3. **Tempel kode baru**
   - Hapus seluruh kode bawaan di editor Apps Script.
   - Salin seluruh isi file `docs/google-apps-script.gs`, tempel ke editor, lalu tekan **Ctrl+S** (simpan).

4. **Tes & Beri Izin (sebelum Deploy)**
   - Di toolbar atas editor Apps Script, ubah pilihan fungsi di sebelah tombol **Run** menjadi **`testSimpan`**.
   - Klik **Run**.
   - Jika muncul permintaan izin (*Authorization required*): pilih akun Google kamu → **Advanced** → **Go to ... (unsafe)** → **Allow**.
   - Kembali ke tab Google Sheet (`Sheet1`): pastikan baris header dan 1 baris uji (`TB-UJI-0001`) langsung muncul. *(Kamu boleh hapus baris uji itu setelahnya.)*

5. **Deploy sebagai Web App**
   - Kembali ke editor Apps Script, klik **Deploy → New deployment** (*Terapkan → Deployment baru*).
   - Klik ikon gerigi di samping *Select type* → pilih **Web app** (*Aplikasi web*).
   - Atur:
     - **Execute as** (*Jalankan sebagai*): **Me** (*Saya*)
     - **Who has access** (*Yang memiliki akses*): **Anyone** (*Siapa saja*)
   - Klik **Deploy**, lalu salin **Web app URL** yang berakhiran `/exec`.

6. **Pasang URL ke project**
   - Buka `js/konsultasi-config.js` dan tempel URL `/exec` ke `GOOGLE_SHEETS_URL`:
     ```js
     GOOGLE_SHEETS_URL: 'https://script.google.com/macros/s/.../exec',
     ```
   - Simpan, lalu **hard-refresh (`Ctrl+Shift+R`)** halaman `konsultasi.html`.

## Kolom di `Sheet1`

| Waktu | Tiket | Nama | Kelas | Topik | Jenis Layanan | Tanggal Preferensi | Kontak | Cerita | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
