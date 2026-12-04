const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MODEL_ID = 'gemini-4-hydrogen';

app.use(express.json({ limit: '1mb' }));

let aiClientPromise = null;
async function getGeminiSdk() {
  return import('@google/genai');
}

async function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('MISSING_API_KEY');
    err.statusCode = 503;
    throw err;
  }
  if (!aiClientPromise) {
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
   - direktur (Direktur Utama): melihat semua brand & laporan (Konten, Live, KOL, Performa Brand, Pemantauan Konten, Data Klien, PPh 21 & Keuangan untuk verifikasi, Surat & Excel, Risiko & Insiden, Riwayat), mencetak invoice, dan menetapkan jabatan PIC.
   - manajer (Manajer Operasional): mengelola Kalender Posting (pindah jadwal tanggal, ubah status draf/terjadwal/tayang, bukti materi), Laporan Konten/Live/KOL, Template Dokumen, Pemantauan Konten, Data Klien, Pembayaran (setujui/tolak/tandai dibayar), konfigurasi PPh 21 & Keuangan, Surat & Excel, Risiko & Insiden, Performa Brand, dan Cetak Invoice.
   - pic_konten (PIC Konten / Marketing Communication): menambah & mengimpor Excel Laporan Konten (Video, Foto/Feed Instagram, Story), mencatat followers bulanan, Analisis Video, Pemantauan Konten, Data Klien, mengajukan Pembayaran, melihat Performa Brand & Riwayat.
   - pic_live (PIC Live): menambah & mengimpor Excel Laporan Live, melihat corong penjualan & Analisis Live Talent, mencatat insiden platform beserta bukti & mengajukan jeda platform di Risiko & Insiden, mengajukan Pembayaran, Performa Brand, Riwayat.
   - pic_kol (PIC KOL): mengelola kampanye KOL per Produk (reach, klik tautan, skor awareness 1-10, tanda produk prioritas), mengajukan Pembayaran, Performa Brand, Riwayat.
   - pic_desain (PIC Desain): mengunggah & mengelola Aset Desain, melihat Performa Brand & Riwayat (angka laporan diisi PIC terkait).
   - klien (Klien / Brand Owner): meninjau laporan brand miliknya (Konten, Live, KOL), menulis Arahan / target & promo, menekan "Setujui & kunci" untuk mengunci laporan secara permanen, berdiskusi per laporan, serta menyetujui jeda platform pada Risiko & Insiden.
2. Aturan Penting Dashboard:
   - Tombol "Ubah" / "Hapus" tidak aktif jika laporan sudah berstatus Terkunci (sudah disetujui klien) atau jika jabatan tidak memiliki izin edit pada bagian tersebut.
   - "Impor Excel" memvalidasi baris berdasarkan template resmi; baris yang salah ditandai dan tidak disimpan.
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
  - UPSociety (#/upsociety): spesialis media sosial untuk UMKM, korporasi, dan kreator. Tersedia Gratis Trial 1 bulan pertama (tanpa syarat) dan paket flat bulanan mulai Rp1,5 jt (UMKM) hingga Rp6 jt (Enterprise).
  - Econ (http://miduconnect.rf.gd/) dan Beerdy (https://beerdy.my.id/katalog/biz_219dfacd07af).
- Portofolio studi kasus: Milkypedia, Neabeauty, Trily, Intowncell, Kominfo, dan Alto.
- Portal PIC & Klien (#/peran): halaman Pilih Anak Perusahaan -> Pilih Peran (Klien / PIC / Pimpinan) untuk masuk ke Dashboard Transparansi.
- Kontak resmi: Email mudagroup.id@gmail.com, WhatsApp/Telepon 0817-7661-0464, atau Formulir Klien di #kontak (respons dalam 1x24 jam kerja).

Halaman yang sedang dibuka pengunjung: ${route}.
Sertakan maksimal 2 tautan navigasi relevan di suggestedLinks hanya dari daftar hash valid berikut:
- "#kontak" (label: "Konsultasi & Formulir Klien")
- "#/peran" (label: "Masuk Portal PIC / Klien")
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

    const [{ Type, ThinkingLevel }, ai] = await Promise.all([getGeminiSdk(), getAiClient()]);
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
    console.error('[AI Assistant Error]', err);
    const info = formatGeminiError(err);
    return res.status(info.status).json({ error: info.message });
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
