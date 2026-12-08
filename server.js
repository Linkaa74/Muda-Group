const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MODEL_ID = 'gemini-4-hydrogen';
const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_UPLOAD_MIMES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'application/pdf': '.pdf',
};
const EXT_TO_ALLOWED_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.pdf': 'application/pdf',
};

app.use('/uploads', express.static(UPLOADS_DIR, {
  dotfiles: 'ignore',
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
  },
}));

app.post(
  '/api/uploads',
  express.raw({
    type: ['image/*', 'video/*', 'application/pdf', 'application/octet-stream'],
    limit: '25mb',
  }),
  (req, res) => {
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        return res.status(400).json({ error: 'Berkas kosong atau tidak terbaca.' });
      }
      if (buf.length > 25 * 1024 * 1024) {
        return res.status(413).json({ error: 'Ukuran berkas melebihi batas maksimal 25 MB.' });
      }
      const rawNameHeader = String(req.headers['x-file-name'] || 'upload').trim();
      let decodedName = rawNameHeader;
      try { decodedName = decodeURIComponent(rawNameHeader); } catch { /* keep raw */ }
      const safeName = decodedName.replace(/[^A-Za-z0-9._\- ()]+/g, '_').slice(0, 180) || 'upload';
      const origExt = path.extname(safeName).toLowerCase();

      const hdrType = String(req.headers['x-file-type'] || req.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();

      let mimeType = ALLOWED_UPLOAD_MIMES[hdrType] ? hdrType : '';
      if (!mimeType && hdrType === 'application/octet-stream' && EXT_TO_ALLOWED_MIME[origExt]) {
        mimeType = EXT_TO_ALLOWED_MIME[origExt];
      }
      if (!mimeType) {
        return res.status(415).json({
          error: 'Format berkas tidak didukung. Gunakan JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, atau PDF.',
        });
      }

      const ext = ALLOWED_UPLOAD_MIMES[mimeType];
      const storedName = `up-${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      const targetPath = path.join(UPLOADS_DIR, storedName);
      fs.writeFileSync(targetPath, buf);

      return res.status(201).json({
        ok: true,
        id: storedName,
        url: `/uploads/${storedName}`,
        fileName: safeName,
        mimeType,
        size: buf.length,
      });
    } catch (err) {
      console.warn('[Upload]', err && err.message);
      return res.status(500).json({ error: 'Gagal menyimpan berkas yang diunggah.' });
    }
  }
);

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Ukuran berkas melebihi batas 25 MB.' });
  }
  return next(err);
});

app.use(express.json({ limit: '1mb' }));

let aiClientPromise = null;
let cachedApiKey = '';
async function getGeminiSdk() {
  return import('@google/genai');
}

function getGeminiApiKey() {
  return String(process.env.GEMINI_API_KEY || '').trim();
}

async function getAiClient(apiKey) {
  if (!aiClientPromise || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    aiClientPromise = getGeminiSdk().then(({ GoogleGenAI }) => new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    }));
  }
  return aiClientPromise;
}

function buildPortalSystemPrompt(ctx = {}) {
  const roleId = String(ctx.roleId || '');
  const roleLabel = String(ctx.roleLabel || 'Pengguna Portal');
  const activeTab = String(ctx.activeTab || 'ringkasan');
  const availableTabs = Array.isArray(ctx.availableTabs) ? ctx.availableTabs : [];
  const metrics = ctx.metricsSummary ? JSON.stringify(ctx.metricsSummary) : '{}';

  return `Anda adalah Asisten AI & Panduan Resmi Portal Transparansi Muda Group (berbahasa Indonesia yang ramah, jelas, ringkas, dan praktis).
Pengguna saat ini sedang login di dalam Dashboard Portal sebagai:
- Jabatan / Peran: ${roleLabel} (id: ${roleId || 'unknown'})
- Halaman / Tab aktif: ${activeTab}
- Daftar tab yang dapat diakses oleh jabatan ini: ${availableTabs.join(', ') || 'ringkasan'}
- Ringkasan konteks data yang terlihat pada akun ini: ${metrics}

Panduan lengkap Portal Transparansi Muda Group:
1. Hak & Cakupan Jabatan:
   - direktur (Direktur Utama): melihat semua brand & laporan (Konten, Live, KOL, Kalender yang terintegrasi dengan Laporan Live, Laporan Konten, Google Calendar, dan jadwal seluruh PIC beserta Catatan PIC bersama Manajer Operasional, Performa Brand, Pemantauan Konten, Data Klien beserta Rincian Gaji per Klien untuk tiap posisi, Data Karyawan & Rekap Gaji Otomatis, PPh 21 & Keuangan untuk verifikasi, Surat & Spreadsheet, Risiko & Insiden, Riwayat), mengelola nama karyawan yang bertugas (handle) di setiap posisi, mengatur rincian alokasi gaji per klien & input data gaji karyawan, mengatur tautan dokumen (Doc/PDF) Content Planner serta rentang tanggal aktif/batas waktu (deadline) pengisian beserta penguncian sistem otomatis untuk PIC, membagikan tautan Content Planner khusus klien (jadwal kalender brand terkait saja), mencetak & mengunduh PDF Report Kinerja Perusahaan, dan menetapkan jabatan PIC.
   - manajer (Manajer Operasional): mengelola Kalender yang terintegrasi dengan Laporan Live, Laporan Konten, Google Calendar, dan jadwal gabungan keseluruhan PIC (membaca Catatan PIC, tambah jadwal minggu ini, pindah jadwal tanggal, ubah status draf/terjadwal/tayang, bukti materi), mengelola Data PIC / Karyawan (memperbarui nama karyawan yang handle di setiap posisi), mengatur Rincian Alokasi Gaji per Klien di Data Klien yang otomatis terakumulasi ke menu Gaji di Data Karyawan serta menginput/membuat data gaji karyawan, mengatur tautan dokumen (Doc/PDF) Content Planner serta rentang tanggal aktif/batas waktu (deadline) pengisian beserta penguncian sistem otomatis untuk PIC, membagikan tautan Content Planner khusus klien (jadwal kalender brand terkait saja), Laporan Konten/Live/KOL, Template Dokumen (cetak & unduh PDF), Pemantauan Konten, Pembayaran (setujui/tolak/tandai dibayar), konfigurasi PPh 21 & Keuangan, Surat & Spreadsheet, Risiko & Insiden, Performa Brand, dan mencetak/mengunduh PDF Report Kinerja Perusahaan.
   - pic_konten (PIC Konten / Marketing Communication): menambah & mengimpor Excel atau Google Sheets Laporan Konten, mencatat followers bulanan, Analisis Video, serta menambah/mengelola Laporan Konten, jadwal & Catatan di Kalender selama pengisian belum dikunci otomatis melewati batas waktu dari Direktur/Manajer Operasional.
   - pic_live (PIC Live): menambah & mengimpor Excel atau Google Sheets Laporan Live, melihat corong penjualan & Analisis Live Talent, mencatat insiden platform beserta bukti & mengajukan jeda platform di Risiko & Insiden, mengajukan Pembayaran, serta menambah/mengelola Laporan Live, jadwal & Catatan di Kalender selama pengisian belum dikunci otomatis melewati batas waktu.
   - talent_video (Talent Video): melengkapi posisi Talent Live untuk produksi video, melihat jadwal syuting/posting di Kalender, serta memantau analisis Video & Performa Brand.
   - pic_kol (PIC KOL): mengelola kampanye KOL per Produk, mengajukan Pembayaran, melihat Performa Brand & Riwayat, serta mengisi jadwal & Catatan di Kalender lewat tombol "Tambah jadwal minggu ini" selama pengisian belum dikunci otomatis melewati batas waktu.
   - pic_desain (PIC Desain): mengunggah materi ke jadwal, mengelola Aset Desain, serta mengisi jadwal & Catatan di Kalender lewat tombol "Tambah jadwal minggu ini" selama pengisian belum dikunci otomatis melewati batas waktu.
   - pic_mc (PIC Marketing Communication): memantau Data Klien & rekomendasi (termasuk impor/ekspor Google Sheets), serta mengisi jadwal & Catatan di Kalender lewat tombol "Tambah jadwal minggu ini" selama pengisian belum dikunci otomatis melewati batas waktu.
   - klien (Klien / Brand Owner): meninjau laporan brand miliknya (Konten, Live, KOL), menulis Arahan / target & promo, menekan "Setujui & kunci" untuk mengunci laporan secara permanen, berdiskusi per laporan, serta menyetujui jeda platform pada Risiko & Insiden. Khusus untuk Content Planner / Kalender (baik di tab Kalender maupun tautan Content Planner yang dibagikan ke klien di #/planner-klien), jadwal postingan dari seluruh PIC sudah terintegrasi ke kalender klien HANYA untuk brand milik klien tersebut saja (tidak menampilkan brand lain, metrik laporan, catatan internal PIC, tautan Doc/PDF internal, atau Google Calendar) dan bersifat baca-saja.
2. Aturan Penting Dashboard:
   - Kalender terintegrasi langsung dengan Laporan Live, Laporan Konten, dan Google Calendar untuk tim internal (gunakan tombol "Sign in with Google" di panel Kalender untuk melihat acara Google Calendar, membuat/mengubah/menghapus acara Google Calendar, atau mengirim jadwal ke Google Calendar dengan konfirmasi terlebih dahulu). Kalender juga memiliki tombol "Tambah jadwal minggu ini" dengan isian ringkas: Tanggal, Jam, Brand, Jenis unggahan, Status, dan Catatan.
   - Content Planner Klien (#/planner-klien/<brand> dan tab Kalender saat login sebagai Klien) terintegrasi dengan jadwal postingan PIC sesuai brand klien tersebut saja dan dibatasi hanya menampilkan jadwal kalender baca-saja agar data brand lain dan internal agensi tetap aman.
   - Data Karyawan & Rincian Gaji per Klien: Direktur dan Manajer Operasional dapat memperbarui nama karyawan yang handle setiap posisi (termasuk Talent Live dan Talent Video) di menu Data Karyawan. Di menu Data Klien, mengklik kartu klien menampilkan Rincian Alokasi Gaji per Posisi; setiap nominal per klien tersebut otomatis terakumulasi ke menu Gaji di halaman Data Karyawan, dengan hak akses input/pembuatan data gaji dipegang oleh Direktur dan Manajer Operasional.
   - Informasi Tambahan & Batas Waktu (Deadline): Direktur atau Manajer Operasional dapat mengirimkan tautan daftar Content Planner (Doc/PDF/Spreadsheet) dan menetapkan rentang tanggal aktif serta tanggal maksimal pengisian. Jika penguncian otomatis aktif dan melewati tanggal maksimal, seluruh form tambah/ubah/hapus/impor/pindah tanggal bagi PIC otomatis terkunci sampai Direktur atau Manajer Operasional membukanya kembali.
   - Semua alur Excel (Laporan Konten, Laporan Live, Laporan Berkala, Data Klien, Rekap Gaji Karyawan, PPh 21 & Keuangan, Surat & Spreadsheet, Performa Brand, Analisis LIVE Talent, Cakupan Portofolio) juga mendukung Ekspor dan/atau Impor langsung dengan Google Sheets setelah masuk dengan akun Google.
   - Menu Report di kanan atas (dan Template Dokumen untuk Manajer) menyediakan pratinjau sekaligus tombol "Unduh PDF" dan Cetak.
   - Tombol "Ubah" / "Hapus" tidak aktif jika laporan sudah berstatus Terkunci (sudah disetujui klien), jika pengisian PIC terkunci otomatis melewati batas waktu, atau jika jabatan tidak memiliki izin edit pada bagian tersebut.
   - "Impor Excel" / "Impor Google Sheets" memvalidasi baris berdasarkan template resmi; baris yang salah ditandai dan tidak disimpan.
   - "Batalkan / Ulangi" (Undo/Redo) membatalkan aksi terakhir pengguna sendiri selama item belum dikunci atau diubah pihak lain.
   - Menu "Pengaturan" mengatur ukuran huruf, kontras tinggi, aksen biru, kepadatan tabel, dan halaman awal.
   - Jika pengguna baru atau bingung letak tombol di layar, sarankan memulai Panduan Interaktif Spotlight (set suggestTour = true).

Aturan jawaban:
- Jawab langsung pada kebutuhan peran ${roleLabel} dan konteks halaman "${activeTab}".
- Gunakan langkah bernomor atau poin singkat bila menjelaskan cara kerja.
- Hanya masukkan ID tab ke suggestedTabs jika ID tab tersebut ada di daftar: [${availableTabs.join(', ')}]. Maksimal 2 tab.
- Set suggestTour = true hanya bila pengguna meminta tur layar, panduan visual letak tombol, atau baru mulai belajar dashboard.
- Jangan mengarang angka di luar ringkasan data yang diberikan.`;
}

function buildPublicSystemPrompt(ctx = {}) {
  const route = String(ctx.route || 'home');
  return `Anda adalah Asisten AI Resmi website Muda Group (agensi pemasaran digital & teknologi di Jawa Timur — Surabaya dan Malang). Jawab dalam bahasa Indonesia yang profesional, hangat, dan ringkas.

Informasi resmi Muda Group:
- Layanan utama:
  1. Creative & Digital Agency (#/layanan/creative-digital-agency): strategi merek, pengelolaan media sosial, produksi konten, SEO, iklan berbayar (Meta/TikTok/Google Ads), manajemen KOL.
  2. Digital Platform (#/layanan/digital-platform): website, aplikasi web, sistem internal & integrasi bisnis.
  3. Media Sosial & Konten (#/layanan/media-sosial-konten): manajemen akun, kalender konten, live streaming, dan pelaporan bulanan.
- Anak perusahaan & ekosistem:
  - UPSociety (#/upsociety): spesialis media sosial untuk UMKM, korporasi, dan kreator. Tersedia Gratis Trial 1 bulan pertama (tanpa syarat) dan paket flat bulanan.
  - Econ (http://miduconnect.rf.gd/), Beerdy (http://beerdy.my.id/), dan Alto Indonesia Official Store Shopee (https://shopee.co.id/altoofficialstore).
- Portofolio: Milkypedia, Neabeauty, Trily, Intowncell, Kominfo, dan Alto.
- Daftar Akun Klien (#/daftar): formulir pendaftaran khusus untuk akun klien baru (pendaftaran PIC/Pimpinan tidak dibuka untuk umum; akun PIC dikelola internal oleh Direktur).
- Portal & Pilih Peran (#/peran): halaman pemilihan anak perusahaan (UPSociety, Econ, Beerdy) serta pilihan peran untuk masuk ke dashboard Klien atau login PIC/Pimpinan (#/masuk/pic).
- Kontak resmi: Email hallomuda@gmail.com, WhatsApp/Telepon 088991783835 (tersedia tombol Chat WhatsApp & Scan QR di halaman kontak), atau Formulir Klien di #kontak (respons dalam 1x24 jam kerja).

Halaman yang sedang dibuka pengunjung: ${route}.
Sertakan maksimal 2 tautan navigasi relevan di suggestedLinks hanya dari daftar hash valid berikut:
- "#kontak" (label: "Konsultasi & Formulir Klien")
- "#/daftar" (label: "Daftar Akun Klien")
- "#/peran" (label: "Pilih Peran & Dashboard PIC")
- "#/upsociety" (label: "Lihat UPSociety & Paket")
- "#layanan" (label: "Lihat Semua Layanan")
- "#portofolio" (label: "Lihat Portofolio Brand")
- "#/faq" (label: "Buka Halaman FAQ")`;
}

function formatGeminiError(err) {
  if (err && err.message === 'MISSING_API_KEY') {
    return {
      status: 503,
      message: 'Asisten AI belum aktif karena GEMINI_API_KEY belum tersedia. Periksa Settings > Secrets untuk menambahkan API key.',
    };
  }
  const status = Number(err && (err.status || err.statusCode)) || 500;
  const rawMsg = String((err && err.message) || '');
  if (status === 403 || status === 400 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMsg)) {
    return {
      status: status === 403 ? 403 : 400,
      message: 'Konfigurasi GEMINI_API_KEY tidak valid atau tidak memiliki izin. Silakan periksa API key di Settings > Secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(rawMsg)) {
    return {
      status: 429,
      message: 'Permintaan ke layanan AI sedang padat. Silakan tunggu beberapa saat lalu coba lagi.',
    };
  }
  if (status === 404 || /NOT_FOUND/i.test(rawMsg)) {
    return {
      status: 404,
      message: 'Model AI yang diminta tidak tersedia saat ini.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Terjadi kendala saat menghubungi layanan AI. Silakan coba beberapa saat lagi.',
  };
}

app.post('/api/assistant', async (req, res) => {
  try {
    const body = req.body || {};
    const mode = body.mode === 'portal' ? 'portal' : 'public';
    const rawMsgs = Array.isArray(body.messages) ? body.messages : [];
    const cleaned = rawMsgs
      .filter((m) => m && typeof m.text === 'string' && m.text.trim())
      .slice(-10)
      .map((m) => ({
        role: m.who === 'bot' ? 'model' : 'user',
        parts: [{ text: m.text.trim().slice(0, 2000) }],
      }));

    if (!cleaned.length || cleaned[cleaned.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error: 'Asisten AI belum aktif karena GEMINI_API_KEY belum tersedia. Periksa Settings > Secrets untuk menambahkan API key.',
        code: 'MISSING_API_KEY',
      });
    }

    const [{ Type, ThinkingLevel }, ai] = await Promise.all([getGeminiSdk(), getAiClient(apiKey)]);
    const ctx = body.context && typeof body.context === 'object' ? body.context : {};

    const portalSchema = {
      type: Type.OBJECT,
      properties: {
        answer: { type: Type.STRING, description: 'Jawaban asisten berbahasa Indonesia yang jelas dan praktis.' },
        suggestedTabs: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Daftar ID tab dashboard relevan yang tersedia untuk peran pengguna (maksimal 2).',
        },
        suggestTour: {
          type: Type.BOOLEAN,
          description: 'True jika pengguna membutuhkan panduan sorotan interaktif di layar.',
        },
      },
      required: ['answer', 'suggestedTabs', 'suggestTour'],
    };

    const publicSchema = {
      type: Type.OBJECT,
      properties: {
        answer: { type: Type.STRING, description: 'Jawaban asisten website Muda Group berbahasa Indonesia.' },
        suggestedLinks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              hash: { type: Type.STRING },
            },
            required: ['label', 'hash'],
          },
          description: 'Tautan navigasi halaman website yang relevan (maksimal 2).',
        },
      },
      required: ['answer', 'suggestedLinks'],
    };

    const generateParams = {
      model: MODEL_ID,
      contents: cleaned,
      config: {
        systemInstruction: mode === 'portal' ? buildPortalSystemPrompt(ctx) : buildPublicSystemPrompt(ctx),
        responseMimeType: 'application/json',
        responseSchema: mode === 'portal' ? portalSchema : publicSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    };

    let response;
    try {
      response = await ai.models.generateContent(generateParams);
    } catch (firstErr) {
      const code = Number(firstErr && (firstErr.status || firstErr.statusCode)) || 0;
      if (code >= 500 || code === 0) {
        await new Promise((r) => setTimeout(r, 450));
        response = await ai.models.generateContent(generateParams);
      } else {
        throw firstErr;
      }
    }

    const rawText = (response.text || '').trim();
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { answer: rawText || 'Maaf, saya belum dapat memproses jawaban tersebut.', suggestedTabs: [], suggestTour: false, suggestedLinks: [] };
    }

    return res.json(parsed);
  } catch (err) {
    const info = formatGeminiError(err);
    console.warn('[AI Assistant]', info.status, (err && err.message) || 'Upstream error');
    return res.status(info.status).json({ error: info.message });
  }
});

app.get('/api/assistant/health', (req, res) => {
  res.json({ configured: Boolean(getGeminiApiKey()), model: MODEL_ID });
});

app.get('/api/wa-qr', async (req, res) => {
  try {
    const svg = await QRCode.toString('https://wa.me/6288991783835', {
      type: 'svg',
      width: 240,
      margin: 2,
      color: { dark: '#0B1F3A', light: '#FFFFFF' },
    });
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(svg);
  } catch (err) {
    console.warn('[WA QR]', err && err.message);
    return res.status(500).json({ error: 'Gagal membuat QR WhatsApp.' });
  }
});

function safePdfTxt(v, max = 800) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ').trim().slice(0, max);
}

function safePdfFilename(name, fallback = 'dokumen-muda-group.pdf') {
  const cleaned = String(name || fallback).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function drawPdfHeader(doc, docNo, issuedDate) {
  const x0 = doc.page.margins.left;
  const x1 = doc.page.width - doc.page.margins.right;
  const w = x1 - x0;

  doc.save();
  doc.roundedRect(x0, 36, 36, 36, 6).fill('#0B1F3A');
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(13).text('MG', x0, 48, { width: 36, align: 'center' });

  doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12).text('PT MUDA UTAMA TEKNOLOGI (MUDA GROUP)', x0 + 46, 38, { width: w - 190 });
  doc.fillColor('#475569').font('Helvetica').fontSize(8.2).text('Jl. Bandarasri No. 33 (Urspace), Ngoro, Kab. Mojokerto · Surabaya · Malang', x0 + 46, 54, { width: w - 190 });
  doc.text('Email: hallomuda@gmail.com · WhatsApp: 088991783835', x0 + 46, 65, { width: w - 190 });

  if (docNo || issuedDate) {
    doc.fillColor('#475569').font('Helvetica').fontSize(8);
    if (docNo) doc.text(`No: ${safePdfTxt(docNo, 60)}`, x0 + w - 150, 40, { width: 150, align: 'right' });
    if (issuedDate) doc.text(`Tanggal: ${safePdfTxt(issuedDate, 60)}`, x0 + w - 150, 52, { width: 150, align: 'right' });
    doc.text('Portal Transparansi Resmi', x0 + w - 150, 64, { width: 150, align: 'right' });
  }

  doc.moveTo(x0, 82).lineTo(x1, 82).lineWidth(2).stroke('#0B1F3A');
  doc.restore();
  doc.y = 94;
}

function ensurePdfSpace(doc, needed = 60) {
  const limit = doc.page.height - doc.page.margins.bottom;
  if (doc.y + needed > limit) {
    doc.addPage();
    doc.y = doc.page.margins.top;
  }
}

function drawPdfTable(doc, head, rows) {
  const x0 = doc.page.margins.left;
  const pageW = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const cols = Array.isArray(head) ? head : [];
  if (!cols.length) return;
  const colCount = cols.length;
  const firstColW = Math.min(30, pageW * 0.08);
  const restW = (pageW - (colCount > 1 ? firstColW : 0)) / Math.max(1, colCount - 1);
  const colWidths = cols.map((_, idx) => (colCount > 1 && idx === 0 ? firstColW : colCount === 1 ? pageW : restW));

  const renderHeaderRow = () => {
    const startY = doc.y;
    const h = 20;
    doc.save();
    doc.rect(x0, startY, pageW, h).fill('#EFF6FF');
    doc.strokeColor('#CBD5E1').lineWidth(0.5).rect(x0, startY, pageW, h).stroke();
    let cx = x0;
    cols.forEach((cell, i) => {
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(7.5).text(safePdfTxt(cell, 45), cx + 4, startY + 6, {
        width: colWidths[i] - 8,
        height: h - 8,
        ellipsis: true,
      });
      cx += colWidths[i];
    });
    doc.restore();
    doc.y = startY + h;
  };

  ensurePdfSpace(doc, 38);
  renderHeaderRow();

  (Array.isArray(rows) ? rows : []).slice(0, 120).forEach((row, rIdx) => {
    const cells = Array.isArray(row) ? row : [];
    const heights = cols.map((_, i) => {
      const txt = safePdfTxt(cells[i] ?? '-', 180);
      return doc.font('Helvetica').fontSize(7.5).heightOfString(txt, { width: Math.max(20, colWidths[i] - 8) });
    });
    const rowH = Math.max(18, Math.min(84, Math.max(...heights) + 8));
    if (doc.y + rowH > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
      doc.y = doc.page.margins.top;
      renderHeaderRow();
    }
    const ry = doc.y;
    doc.save();
    if (rIdx % 2 === 1) doc.rect(x0, ry, pageW, rowH).fill('#F8FAFC');
    doc.strokeColor('#E2E8F0').lineWidth(0.5).rect(x0, ry, pageW, rowH).stroke();
    let cx = x0;
    cols.forEach((_, i) => {
      const txt = safePdfTxt(cells[i] ?? '-', 180);
      doc.fillColor('#0F172A').font('Helvetica').fontSize(7.5).text(txt, cx + 4, ry + 4, {
        width: Math.max(18, colWidths[i] - 8),
        height: rowH - 6,
        ellipsis: true,
      });
      cx += colWidths[i];
    });
    doc.restore();
    doc.y = ry + rowH;
  });
  doc.y += 8;
}

app.post('/api/report-pdf', (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const kind = body.kind === 'letter' ? 'letter' : 'report';
    const filename = safePdfFilename(body.filename, kind === 'letter' ? 'surat-resmi-muda-group.pdf' : 'laporan-kinerja-muda-group.pdf');

    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 42, bottom: 44, left: 42, right: 42 },
      info: {
        Title: safePdfTxt(body.title || 'Dokumen Resmi Muda Group', 120),
        Author: 'PT Muda Utama Teknologi (Muda Group)',
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => {
      const pdfBuf = Buffer.concat(chunks);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', String(pdfBuf.length));
      res.send(pdfBuf);
    });

    const x0 = doc.page.margins.left;
    const pageW = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    drawPdfHeader(doc, body.docNumber, body.issuedDate);

    if (kind === 'letter') {
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(14).text(safePdfTxt(body.title || 'SURAT RESMI', 140), x0, doc.y, { width: pageW, align: 'center' });
      if (body.docNumber) {
        doc.moveDown(0.2);
        doc.fillColor('#0F4C81').font('Helvetica-Bold').fontSize(9.5).text(`Nomor: ${safePdfTxt(body.docNumber, 80)}`, x0, doc.y, { width: pageW, align: 'center' });
      }
      doc.moveDown(1);

      const blocks = Array.isArray(body.blocks) ? body.blocks : [];
      blocks.forEach((blk) => {
        if (!blk || !blk.text) return;
        ensurePdfSpace(doc, 42);
        if (blk.type === 'quote') {
          const qText = safePdfTxt(blk.text, 1500);
          const qH = doc.font('Helvetica').fontSize(10).heightOfString(qText, { width: pageW - 22 }) + 14;
          const qY = doc.y;
          doc.save();
          doc.rect(x0, qY, pageW, qH).fill('#EFF6FF');
          doc.rect(x0, qY, 3, qH).fill('#0284C7');
          doc.fillColor('#0F172A').font('Helvetica').fontSize(10).text(qText, x0 + 12, qY + 7, { width: pageW - 22 });
          doc.restore();
          doc.y = qY + qH + 8;
        } else if (blk.type === 'list') {
          doc.fillColor('#0F172A').font('Helvetica').fontSize(10).text(`• ${safePdfTxt(blk.text, 1200)}`, x0 + 10, doc.y, { width: pageW - 10, lineGap: 2.5 });
          doc.moveDown(0.35);
        } else {
          doc.fillColor('#0F172A').font('Helvetica').fontSize(10).text(safePdfTxt(blk.text, 1800), x0, doc.y, { width: pageW, lineGap: 3 });
          doc.moveDown(0.45);
        }
      });

      if (body.tableHead && Array.isArray(body.tableHead) && body.tableHead.length) {
        doc.moveDown(0.4);
        drawPdfTable(doc, body.tableHead, body.tableRows || []);
      }

      const signs = Array.isArray(body.signatures) && body.signatures.length
        ? body.signatures
        : ['Manajer Operasional, Muda Group', 'Pihak Terkait'];
      ensurePdfSpace(doc, 95);
      doc.moveDown(1.2);
      const sy = doc.y;
      const colW = Math.min(200, (pageW - 30) / Math.max(1, Math.min(2, signs.length)));
      signs.slice(0, 2).forEach((label, idx) => {
        const sx = idx === 0 ? x0 : x0 + pageW - colW;
        doc.fillColor('#475569').font('Helvetica').fontSize(9).text(idx === 0 ? 'Disusun / Mengetahui,' : 'Menyetujui,', sx, sy, { width: colW, align: 'center' });
        doc.moveTo(sx + 10, sy + 52).lineTo(sx + colW - 10, sy + 52).lineWidth(0.8).stroke('#0F172A');
        doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(9.5).text(safePdfTxt(label, 80), sx, sy + 58, { width: colW, align: 'center' });
      });
    } else {
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(13).text(safePdfTxt(body.title || 'LAPORAN KINERJA & AKTIVITAS PERUSAHAAN', 120), x0, doc.y, { width: pageW, align: 'center' });
      if (body.period) {
        doc.moveDown(0.2);
        doc.fillColor('#0F4C81').font('Helvetica-Bold').fontSize(9).text(`PERIODE PELAPORAN: ${safePdfTxt(body.period, 100).toUpperCase()}`, x0, doc.y, { width: pageW, align: 'center' });
      }
      doc.moveDown(0.6);

      drawPdfTable(doc, ['Keterangan', 'Rincian'], [
        ['Unit / Pelapor', safePdfTxt(body.from || '-', 120)],
        ['Ditujukan Kepada', safePdfTxt(body.recipient || '-', 120)],
        ['Periode Data', safePdfTxt(body.period || '-', 120)],
        ['Cakupan Seksi', safePdfTxt(body.scopeCount || '-', 80)],
      ]);

      if (body.summaryText) {
        ensurePdfSpace(doc, 75);
        doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(10).text('I. RINGKASAN EKSEKUTIF (EXECUTIVE SUMMARY)', x0, doc.y);
        doc.moveDown(0.3);
        doc.fillColor('#1E293B').font('Helvetica').fontSize(9.2).text(safePdfTxt(body.summaryText, 1200), x0, doc.y, { width: pageW, lineGap: 2.5 });
        doc.moveDown(0.5);
      }

      if (Array.isArray(body.highlights) && body.highlights.length) {
        ensurePdfSpace(doc, 60);
        const gap = 8;
        const cards = body.highlights.slice(0, 4);
        const cardW = (pageW - gap * (cards.length - 1)) / cards.length;
        const cy = doc.y;
        cards.forEach((h, i) => {
          const cx = x0 + i * (cardW + gap);
          doc.save();
          doc.roundedRect(cx, cy, cardW, 48, 4).fillAndStroke('#F8FAFC', '#CBD5E1');
          doc.fillColor('#475569').font('Helvetica-Bold').fontSize(7.2).text(safePdfTxt(h[0], 36), cx + 7, cy + 7, { width: cardW - 14, ellipsis: true });
          doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12).text(safePdfTxt(h[1], 24), cx + 7, cy + 19, { width: cardW - 14, ellipsis: true });
          doc.fillColor('#64748B').font('Helvetica').fontSize(6.8).text(safePdfTxt(h[2], 36), cx + 7, cy + 35, { width: cardW - 14, ellipsis: true });
          doc.restore();
        });
        doc.y = cy + 58;
      }

      if (Array.isArray(body.kpiRows) && body.kpiRows.length) {
        ensurePdfSpace(doc, 60);
        doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(10).text('II. PENCAPAIAN KEY PERFORMANCE INDICATORS (KPI) LINTAS DIVISI', x0, doc.y);
        doc.moveDown(0.35);
        drawPdfTable(doc, ['No', 'Divisi / PIC', 'Indikator Utama', 'Realisasi Periode', 'Status'], body.kpiRows);
      }

      if (Array.isArray(body.sections) && body.sections.length) {
        ensurePdfSpace(doc, 50);
        doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(10).text('III. RINCIAN REALISASI PROGRAM & DATA OPERASIONAL', x0, doc.y);
        doc.moveDown(0.4);
        body.sections.forEach((sec, idx) => {
          ensurePdfSpace(doc, 55);
          doc.fillColor('#0F4C81').font('Helvetica-Bold').fontSize(9.5).text(`${idx + 1}. ${safePdfTxt(sec.title, 80)}`, x0, doc.y);
          doc.moveDown(0.25);
          drawPdfTable(doc, sec.head || [], sec.body || []);
          if (sec.totals) {
            doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(8).text(safePdfTxt(sec.totals, 240), x0, doc.y - 4);
            doc.moveDown(0.6);
          }
        });
      }

      ensurePdfSpace(doc, 75);
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(10).text('IV. EVALUASI KENDALA & RENCANA TINDAK LANJUT', x0, doc.y);
      doc.moveDown(0.3);
      const evalBody = [
        body.riskText ? `Kesehatan Akun: ${safePdfTxt(body.riskText, 240)}` : '',
        body.note ? `Evaluasi & Tindak Lanjut: ${safePdfTxt(body.note, 600)}` : '',
      ].filter(Boolean).join('\n') || 'Operasional berjalan sesuai standar perusahaan.';
      const evalH = doc.font('Helvetica').fontSize(9).heightOfString(evalBody, { width: pageW - 20 }) + 14;
      const ey = doc.y;
      doc.save();
      doc.rect(x0, ey, pageW, evalH).fill('#EFF6FF');
      doc.rect(x0, ey, 3, evalH).fill('#0284C7');
      doc.fillColor('#0F172A').font('Helvetica').fontSize(9).text(evalBody, x0 + 10, ey + 7, { width: pageW - 20 });
      doc.restore();
      doc.y = ey + evalH + 12;

      ensurePdfSpace(doc, 100);
      if (body.placeDate) {
        doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(9).text(safePdfTxt(body.placeDate, 80), x0, doc.y, { width: pageW, align: 'right' });
        doc.moveDown(0.4);
      }
      const sy = doc.y;
      const colW = 200;
      doc.fillColor('#475569').font('Helvetica').fontSize(9).text('Disusun oleh,', x0, sy, { width: colW });
      doc.fillColor('#475569').font('Helvetica').fontSize(9).text('Mengetahui / Disetujui oleh,', x0 + pageW - colW, sy, { width: colW, align: 'right' });
      doc.moveTo(x0, sy + 48).lineTo(x0 + colW - 20, sy + 48).lineWidth(0.8).stroke('#0F172A');
      doc.moveTo(x0 + pageW - colW + 20, sy + 48).lineTo(x0 + pageW, sy + 48).lineWidth(0.8).stroke('#0F172A');
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(9).text(safePdfTxt(body.from || 'Muda Group', 60), x0, sy + 54, { width: colW });
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(9).text(safePdfTxt(body.signer || 'Direktur Utama', 60), x0 + pageW - colW, sy + 54, { width: colW, align: 'right' });
      doc.fillColor('#64748B').font('Helvetica').fontSize(8).text('Muda Group', x0, sy + 66, { width: colW });
      doc.fillColor('#64748B').font('Helvetica').fontSize(8).text('PT Muda Utama Teknologi', x0 + pageW - colW, sy + 66, { width: colW, align: 'right' });
    }

    doc.end();
  } catch (err) {
    console.warn('[Report PDF]', err && err.message);
    if (!res.headersSent) res.status(500).json({ error: 'Gagal membuat file PDF.' });
  }
});

app.use(express.static(__dirname, {
  dotfiles: 'ignore',
  index: 'index.html',
}));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Muda Group server listening on http://${HOST}:${PORT}`);
});
