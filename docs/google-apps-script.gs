/**
 * Google Apps Script — Penerima Formulir Konsultasi TemanBicara (Versi Simpel)
 *
 * Cara pakai dari awal:
 * 1. Buat Google Sheet baru -> klik Extensions -> Apps Script.
 * 2. Hapus isi awal, tempel seluruh kode ini, lalu simpan (Ctrl+S).
 * 3. Pilih fungsi "testSimpan" di menu atas editor Apps Script, lalu klik Run.
 *    Izinkan akses saat diminta, lalu cek tab pertama (Sheet1) -> header & 1 baris uji harus muncul.
 * 4. Klik Deploy -> New deployment -> pilih tipe "Web app":
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web app URL (/exec) ke file js/konsultasi-config.js pada GOOGLE_SHEETS_URL.
 */

// Opsional: isi ID Spreadsheet hanya jika skrip dibuat langsung di script.google.com
var SPREADSHEET_ID = '';

var HEADERS = [
  'Waktu',
  'Tiket',
  'Nama',
  'Kelas',
  'Topik',
  'Jenis Layanan',
  'Tanggal Preferensi',
  'Kontak',
  'Cerita',
  'Status'
];

function sanitizeCell(value) {
  var text = value === null || value === undefined ? '' : String(value).trim();
  // Cegah formula injection di Google Sheets (=, +, -, @ di awal sel)
  if (/^[=+\-@\t\r]/.test(text)) {
    return "'" + text;
  }
  return text;
}

function getTargetSheet() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Apps Script belum terhubung ke Spreadsheet. Buat skrip lewat Extensions > Apps Script di dalam Google Sheet.');
  }
  var sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function parsePayload(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      var parsed = JSON.parse(e.postData.contents);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (err) {
      // Lanjut baca dari e.parameter jika bukan JSON
    }
  }
  return (e && e.parameter) ? e.parameter : {};
}

function simpanData(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getTargetSheet();
    var waktu = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Asia/Jakarta',
      'yyyy-MM-dd HH:mm:ss'
    );

    sheet.appendRow([
      waktu,
      sanitizeCell(data.tiket || ''),
      sanitizeCell(data.nama),
      sanitizeCell(data.kelas),
      sanitizeCell(data.topik),
      sanitizeCell(data.jenis),
      sanitizeCell(data.tanggal || '-'),
      sanitizeCell(data.kontak || '-'),
      sanitizeCell(data.cerita),
      'Baru'
    ]);

    return {
      status: 'ok',
      tiket: sanitizeCell(data.tiket || ''),
      sheet: sheet.getName()
    };
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    var sheet = getTargetSheet();
    return jsonResponse({
      status: 'ok',
      service: 'TemanBicara Konsultasi Webhook',
      sheet: sheet.getName()
    });
  } catch (err) {
    return jsonResponse({
      status: 'error',
      message: err && err.message ? err.message : 'Gagal membaca sheet.'
    });
  }
}

function doPost(e) {
  try {
    var data = parsePayload(e);
    if (!data.nama || !data.kelas || !data.topik || !data.jenis || !data.cerita) {
      return jsonResponse({
        status: 'error',
        message: 'Data wajib belum lengkap.'
      });
    }
    var result = simpanData(data);
    return jsonResponse(result);
  } catch (err) {
    return jsonResponse({
      status: 'error',
      message: err && err.message ? err.message : 'Gagal menyimpan data.'
    });
  }
}

/**
 * Jalankan fungsi ini sekali lewat tombol "Run" di editor Apps Script
 * untuk memberi izin akses dan memastikan baris uji langsung masuk ke Sheet1.
 */
function testSimpan() {
  var hasil = simpanData({
    tiket: 'TB-UJI-0001',
    nama: 'Tes Awal',
    kelas: '8 A',
    topik: 'Belajar',
    jenis: 'Konsultasi online',
    tanggal: '',
    kontak: '-',
    cerita: 'Ini adalah baris uji coba dari editor Apps Script.'
  });
  Logger.log(JSON.stringify(hasil));
}
