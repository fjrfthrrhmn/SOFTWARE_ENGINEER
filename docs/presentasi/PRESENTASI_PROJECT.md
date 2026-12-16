# Panduan Presentasi StudentConnect

> Asumsi durasi: **15–20 menit** (4 anggota, ±4–5 menit/orang). Sesuaikan dengan waktu kelas.
> Sumber: `docs/` (FR, UC, ARCHITECTURE, MODULES, DATA_MODEL, E2E, ROADMAP). Tidak ada fitur/FR di luar dokumen.

## 1. Flow & Timeline Presentasi

| Waktu | Durasi | Segmen | PIC | Tujuan | Output ke Audiens |
|---|---:|---|---|---|---|
| 00:00–00:45 | 45 dtk | Opening & konteks masalah | A1 | Menarik perhatian, jelaskan masalah yang diselesaikan | Paham apa itu StudentConnect dan untuk siapa |
| 00:45–03:30 | 2m45d | Gambaran solusi, arsitektur, overview docs | A1 | Tunjukkan ruang lingkup teknis & bukti perencanaan | Paham stack, modul, dan kelengkapan dokumen |
| 03:30–10:30 | 7m | Demo live: alur Mahasiswa & Dosen (FR-1–13) | A2 | Membuktikan fitur sisi pengguna akademik berjalan | FR auth + jadwal + materi (mhs/dosen) teruji |
| 10:30–16:30 | 6m | Demo live: alur Admin (FR-14–23) | A3 | Membuktikan fitur kelola pengguna & jadwal berjalan | FR admin pengguna + jadwal teruji |
| 16:30–18:30 | 2m | Bukti pengujian, cakupan FR, limitasi | A4 | Menunjukkan kualitas & kejujuran scope | Yakin semua FR teruji; tahu batasan |
| 18:30–19:30 | 1m | Closing & Q&A | A4 (+tim) | Ringkas nilai proyek dan buka diskusi | Pesan penutup jelas |

## 2. Pembagian Materi (4 Anggota)

| Anggota | Peran | Tanggung Jawab Utama | FR yang Dibuktikan |
|---|---|---|---|
| **A1 — Host/Context** | Pembuka & arsitek narasi | Opening; masalah/solusi; aktor (Mahasiswa/Dosen/Admin); stack & arsitektur ringkas; overview dokumen; transisi ke demo | - (konteks) |
| **A2 — Demo Mahasiswa & Dosen** | Demo fitur akademik | Login/logout mahasiswa; jadwal & materi read-only; login/logout dosen; jadwal mengajar; CRUD materi (URL) | FR-1,2,3,4,5,6,7,8,9,10,11,12,13 |
| **A3 — Demo Admin** | Demo fitur pengelolaan | Login admin; daftar/tambah/ubah/nonaktifkan pengguna; lihat/tambah/ubah/batalkan jadwal + validasi bentrok; logout | FR-14,15,16,17,18,19,20,21,22,23 |
| **A4 — Quality & Closing** | QA/wrap-up | Jelaskan strategi E2E & pemetaan FR; tampilkan bukti hasil uji; rekap checklist FR; sebut limitasi dari dokumen; closing | Konfirmasi cakupan FR-1–23 |

## 3. Penjelasan Tujuan Setiap Alur

| Alur | Tujuan | Kenapa Penting |
|---|---|---|
| Opening (A1) | Menetapkan konteks dan nilai produk | Audiens langsung paham masalah: info akademik (jadwal & materi) tersebar, perlu satu platform mobile. |
| Arsitektur & docs (A1) | Membuktikan solusi dirancang sistematis | Menunjukkan bukan sekadar UI: ada FR/UC/diagram/ERD/arsitektur/modul/data model/plan. |
| Demo Mahasiswa (A2) | Membuktikan nilai untuk pengguna utama | Mahasiswa bisa login, lihat jadwal prodi, lihat daftar/detail materi sesuai kurikulum (read-only). |
| Demo Dosen (A2) | Membuktikan alur CRUD materi + kepemilikan | Dosen hanya kelola materi mata kuliah yang diampu; perubahan terlihat nyata (tambah/ubah/hapus). |
| Demo Admin (A3) | Membuktikan kontrol operasional sistem | Admin kelola pengguna dan jadwal; validasi bentrok ruangan membuktikan aturan bisnis di server. |
| QA & closing (A4) | Membuktikan keandalan dan menutup dengan jelas | Semua FR punya skenario uji (E2E); limitasi disampaikan transparan. |

## 4. Penjelasan Singkat Setiap Bagian Dokumentasi

| Dokumen | Isi Singkat (sampaikan lisan) |
|---|---|
| `docs/README.md` | Pintu masuk proyek: ringkasan produk, stack, cara jalan, dan indeks dokumen. |
| `docs/ROADMAP.md` | Status progres: M0–M4 selesai, M5 sebagian (E2E ada; ikon PWA 192/512 & workflow CI E2E belum). |
| `docs/01-functional-requirements/FUNCTIONAL REQUIREMENT.md` | Sumber kebenaran fitur: 23 FR (FR-1–FR-23) untuk 3 aktor di domain Pengguna, Jadwal, Materi. |
| `docs/01-functional-requirements/NON FUNCTIONAL REQUIREMENT.md` | Kebutuhan mutu (kinerja/keamanan/kemudahan penggunaan) — disebut sekilas sebagai batas kualitas. |
| `docs/02-usecase-diagram/USE CASES.md` + UC-1/2/3 | 19 use case yang memetakan FR ke skenario aktor; dipakai sebagai dasar alur demo. |
| `docs/03-class-diagram/CLASS_DIAGRAM.plantUML` | **Gambaran umum** struktur kelas/domain secara konsep (tidak dibahas detail). |
| `docs/04-entity-relationship-diagram/ERD.xml` | **Gambaran umum** relasi data utama (pengguna, profil, prodi, mata kuliah, kurikulum, jadwal, materi). |
| `docs/05-activity-diagram/Activity - Diagram.webp` | **Gambaran umum** alur aktivitas pengguna; dipakai untuk memvisualkan flow, bukan dibedah langkah per langkah. |
| `docs/06-sequence-diagram/SEQUANCE DIAGRAM.md` | **Gambaran umum** urutan interaksi UI–server–DB untuk skenario utama. |
| `docs/ARCHITECTURE.md` | Struktur teknis: Next.js monolith, layer (page → action → service → repository → Drizzle → Neon), route map, aturan auth/security. |
| `docs/MODULES.md` | Batas modul (Auth, Users, Schedules, Materials), aturan bisnis, dan matriks izin per peran. |
| `docs/DATA_MODEL.md` | Bentuk data nyata di schema/migrasi; referensi saat menjelaskan kenapa akses dibatasi per kurikulum/pengampu. |
| `docs/OPEN_QUESTIONS.md` | Keputusan yang sudah dikunci (auth JWT+cookie, Vercel Blob, jadwal per tanggal, soft delete jadwal, dll.). |
| `docs/E2E.md` | Peta uji FR → skenario E2E; bukti bahwa FR-1–FR-23 punya pengujian. |
| `docs/00-plan/` & `docs/reports/` | Rencana implementasi per milestone dan laporan progres. |

## 5. Script Singkat per Anggota

### A1 — Opening & Overview (±3,5 menit)
> "Selamat pagi/siang, kami dari kelompok StudentConnect. Saya [A1], bersama [A2], [A3], dan [A4]."
>
> "Masalah yang kami angkat sederhana: informasi akademik mahasiswa—jadwal kuliah dan materi pembelajaran—sering tersebar. StudentConnect menyatukannya dalam satu platform web mobile-first (maks. lebar 640px) untuk tiga peran: Mahasiswa, Dosen, dan Admin."
>
> "Secara teknis kami pakai Next.js App Router (monolith), React, Tailwind + shadcn/ui, Drizzle ORM, dan Neon PostgreSQL. Auth memakai bcryptjs + jose dengan cookie session; file materi lewat Vercel Blob. Arsitekturnya berlapis: UI memanggil server action, action cek session/peran dan validasi, service pegang aturan bisnis, repository akses DB."
>
> "Dokumentasi kami lengkap: FR (23 kebutuhan), NFR, 19 use case, class/ERD/activity/sequence diagram sebagai gambaran desain, plus architecture, modules, data model, dan E2E. Dari 23 FR, kami bagi demo berdasarkan peran agar semua teruji nyata."
>
> "Untuk membuktikannya, saya serahkan ke [A2] untuk demo langsung alur Mahasiswa dan Dosen."

### A2 — Demo Mahasiswa & Dosen (±7 menit)
> "Saya [A2], saya akan mendemokan sisi Mahasiswa dan Dosen."
>
> *(Mahasiswa)* "Saya mulai dari `/login`, masuk sebagai mahasiswa. Ini membuktikan FR-1. Di dashboard terlihat sapaan dan ringkasan. Saya buka Jadwal—mahasiswa melihat jadwal kuliah sesuai kurikulum prodi, ini FR-3. Lalu saya buka Materi: ada daftar materi mata kuliah kurikulum saya (FR-4), saya buka detailnya (FR-5), dan tampilannya read-only, tanpa tombol kelola. Sekarang saya logout, FR-2."
>
> *(Dosen)* "Saya login sebagai dosen (FR-6). Di Jadwal, dosen melihat jadwal mengajar mata kuliah yang diampu, tanpa aksi admin (FR-8). Di Materi, saya lihat daftar (FR-9) dan detail materi (FR-10). Saya tambah materi lewat URL—mata kuliah terkunci ke mata kuliah yang diampu (FR-11). Saya ubah judulnya (FR-12), lalu hapus dengan konfirmasi (FR-13). Terakhir saya logout (FR-7). Semua perubahan lewat server action dan divalidasi di server."
>
> "Selanjutnya [A3] akan melanjutkan alur Admin."

### A3 — Demo Admin (±6 menit)
> "Saya [A3], saya lanjutkan dari sisi Admin."
>
> "Saya login sebagai admin (FR-14). Di menu Manajemen Pengguna, admin bisa melihat daftar pengguna mahasiswa/dosen (FR-16). Saya tambah pengguna baru (FR-17), lalu ubah datanya (FR-18), dan nonaktifkan akunnya—status berubah, bukan dihapus (FR-19)."
>
> "Sekarang ke Jadwal. Admin melihat seluruh jadwal (FR-20). Saya tambah jadwal baru (FR-21). Kalau saya coba buat jadwal yang bentrok ruang/waktu, sistem menolak dengan pesan error—ini aturan bisnis di service layer. Saya ubah jadwal (FR-22), lalu batalkan jadwal; statusnya menjadi dibatalkan (soft delete), bukan hilang permanen (FR-23)."
>
> "Saya logout admin (FR-15). Semua aksi admin ini juga terlindungi guard peran; pengguna non-admin diarahkan ke unauthorized."
>
> "Saya serahkan ke [A4] untuk bukti pengujian dan penutup."

### A4 — QA & Closing (±3 menit)
> "Saya [A4]. Selain demo manual, kami menyiapkan pengujian E2E (`npm run test:e2e`) dengan skenario per modul: auth, users, schedule, materials, dan satu suite konsolidasi `functional-requirements.e2e.ts` yang memetakan FR-1 sampai FR-23."
>
> "Hasilnya: seluruh 23 FR memiliki skenario uji. Contoh yang kami jaga: login gagal ditolak dengan pesan generik, akses non-admin ke halaman admin ditolak, bentrok jadwal ditolak, materi di luar kurikulum tidak bisa diakses, dan file materi private diakses lewat route berotorisasi."
>
> "Limitasi yang kami catat transparan (sesuai roadmap): M5 masih sebagian—E2E tersedia, tetapi ikon PWA 192/512 dan workflow CI E2E belum ditambahkan."
>
> "Kesimpulannya, StudentConnect sudah memenuhi kebutuhan inti FR-1–FR-23 untuk Mahasiswa, Dosen, dan Admin dengan akses berbasis peran, validasi server-side, dan bukti uji. Terima kasih, kami siap menerima pertanyaan."

## 6. Checklist Pengujian Seluruh FR (Langkah Demo + Expected Result)

> Gunakan akun seed/demo yang valid di environment presentasi. Siapkan 1 data dummy untuk create/update agar demo cepat.

| FR | Aktor | Skenario Demo (langkah singkat) | Expected Result |
|---|---|---|---|
| FR-1 | Mahasiswa | Buka `/login` → isi email & password mahasiswa valid → submit. | Login berhasil, masuk ke `/dashboard` (sapaan/konten mahasiswa). |
| FR-2 | Mahasiswa | Dari menu profil/dashboard → klik Logout. | Sesi berakhir, kembali ke `/login`; akses `/dashboard` butuh login lagi. |
| FR-3 | Mahasiswa | Login mahasiswa → buka `/dashboard/schedule`. | Jadwal kuliah tampil sesuai kurikulum prodi mahasiswa; tanpa tombol tambah/ubah/batal. |
| FR-4 | Mahasiswa | Buka `/dashboard/materials`. | Daftar materi tampil sesuai mata kuliah di kurikulum prodi; read-only. |
| FR-5 | Mahasiswa | Klik salah satu materi dari daftar. | Detail materi terbuka (judul/deskripsi/akses file/link); tanpa aksi ubah/hapus. |
| FR-6 | Dosen | Logout mahasiswa → login dengan akun dosen valid. | Login berhasil, masuk dashboard dosen. |
| FR-7 | Dosen | Dari area terautentikasi → klik Logout. | Sesi berakhir, kembali ke `/login`. |
| FR-8 | Dosen | Login dosen → buka `/dashboard/schedule`. | Tampil jadwal mengajar untuk mata kuliah yang diampu; tanpa aksi admin. |
| FR-9 | Dosen | Buka `/dashboard/materials`. | Daftar materi mata kuliah yang diampu tampil; ada aksi kelola. |
| FR-10 | Dosen | Klik salah satu materi. | Detail materi tampil dengan informasi lengkap. |
| FR-11 | Dosen | Klik Tambah Materi → isi judul/deskripsi/URL materi → simpan. | Toast sukses; materi baru muncul di daftar. |
| FR-12 | Dosen | Pilih materi yang dibuat → Ubah → ganti judul → simpan. | Toast sukses; judul baru tampil, data lama terganti. |
| FR-13 | Dosen | Pilih materi yang sama → Hapus → konfirmasi. | Toast sukses; materi hilang dari daftar. |
| FR-14 | Admin | Login dengan akun admin valid. | Login berhasil, masuk dashboard admin (Ringkasan/Aksi cepat). |
| FR-15 | Admin | Klik Logout. | Sesi berakhir, kembali ke `/login`. |
| FR-16 | Admin | Login admin → buka `/dashboard/users`. | Daftar pengguna mahasiswa & dosen tampil (tabel/data). |
| FR-17 | Admin | Klik tambah pengguna → isi data mahasiswa/dosen valid → simpan. | Toast sukses; pengguna baru muncul di daftar. |
| FR-18 | Admin | Pilih pengguna baru → Ubah → ganti data (mis. nama) → simpan. | Toast sukses; data baru tampil. |
| FR-19 | Admin | Pilih pengguna baru → Nonaktifkan → konfirmasi. | Toast sukses; status jadi Nonaktif; akun nonaktif tidak bisa dipakai login. |
| FR-20 | Admin | Buka `/dashboard/schedule`. | Daftar jadwal perkuliahan tampil (kalender/ringkasan/kartu jadwal). |
| FR-21 | Admin | Klik tambah jadwal → isi data valid (tanggal/jam/ruang/mata kuliah) → simpan. | Toast sukses; jadwal baru tampil pada tanggal yang dipilih. |
| FR-22 | Admin | Pilih jadwal baru → Ubah (jam/ruangan) → simpan. | Toast sukses; perubahan jadwal tampil. |
| FR-23 | Admin | Pilih jadwal → Batalkan → konfirmasi. | Status jadwal menjadi Dibatalkan (soft delete), tidak tampil sebagai jadwal aktif untuk mhs/dosen. |

### Catatan Demo Cepat (agar semua FR keburu)
- Gunakan **materi via URL** (bukan upload) agar FR-11–13 cepat dan tidak bergantung token Blob.
- Untuk FR-21, siapkan satu jadwal valid; tunjukkan juga **1 percobaan bentrok** (ruang/waktu sama) untuk membuktikan validasi (expected: ditolak dengan pesan bentrok).
- FR-23: setelah batal, bisa cepat tunjukkan filter/status atau cek bahwa jadwal tidak aktif (sesuai perilaku UI).
- FR-2/7/15 diuji natural saat perpindahan peran (tidak perlu segmen terpisah).

## 7. Transisi Pembicaraan Antar Anggota

| Dari → Ke | Kalimat Transisi |
|---|---|
| A1 → A2 | "Itu gambaran produk dan desainnya. Sekarang agar tidak abstrak, saya serahkan ke [A2] untuk demo langsung alur Mahasiswa dan Dosen." |
| A2 → A3 | "Sampai sini kita sudah lihat sisi konsumsi dan pengelolaan materi akademik. Untuk sisi operasional admin—pengguna dan jadwal—dilanjutkan oleh [A3]." |
| A3 → A4 | "Fitur inti admin sudah terbukti. Untuk menutup, [A4] akan menunjukkan bukti pengujian FR dan ringkasan akhir." |
| A4 → Audiens | "Sekian presentasi kami. Terima kasih atas perhatiannya—kami buka sesi tanya jawab." |

## 8. Closing Statement

> "StudentConnect menjawab kebutuhan informasi akademik yang terpusat untuk Mahasiswa, Dosen, dan Admin. Dari sisi produk, kami menyelesaikan 23 Functional Requirement pada domain Pengguna, Jadwal, dan Materi. Dari sisi teknis, kami membangun Next.js monolith dengan otorisasi server-side, validasi bisnis (termasuk bentrok jadwal), dan penyimpanan data terstruktur di Neon PostgreSQL. Dari sisi kualitas, seluruh FR dipetakan ke skenario E2E. Dengan ruang lingkup yang jelas dan batasan yang transparan, StudentConnect siap menjadi dasar pengembangan fitur akademik berikutnya. Terima kasih."

## 9. Rencana Cadangan (jika waktu sangat ketat: 10 menit)

| Potong | Yang tetap wajib |
|---|---|
| Detail stack/diagram dipersingkat jadi 2 kalimat | Semua FR tetap disebut & dibuktikan lewat demo gabungan |
| A2 gabung demo login/logout sekali per peran | Tunjukkan 1 contoh CRUD materi (tambah+hapus cepat) dan 1 ubah jadwal |
| A4 hanya tampilkan tabel pemetaan FR | Sebut bukti E2E dan limitasi M5 |

**Urutan minimum FR:** login mhs (1) → jadwal mhs (3) → materi list/detail mhs (4,5) → logout mhs (2) → login dosen (6) → jadwal dosen (8) → materi list/detail/tambah/ubah/hapus (9-13) → logout dosen (7) → login admin (14) → users list/tambah/ubah/nonaktif (16-19) → jadwal list/tambah/bentrok/ubah/batal (20-23) → logout admin (15).
