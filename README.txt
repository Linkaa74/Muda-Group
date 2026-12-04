muda group - situs HTML statis (tanpa Node.js / build)

Cara pakai
- Lokal (disarankan): buka terminal di folder ini lalu jalankan  python -m http.server 8000
  kemudian buka http://localhost:8000  (membuka index.html langsung juga bisa, tetapi
  pembacaan PDF paling stabil lewat server lokal).
- Hosting: unggah seluruh isi folder (index.html, css/, js/, images/, templates/) ke hosting.

Struktur
- index.html        kerangka halaman
- css/style.css     CSS hasil kompilasi Tailwind (siap pakai)
- js/data.js        teks, harga, daftar, kontak, URL Google Sheets, akun dummy PIC
- js/ui.js, pages.js, widgets.js, icons.js   tampilan dan interaksi situs
- js/pic.js         PORTAL PIC: skema data, pembaca Excel/PDF, perhitungan peningkatan, tampilan
- js/pic-data.js    PORTAL PIC: lihat & edit data, telusur perhitungan, riwayat perubahan, ekspor Excel
- js/vendor/        pustaka pembaca file (SheetJS (build lengkap, mendukung .xlsx dan .xls) untuk Excel, pdf.js untuk PDF). Dimuat HANYA
                    saat ada file diunggah, jadi tidak membebani halaman biasa.
- templates/        template Excel dan contoh PDF untuk 3 analisis PIC
- images/           semua gambar

Portal PIC / Pimpinan
- Masuk lewat  #/masuk/pic  (atau tab "PIC / Pimpinan" di halaman Masuk / Daftar).
- PIC hanya melihat 3 menu: Cakupan Data Portofolio, Peningkatan Performa Brand, Analisis LIVE Talent.
- Setiap menu punya unggah PDF / Excel; peningkatan dihitung otomatis. Tanpa unggahan, tampil data contoh.
- Peningkatan (%) = (nilai periode terakhir - nilai periode pertama) / nilai periode pertama x 100.
- Format kolom tiap analisis ada di dalam halaman ("Format data yang dibutuhkan") dan di templates/.
- Jabatan PIC ditetapkan di js/data.js (PIC_ASSIGN: username -> id jabatan). Saat ini kosong, sehingga
  belum ada akun PIC yang bisa masuk sampai Direktur menetapkannya. Akun dibuat lewat halaman Daftar.
  Kata sandi disimpan sebagai SHA-256 (tanpa garam) di localStorage browser.
- Data & Transparansi (di bagian bawah tiap menu analisis):
    * Data      : tabel semua baris yang dipakai analisis. "Mode Edit" untuk ubah sel, tambah/hapus baris,
                  urungkan, dan pulihkan ke file sumber. Setiap perubahan langsung menghitung ulang analisis.
    * Perhitungan: angka awal, angka akhir, dan rumus dengan angka sebenarnya; kolom pembanding "data asli"
                  muncul bila data sudah diedit.
    * Riwayat   : catatan tambah-saja (siapa, kapan, nilai sebelum/sesudah). Mengurungkan atau memulihkan
                  tidak menghapus catatan.
    * Unduh Excel: sheet Data (bisa diunggah ulang), Perhitungan, Riwayat, Ringkasan.
  Label "Data diedit" muncul di hasil analisis bila data berbeda dari file sumber.
- PENTING: login ini hanya penyaringan tampilan di browser (data akun & hasil unggahan disimpan
  di localStorage). Untuk data perusahaan yang sungguhan, otentikasi dan penyimpanan harus
  dipindah ke server/back-end.

Mengompilasi ulang CSS (hanya jika menambah class Tailwind baru)
  npm i -D @tailwindcss/cli
  npx tailwindcss -i css/input.css -o css/style.css --minify

Jika ada file tidak terbaca / gagal dibagikan
- Cocokkan isi folder dengan DAFTAR-FILE.txt (nama, ukuran, SHA-256). File yang hilang atau ukurannya
  berbeda berarti proses ekstrak/kirim tidak lengkap: ekstrak ulang zip ke folder baru.
- Gmail dan beberapa aplikasi menolak/ memotong zip yang berisi file .js. Kirim lewat Google Drive,
  WeTransfer, atau unggah ke hosting statis (Netlify Drop, GitHub Pages) lalu bagikan tautannya.
- js/vendor/*.js adalah pustaka pihak ketiga yang di-minify (satu baris sangat panjang, sampai 1 MB). Itu
  normal dan hanya dipakai untuk membaca file Excel/PDF. Jika alat Anda tidak bisa membacanya, itu tidak
  mempengaruhi cara kerja situs; gunakan paket "kode-saja" untuk keperluan review kode.
- Windows: klik kanan zip > Extract All (jangan jalankan dari dalam pratinjau zip). Setelah diekstrak,
  index.html dapat dibuka dengan klik dua kali.

=== VERSI 5 — DASBOARD PIC & KLIEN (PORTAL TRANSPARANSI v2) ===

Yang baru
- Dasbor PIC Agensi  : #/pic      (masuk sebagai PIC / Pimpinan)
- Dasbor Klien       : #/klien    (masuk sebagai Klien / User; setelah daftar/masuk diarahkan otomatis)
- Berkas baru        : js/tp-data.js  (dataset awal PRD + penyimpanan localStorage 'muda_tp_v2')
                       js/tp.js       (seluruh logika & tampilan dasbor)
                       css/portal.css (gaya dasbor, memakai palet & font yang sama dengan situs)
                       images/tp/     (bukti tangkapan layar contoh untuk tiket insiden)
- Analisis Excel/PDF lama tetap tersedia: #/pic/portofolio, #/pic/performa, #/pic/live

Fitur dasbor (digabung dari PRD v1.0 dan prototipe portal)
- Ringkasan hari ini: kartu tugas besar (diskusi belum selesai, laporan menunggu persetujuan, jeda platform, siaran terjadwal)
- Live Stream: grafik tren penonton vs klik produk dengan penanda insiden yang bisa diklik, corong penjualan
  (dengan kalimat sederhana "dari 100 penonton ..."), kartu siaran dengan status berbentuk teks + ikon
- Konten Profil: KPI penayangan, komentar, share, interaksi; rincian per jenis konten
- KOL per Produk: filter produk, perbandingan reach tiap kreator, penanda produk prioritas (klien)
- Risiko & Insiden: status kesehatan akun (Aman/Waspada/Kritis), batas klaim produk dengan persetujuan klien,
  wizard 3 langkah untuk mencatat insiden dan mengajukan jeda platform, persetujuan jeda oleh klien
- Riwayat: log audit tidak bisa dihapus, dapat difilter per pihak
- Diskusi kontekstual per baris data (laci samping), tandai selesai, lampiran gambar
- Setujui & kunci laporan (konfirmasi dulu); item terkunci tidak bisa diubah atau dibatalkan
- Batalkan / Ulangi per peran dan per item; tidak mengubah data milik pihak lain
- Peran PIC bisa "Coba tampilan Klien" untuk menguji alur dua arah

Ramah pengguna lanjut usia
- Tombol besar (minimum 48 px), ukuran tulisan Biasa / Besar (disimpan di browser)
- Setiap istilah punya penjelasan "Apa artinya ini?"
- Status selalu berupa teks dan ikon, tidak hanya warna
- Navigasi tab bisa dengan keyboard (panah kiri/kanan), fokus terlihat jelas
- Grafik punya tabel alternatif untuk pembaca layar
- Mengikuti pengaturan "kurangi gerak" di perangkat

Catatan
- Ini MVP front-end: data disimpan di browser (localStorage) dan tidak tersinkron antar perangkat.
  Untuk data sungguhan, pindahkan penyimpanan dan otentikasi ke server.
- Kolom "Penonton terbanyak" dan "Omzet" dsb. diisi manual oleh PIC; integrasi API platform masuk fase berikutnya (lihat PRD bagian 4.2).

=== VERSI 6 — REVISI EVALUASI ATASAN ===

Alur
- Masuk dari halaman Up Society (tombol "Buka Dashboard PIC") atau langsung #/peran.
- Login belum diaktifkan. Peran dipilih di halaman "Pilih peran" (#/peran):
  Direktur, Manajer Operasional, PIC Konten, PIC Live, PIC Desain, PIC KOL (urut jabatan, tanpa nama), dan Klien (pilih brand).
- Sesi peran disimpan di localStorage ('muda_session'). Tombol "Ganti peran" di dasbor untuk berpindah.

Dasbor
- Ringkasan: KPI konten dan live dipisah. Struktur tim PIC (urutan jabatan) dan unduh laporan berkala.
- Laporan Konten: segmen Video, Foto/Feed Instagram, Story. Metrik Views, Like, Comment, Share, Subscribe (Video), Engagement, dan Followers brand.
- Laporan Live: penonton, klik produk, pesanan, corong, dan daftar siaran. Terpisah dari laporan konten.
- Impor dan ekspor Excel untuk kedua laporan. Template Excel tersedia. Ekspor bisa dibaca ulang oleh impor.
- Laporan berkala: satu file Excel dengan sheet Ringkasan, Laporan Konten, Laporan Live, KOL, dan Followers.
- Filter periode: Keseluruhan, 3 bulan terakhir, 6 bulan terakhir. Filter brand untuk PIC.
- KOL per produk, Cakupan Portofolio (analisis unggahan asli tetap dipertahankan), Risiko & Insiden, Riwayat.
- Kalender Posting (hanya Manajer Operasional): tampilan bulan, seret dan lepas (drag and drop), serta kolom tanggal sebagai alternatif tanpa mouse.

Hak akses (lihat TP_CAPS di js/tp-data.js)
- Manajer Operasional: semua input, risiko, kalender, insiden.
- PIC Konten: laporan konten dan followers. PIC Live: laporan live dan insiden. PIC KOL: KOL.
- PIC Desain dan Direktur: hanya melihat.
- Klien: hanya brand sendiri, menulis target dan arahan, menyetujui dan mengunci laporan.

Dihapus
- Omzet dan GMV dihapus dari dasbor dan dari analisis Performa Brand dan Live Talent.
  Pada Live Talent, GMV diganti Pesanan per sesi.
- Templat Excel performa dan live dan contoh PDF sudah diperbarui tanpa kolom omzet/GMV.
- Akun PIC bernama dihapus dari data.js (PIC_ACCOUNTS sekarang kosong).

Catatan teknis
- Ekspor dan impor memakai js/vendor/xlsx.full.min.js (dimuat saat dibutuhkan).
- Data Juni sampai November 2026 dibuat sebagai contoh dan disimpan di browser. Bukan data nyata.
- Laporan berkala terjadwal otomatis (mis. setiap Senin) membutuhkan backend dan belum termasuk prototipe ini.

=== VERSI 7 — TAMPILAN SIDEBAR & ASISTEN BANTUAN ===

Tampilan dasbor (mengikuti referensi screenshot, warna biru)
- Sidebar gelap dengan menu: Menu utama (Dashboard, Laporan Konten, Laporan Live), Analisis (KOL, Cakupan Portofolio, Kalender Posting), Pengawasan (Risiko & Insiden, Riwayat).
- Tiga kartu statistik biru: Laporan Konten, Laporan Live, dan Menunggu persetujuan. Ketuk kartu untuk membuka halamannya.
- Tabel dengan tombol bertulisan: Lihat (detail saja), Ubah, Hapus, Arahan, Setujui & kunci, Diskusi. Ada pagination di bawah.
- Laporan Konten: segmen Video, Foto/Feed Instagram, Story. Grafik followers dan grafik live disembunyikan di "Lihat grafik" agar layar tidak padat.
- Menu seluler: tombol Menu membuka sidebar.
- Tombol Ukuran tulisan (A / A+) dan Batalkan / Ulangi di kanan atas.

Asisten bantuan (tombol Bantuan di kanan bawah)
- Panduan: alur kerja sesuai jabatan + "Mulai panduan interaktif" yang menyorot tombol satu per satu.
- Arti tombol: penjelasan setiap tombol, hanya yang tersedia untuk jabatan itu.
- Tanya: tanya-jawab sederhana berbasis kata kunci.
- Bagikan: cara membagikan situs (hosting), tombol Salin tautan, Kirim via WhatsApp, dan Salin panduan.

Catatan
- File baru: js/tp-ui.js (tampilan & asisten). Logika data tetap di js/tp.js dan js/tp-data.js.
- Data tetap tersimpan di browser masing-masing. Untuk berbagi data sungguhan dibutuhkan backend.

=== VERSI 8 — KOL RINGKAS & SLIDE ===
- Perbandingan reach kreator: tampil 5 teratas (nama asli + @akun). Tombol "Tampilkan semua" untuk melihat sisanya.
- Rincian kampanye dalam slide: satu kampanye per layar, tombol Sebelumnya/Berikutnya.
- Filter rincian: Status (Terkunci / Proses rekap), Prioritas, dan Kreator. Filter produk ada di atas.
- Data KOL punya field "Nama asli kreator" dan "Akun kreator (@)".

=== VERSI 9 — CETAK INVOICE, ASET DESAIN, VIDEO, TEMPLATE, KALKULATOR ===
- Cetak invoice laporan: tombol "Cetak invoice" di setiap dashboard PIC. Pilihan 1, 3, atau 6 bulan terakhir.
  Direktur juga bisa memilih jabatan (satu PIC atau semua PIC) dan periode "Keseluruhan".
- Aset Desain (PIC Desain): daftar reels, post, story, dan carousel dengan gambar dummy dan ikon views, suka, komentar, bagikan.
- Analisis Video (PIC Konten): daftar video dengan engagement dan catatan analisis dibanding rata-rata.
- Template Dokumen (Manajer Operasional): surat perjanjian kerja sama, izin jeda platform,
  berita acara persetujuan laporan, dan permohonan persetujuan klaim produk. Isi kolom, lalu cetak.
- Kalkulator Analisis (Manajer & Direktur): pola langkah 1-3 dan hasil langsung, terinspirasi dari
  kalkulator HPP. Menghitung harga minimum, laba, CPM, CPC, dan batas diskon aman.
- Gambar dummy memakai placeholder dari picsum.photos. Ganti dengan gambar sungguhan bila diperlukan.
- Catatan: kunci data berubah ke muda_tp_v5. Data demo di browser lama akan dibuat ulang.


=== VERSI 10 — REVISI SEJAK EVALUASI (Muda Center, dasbor ringkas) ===
Header
- Nama di header diganti menjadi "Muda Center". Footer tetap "muda group".

Daftar / Masuk (#/peran)
- Halaman pertama berisi 4 anak perusahaan: Upsociety, Econ, Beerdy, Mipomedia (data di TP_SUBS, js/tp-data.js).
- Hanya Upsociety yang aktif (menuju #/peran/upsociety, daftar peran). Tiga lainnya hanya efek hover.
- Deskripsi tiga anak perusahaan lain dan Econ/Beerdy/Mipomedia adalah contoh singkat: ganti di TP_SUBS.
- Pilihan ukuran tulisan (A / A+) dihapus dari halaman peran.

Dasbor
- Beranda hanya berisi kartu ringkasan. Detail laporan ada di halamannya sendiri (menu kiri).
- Bagian "Struktur tim PIC" dihapus.
- Setiap jabatan punya bagian sendiri: "Fokus saya" (daftar tugas pribadi, disimpan di browser),
  ringkasan khusus jabatan, dan pintasan ke halaman terkait.
- Direktur dan Manajer Operasional melihat ringkasan yang sama. Rincian kampanye KOL tampil sebagai
  3 kartu preview yang bergeser dari kanan ke kiri (panah dan titik bisa diklik).
- Manajer Operasional kini melihat semua data (sesuai peran input di versi 6); hak ubah tetap diatur TP_CAPS.
- Jadwal posting sudah menyatu dengan Kalender Posting.
- Kalkulator Analisis dihapus seluruhnya (menu, panel, dan penanganan input).

Tampilan
- Palet diganti ke indigo, teal, dan ungu dengan kartu transparan (efek kaca). Kartu biru lama dihapus.
- Pemisah antarpesan pada diskusi.
- Halaman Risiko & Insiden dirapikan: status akun, batas klaim, lalu tiket insiden.

PIC KOL
- Daftar semua kreator dalam satu panel yang bisa digulir, bukan dropdown panjang.
- Kolom pencarian kreator/produk menggantikan dropdown kreator.

Ikon
- Ikon yang sebelumnya tidak ada di js/icons.js (Clock, ShieldCheck, Check, Lock, dll.) ditambahkan.

=== VERSI 10.1 — CETAK INVOICE ===
- Cetak invoice kini berupa panel dua kolom: pengaturan di kiri, pratinjau A4 di kanan.
  Pratinjau langsung berubah saat jabatan, periode, bagian, nama penandatangan, atau catatan diubah.
- Pilihan bagian yang dicetak (centang), nama penandatangan, dan catatan opsional.
- Dokumen invoice dirapikan: ringkasan angka per bagian, tabel bergaris tipis, dan blok tanda tangan.
- Cetak memakai tombol browser (Simpan sebagai PDF untuk menyimpan berkas).

=== VERSI 11 — IDENTITAS, KONTAK, LAYANAN (TAHAP 1) ===
Yang berubah
- Nama brand di header, footer, judul halaman, dan dasbor PIC: "Muda Group" (sebelumnya "Muda Center").
- Penulisan "muda group" diseragamkan menjadi "Muda Group" di seluruh teks tampilan.
- Sapaan dasbor PIC: "Hallo" (sebelumnya "Halo").
- Visi di Tentang Kami dan halaman Kontak diambil dari PDF portofolio (konstanta VISI di js/data.js).
  Visi buatan sebelumnya ("Menjadikan setiap brand dikenal...", Misi, Fokus) dihapus karena tidak bersumber.
- Kontak diambil dari PDF portofolio: alamat pusat, dua sub area, satu cabang, telepon 088991783835,
  email hallomuda@gmail.com. Alamat dan kontak placeholder ("Jl. Contoh Raya", +62 838...) dihapus.
- Jam operasional dihapus dari halaman Kontak dan kotak "Tim kami online", karena belum ada sumber resmi.
- "Our Service" kini berupa kartu tanpa foto: Agency, Platform, Event (dari PDF), Beerdy, Distributor
  Alto Indonesia, dan Website & Game Development. Data di js/data.js (homeServices).
- Anak perusahaan: Econ (miduconnect.rf.gd) dan Beerdy (beerdy.my.id) ditautkan. UPSociety tidak lagi ditautkan dari beranda.
- Rating di "Apa Kata Mereka" ditampilkan 4,9 dari 5 (angka dari permintaan; sumber belum dilampirkan).
- Form "Hubungi Kami": pilihan paket UPSociety dan add-on dihapus.

Belum dikerjakan (menunggu aset atau keputusan)
- Ulasan di js/data.js (array reviews) tampaknya contoh, bukan ulasan nyata. Jangan dipublikasikan sebelum diganti.
- Tautan media sosial di footer masih mengarah ke #beranda; belum ada URL resmi.
- Bagian "Meet Our Team" belum diubah: keputusan perlu dikonfirmasi (hapus jabatan dan foto).
- Foto utama beranda, logo baru, logo mitra berwarna asli, dan tema kaca/transparan belum dikerjakan.
- Status Beerdy dan Alto Indonesia sebagai anak perusahaan belum dikonfirmasi; keduanya hanya tampil di layanan.
- Kalimat footer "adidaya dan teknologi jasa" belum jelas maksudnya. Footer memakai kalimat visi sementara.

=== VERSI 12 — AKSES PER PERAN, LOGIN, RBAC ===
Akses dan login
- "Pilih peran" dipindah dari header ke footer (Bantuan > Pilih Peran). Header tidak lagi memuat pilihan peran.
- Halaman #/peran sekarang hanya menunjuk ke halaman masuk. Tidak ada lagi tombol yang membuka dasbor tanpa login.
- Dasbor #/klien dan #/pic menolak akses tanpa sesi. Halaman masuk dan daftar (#/masuk, #/daftar) kini bisa dibuka.
- Klien masuk dengan EMAIL + kata sandi. Kolom "Nama brand" dihapus dari formulir daftar klien.
- PIC masuk dengan USERNAME + kata sandi. Daftar PIC meminta nama, username, dan kata sandi (tanpa email, jabatan, perusahaan).
- Sesi disimpan sebagai JSON di localStorage 'muda_session' dan dipakai bersama oleh header dan dasbor.

Penetapan jabatan dan brand (oleh tim, bukan oleh pengguna)
- PIC: jabatan TIDAK dipilih saat daftar. Tambahkan di js/data.js:  PIC_ASSIGN['username'] = 'pic_konten'
  (id: direktur, manajer, pic_konten, pic_live, pic_desain, pic_kol). Akun tanpa penetapan ditolak saat masuk.
- Klien: brand TIDAK dipilih saat daftar. Tambahkan di js/data.js:  CLIENT_BRANDS['email@klien.com'] = 'Alto'
  Klien tanpa penetapan melihat pesan "Akun belum terhubung ke brand" dan tidak ada data.

Hak akses dan nama
- Label "PIC KOL" diubah menjadi "KOL" (id internal pic_kol tetap, agar data tidak berubah).
- Hak per fitur tetap di TP_CAPS (js/tp-data.js). Klien hanya melihat brand yang ditetapkan untuknya.
- Filter brand kosong tidak lagi jatuh ke "semua brand" (sebelumnya bisa membocorkan data).

Catatan keamanan (penting)
- Ini masih prototipe di browser. Kata sandi di-hash SHA-256 di localStorage, dan penetapan ada di berkas JS.
  Siapa pun yang membuka berkas dapat melihat data dan hash. Untuk data klien yang sungguhan, login,
  penyimpanan, dan pembatasan hak HARUS dipindah ke server (sesi httpOnly, validasi peran di API).
- Peran "PIC Marketing Communication" belum dibuat: hak aksesnya belum ditentukan. Lihat catatan di bawah.

Belum dikerjakan / perlu keputusan
- PIC Marketing Communication: perlu daftar hak (lihat, ubah, unggah, setujui, unduh, ekspor).
- "PIC Konten Kreator" disamakan dengan "PIC Konten" yang sudah ada. Konfirmasi bila berbeda.
- Hak ekspor saat ini: Direktur, PIC Konten, PIC Live, KOL, Klien. Manajer belum bisa mengekspor. Konfirmasi.

=== VERSI 13 — IDENTITAS, BERANDA & TAMPILAN KACA ===

Identitas
- Logo Muda Group dan UPSociety memakai file resmi di images/brand/ (warna asli, tampil di atas kartu putih).
- Logo UPSociety di halaman UPSociety ikut diganti ke file resmi.
- Anak perusahaan & entitas: UPSociety, Beerdy, Alto Indonesia, Econ, Mipo. Deskripsi hanya untuk entitas
  yang layanannya terkonfirmasi (UPSociety, Beerdy, Alto Indonesia). Econ dan Mipo tampil tanpa deskripsi.
- Tampilan default sekarang "Kaca transparan" (biru). Pengunjung dapat mengubah lewat tombol "Tampilan".

Yang masih menunggu aset
- Foto utama beranda: letakkan foto tim 3-4 orang di images/hero-tim.jpg (rasio persegi, latar bebas).
  Jika file belum ada, situs memakai foto lama (e73e1.webp), yang tabletnya masih menampilkan logo lama.
- Portofolio foto & video: isi src di js/data.js (portfolioMedia). Slot yang kosong tampil "Segera hadir".

=== VERSI 14 — KONTAK, FOOTER, ANAK PERUSAHAAN, PORTOFOLIO ===

Yang berubah
- Footer memakai frasa "Adidaya dan teknologi jasa." (ui.js, drawFooter).
- Ikon media sosial di footer dihubungkan ke SOCIAL_LINKS (js/data.js). Saat ini KOSONG karena
  akun resmi belum terverifikasi, sehingga tidak ada ikon yang mengarah ke #beranda atau akun lain.
  Isi SOCIAL_LINKS dengan akun resmi Muda Group. Baris ikon hilang otomatis bila kosong.
- Beerdy: tautan https://beerdy.my.id/katalog/biz_219dfacd07af ditampilkan di kartu Our Service
  dan di Anak perusahaan & entitas.
- Econ: tautan diganti ke http://miduconnect.rf.gd/ sesuai brief.
- Halaman Kontak: tombol "Kirim Email" dihapus karena alamat email sudah tercantum di kartu kontak
  (email tampil sekali per halaman). Teks "paket" pada halaman kontak dihapus.
- Hubungi Kami (formulir): tidak memiliki pilihan paket atau add-on. Daftar add-on yang belum
  terverifikasi (addOns di js/data.js) dihapus.
- Deskripsi Econ dan Mipo di Daftar/Masuk (TP_SUBS, js/tp-data.js) dikosongkan karena tidak ada sumber.

Belum bisa diverifikasi (jangan dipublikasikan dulu)
- Kontak (alamat, telepon, email) berasal dari catatan Versi 11 yang menyebut PDF portofolio. PDF
  itu tidak ada di paket ini, sehingga belum dicocokkan dengan Google Maps, LinkedIn, atau Instagram.
- Jam operasional: TIDAK ditampilkan. Selasa–Minggu belum tercantum di sumber resmi yang tersedia.
- Julita: maksudnya belum jelas dan tidak ada URL yang ditebak. Perlu dikonfirmasi.
- Deskripsi Upsociety dan Alto/Beerdy belum dicocokkan dengan PDF portofolio (PDF tidak tersedia).
- Folder ganda: zip v13 memuat salinan kedua di dalam folder muda-group-v13/. Salinan di root
  cocok dengan DAFTAR-FILE.txt dan dipakai sebagai acuan. Salinan di dalam folder punya catatan
  README yang berbeda.

Aset yang dibutuhkan
- Portofolio Mipo (foto dan video): belum ada slot di situs. Perlu file atau tautan resmi dari Mipo.
- Portofolio UPSociety: akan diganti kemudian. Slot di portfolioMedia (js/data.js) tetap kosong.
- Akun media sosial resmi Muda Group (Instagram, LinkedIn, TikTok/YouTube bila ada) untuk SOCIAL_LINKS.
- Konfirmasi alamat dan kontak resmi dari Google Maps, LinkedIn, atau Instagram.
- Nama "Julita" dan maksud tautan atau entitasnya.

=== VERSI 15 — RAPI-RAPI TAMPILAN (LOGO, ULASAN, FOOTER) ===

Logo
- Latar putih pada logo mitra dan brand dihapus (transparan), hanya area tepi yang terhubung, sehingga bagian dalam logo tetap utuh.
- Setiap logo dipotong sesuai isinya, diberi padding seragam, lalu diperkecil. Berkas tetap bernama sama (format PNG).
- Strip "Dipercaya oleh mitra kami": setiap logo berada di kotak 144x80 px dengan padding, tinggi logo seragam.
- Berkas 6fb37.webp diganti 6fb37.png (referensi di js/data.js sudah diperbarui).

Apa Kata Mereka
- Kartu ulasan dibuat lebih kecil (250 px), padding dan teks dirapatkan, judul dan rating diperkecil.

Footer
- "Pilih Peran (Masuk / Daftar)" dikeluarkan dari kolom Bantuan dan dibuat sebagai tombol tersendiri di panel "Portal Mitra & Tim".

Teknis
- css/style.css dikompilasi ulang dengan Tailwind (sumber: css/input.css). Class yang tidak dipakai lagi tidak disertakan.
- DAFTAR-FILE.txt diperbarui (ukuran dan SHA-256 baru).

=== VERSI 13 — PEMANTAUAN KONTEN, DATA KLIEN, PEMBAYARAN, PPh 21, SURAT VIA EXCEL ===
File baru: js/tp-ext.js (dimuat sebelum widgets.js). Penyimpanan terpisah: localStorage 'muda_ext_v1'.
Perubahan kecil di js/tp-ui.js: panel dan filter tab tambahan (TP_EXT_PANELS, TP_EXT_NOFILTER).

Pemantauan konten (tab "Pemantauan Konten": Direktur, Manajer Operasional, PIC Konten)
- Filter rentang tanggal dan status: Terunggah, Belum terunggah, Perlu diperbarui, Menunggu persetujuan.
- Cek otomatis hanya rasio dan durasi, dengan kriteria CONTOH (feed 1:1 atau 4:5; video 9:16 maksimal
  60 detik; story 9:16). Hasil cek TIDAK langsung menandai Terunggah: hanya memindahkan status ke
  "Menunggu persetujuan" atau "Perlu diperbarui".
- Status Terunggah hanya lewat konfirmasi manual. Setiap perubahan tercatat: siapa, kapan, status lama,
  status baru, dan catatan. Log bersifat tambah-saja dan juga masuk ke Riwayat utama.
- Batas tampilan 100 baris; persempit rentang tanggal untuk melihat sisanya.

Data klien (tab "Data Klien": PIC Konten dan Manajer Operasional)
- Impor rekomendasi dan monitoring klien dari .xlsx/.csv dengan pratinjau, validasi per kolom,
  dan daftar baris gagal (maks 10 ditampilkan).
- Setiap impor tercatat dengan nama berkas, waktu impor, pengimpor, jumlah valid dan gagal.

Pembayaran (tab "Pembayaran": Manajer Operasional, PIC Konten, PIC Live, KOL)
- PIC mengajukan dan hanya melihat pengajuannya sendiri. Manajer Operasional menyetujui, menolak,
  atau menandai dibayar. Satu tahap, tanpa batas nominal (asumsi, perlu dikonfirmasi).
- Submenu Daftar dan Riwayat. Riwayat tidak bisa dihapus dari layar.

PPh 21 & keuangan (tab "PPh 21 & Keuangan": Manajer Operasional, Direktur)
- Tarif, batas, parameter pengurang, dan dasar hukum DIKOSONGKAN. Diisi oleh akuntan.
- Setiap perubahan menaikkan versi dan mengembalikan status ke BELUM DIVERIFIKASI.
- Penghitungan hanya aktif setelah parameter lengkap dan Direktur menandai terverifikasi.
- Ekspor CSV mencantumkan periode, versi konfigurasi, status verifikasi, dan catatan bukan laporan resmi.
- Metode penghitungan di sini adalah contoh bertingkat sederhana; metode resmi ditentukan akuntan.

Surat & Excel (tab "Surat & Excel": Manajer Operasional impor; Direktur dan Manajer ekspor)
- Jenis: surat penawaran, surat perjalanan dinas, invoice, data klien.
- Templat Excel, impor dengan pratinjau, validasi format, aturan silang (perjalanan dinas: selesai tidak
  boleh sebelum mulai; invoice: jatuh tempo tidak boleh sebelum tanggal).
- Duplikat: lewati (default), perbarui (wajib centang konfirmasi, nilai lama masuk riwayat), atau buat baru.
- Ekspor data ke Excel.

Catatan
- Peran "PIC Marketing Communication" dipetakan ke jabatan PIC Konten (pic_konten).
- Semua aturan contoh (kriteria konten, alur pembayaran, metode PPh) belum disahkan pihak berwenang.
- Data tetap di browser. Untuk produksi, status, pembayaran, dan konfigurasi PPh harus disimpan di server
  dengan otentikasi dan log yang tidak bisa diubah.

=== VERSI 13 — PEMBAGIAN PERAN PIC & KALENDER TERPADU ===
File baru: js/tp-rev.js (dimuat terakhir; menetapkan navigasi final per jabatan dan dashboard baru).

Peran (lihat PIC_JOBS di js/data.js)
- PIC Konten : Dashboard + Analisis Video. Hanya fitur unggah video (judul, tanggal, brand, platform,
               pilar, berkas video, angka performa). Berkas hanya dibaca durasinya di browser; file aslinya
               belum disimpan ke server. Menu lain (Pemantauan, Pembayaran, Riwayat) dihapus untuk peran ini.
- PIC Desain : Dashboard + Unggah Materi + Aset Desain. Unggah materi (gambar/video) ke setiap jadwal posting.
               Materi tampil sebagai status di Kalender Posting Manajer Operasional. Gambar mendapat pratinjau kecil.
- PIC Live   : Dashboard Live sebagai halaman utama (siaran periode ini, penonton, klik, pesanan, insiden,
               siaran berikutnya, grafik). Menu Laporan Live, Risiko & Insiden, Analisis Live Talent tetap ada.
- KOL        : tanggal posting kampanye KOL tampil di Kalender Posting Manajer (hanya lihat dari kalender).
- PIC Marketing Communication (BARU, kode MKC): Dashboard monitoring & rekomendasi klien (ringkasan impor),
               Data Klien (impor & tabel lengkap), Performa Brand, Riwayat. Impor data klien dilakukan di sini.
  Tetapkan jabatan dengan PIC_ASSIGN['username'] = 'pic_mc' di js/data.js agar akun bisa masuk.

Login PIC
- Tetap username + kata sandi. Catatan: ini masih prototipe di browser (SHA-256 tanpa garam).
  Autentikasi yang aman harus dipindah ke server sebelum dipakai untuk data sungguhan.

Anak perusahaan (Tentang Kami)
- Tata letak 3 kartu di atas dan 2 di bawah, ukuran kartu dan logo diperkecil, tanpa kotak latar.
- Logo Econ dan Mipo (putih) disalin menjadi versi navy: images/logos/sub-econ-navy.png dan sub-mipo-navy.png.
  Berkas asli sub-econ.png dan sub-mipo.png tidak lagi dipakai.
- Gaya di css/look.css (kelas .sub-grid), tanpa kompilasi ulang Tailwind.
