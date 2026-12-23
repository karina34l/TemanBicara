/* =========================================================
   Konfigurasi Integrasi Google Sheets – Halaman Konsultasi
   Tempel URL Web App hasil Deploy Google Apps Script di bawah.
   Panduan lengkap ada di docs/GOOGLE_SHEETS_SETUP.md.
   ========================================================= */
window.TEMANBICARA_CONFIG = Object.assign({}, window.TEMANBICARA_CONFIG, {
  // URL Web App (/exec) hasil Deploy Google Apps Script
  GOOGLE_SHEETS_URL: 'https://script.google.com/macros/s/AKfycbwQP5AzjaETohlZB9qL9WlEBfzDYJHXWoSzYfQuCbpw80Sk6ZWWPtUiCJpJT5QX8XXYSA/exec',

  // Batas waktu tunggu pengiriman ke Google Sheets (milidetik)
  SUBMIT_TIMEOUT_MS: 12000
});
