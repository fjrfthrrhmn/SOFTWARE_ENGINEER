# Pengujian End-to-End (E2E)

## 1. Tujuan File

Menjelaskan fungsi dokumen sebagai referensi pengujian E2E, pemetaan Functional Requirement (FR), inventaris dan detail skenario pengujian, serta kebutuhan data seed.

## 2. Cara Menjalankan Pengujian

### 2.1 Prasyarat

- `npm install`
- Konfigurasi `.env.local` (`DATABASE_URL`, `AUTH_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`)
- `npm run db:migrate`
- `npm run db:seed`
- `npm run dev`

### 2.2 Perintah Pengujian

- `npm run test:e2e`
- `APP_URL=http://localhost:3001 npm run test:e2e`
- `npm run test:e2e -- tests/auth.e2e.ts`
- `npm run test:e2e -- tests/schedule.e2e.ts`
- `npm run test:e2e -- tests/materials.e2e.ts`
- `npm run test:e2e -- tests/functional-requirements.e2e.ts`
- `npx e2e run --last-failed`
- `npx e2e list`
- `npx e2e doctor`

### 2.3 Hasil Pengujian

- `.e2e/report.json`
- `.e2e/summary.md`
- `.e2e/results/<test>/trace.md`

## 3. Pemetaan Functional Requirement (FR)

| ID FR | Modul | Functional Requirement | File Test | Status Pengujian |
| --- | --- | --- | --- | --- |
| FR-1 | Pengguna | Mahasiswa login | tests/auth.e2e.ts | Tested |
| FR-2 | Pengguna | Mahasiswa logout | tests/auth.e2e.ts | Tested |
| FR-6 | Pengguna | Dosen login | tests/auth.e2e.ts | Tested |
| FR-14 | Pengguna | Admin login | tests/auth.e2e.ts, tests/users.e2e.ts | Tested |
| FR-16 | Pengguna | Admin melihat daftar data pengguna | tests/users.e2e.ts | Tested |
| FR-17 | Pengguna | Admin menambahkan pengguna | tests/users.e2e.ts | Tested |
| FR-18 | Pengguna | Admin mengubah data pengguna | tests/users.e2e.ts | Tested |
| FR-19 | Pengguna | Admin menonaktifkan pengguna | tests/users.e2e.ts | Tested |
| FR-3 | Jadwal | Mahasiswa melihat jadwal kuliah | tests/schedule.e2e.ts | Tested |
| FR-8 | Jadwal | Dosen melihat jadwal mengajar | tests/schedule.e2e.ts | Tested |
| FR-9 | Materi | Dosen melihat daftar materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-10 | Materi | Dosen melihat detail materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-11 | Materi | Dosen menambahkan materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-12 | Materi | Dosen mengubah materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-13 | Materi | Dosen menghapus materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-4 | Materi | Mahasiswa melihat daftar materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-5 | Materi | Mahasiswa melihat detail materi pembelajaran | tests/materials.e2e.ts | Tested |
| FR-20 | Jadwal | Admin melihat jadwal kuliah | tests/schedule.e2e.ts | Tested |
| FR-21 | Jadwal | Admin menambah jadwal kuliah | tests/schedule.e2e.ts | Tested |
| FR-22 | Jadwal | Admin mengubah jadwal kuliah | tests/schedule.e2e.ts | Tested |
| FR-23 | Jadwal | Admin menghapus jadwal kuliah | tests/schedule.e2e.ts | Tested |

Onboarding, pencarian, filter, sort, paginasi, dan penolakan akses non-admin belum memiliki FR eksplisit di `FUNCTIONAL REQUIREMENT.md`.

`tests/functional-requirements.e2e.ts` adalah suite konsolidasi yang menguji seluruh FR-1 s.d. FR-23 dalam satu berkas, terpisah dari file per modul di atas.

Sesuai D-30, jadwal bersifat per tanggal spesifik, bukan template mingguan. FR-21/FR-22 menyebut input `hari`, tetapi implementasi dan pengujian memakai input tanggal.

## 4. Inventaris File Pengujian

| File Test | Jumlah Test | Cakupan |
| --- | --- | --- |
| tests/example.e2e.ts | 1 | Smoke test halaman awal |
| tests/auth.e2e.ts | 5 | Login, logout, onboarding, otorisasi redirect |
| tests/users.e2e.ts | 15 | Daftar pengguna, pencarian, filter, sort, paginasi, CRUD, duplikat, akses non-admin |
| tests/schedule.e2e.ts | 9 | Kalender, ringkasan, pencarian/filter, tambah + bentrok, jadwal per tanggal, ubah, batal, selesai, akses dosen/non-admin |
| tests/materials.e2e.ts | 6 | Daftar/detail materi, CRUD URL, upload conditional + route file private, mahasiswa read-only sesuai kurikulum, dashboard ke rak materi, materi di luar kurikulum ditolak |
| tests/functional-requirements.e2e.ts | 25 | Suite konsolidasi FR-1 s.d. FR-23: login/logout tiga peran, jadwal (lihat/tambah/bentrok/ubah/batal + visibilitas mahasiswa), materi (lihat/detail/tambah URL/upload PDF/ubah/hapus + di luar kurikulum), pengguna (lihat/tambah/ubah/nonaktif) |

## 5. Detail Skenario Pengujian

### 5.1 tests/example.e2e.ts

| No. | Judul Test | FR Terkait | Skenario Pengujian | Hasil yang Diharapkan |
| --- | --- | --- | --- | --- |
| 1 | app opens | - | Membuka halaman utama | Halaman berhasil ditampilkan |

### 5.2 tests/auth.e2e.ts

| No. | Judul Test | FR Terkait | Skenario Pengujian | Hasil yang Diharapkan |
| --- | --- | --- | --- | --- |
| 1 | mahasiswa can sign in, sees dashboard, and can sign out | FR-1, FR-2 | Mahasiswa membuka `/dashboard`, login, membuka dashboard, lalu logout | Dashboard menampilkan sapaan Mahasiswa, "Jadwal terdekat", "Rak materi kuliahmu", dan "Materi terbaru"; logout kembali ke halaman login |
| 2 | admin can sign in and lands on dashboard | FR-14 | Admin login dengan kredensial dari `.env.local` | Dashboard admin menampilkan sapaan Admin, Ringkasan, dan Aksi cepat |
| 3 | wrong password stays on login with a generic error | FR-1 | Mahasiswa login dengan password salah | Tetap di `/login` dengan pesan "Email atau kata sandi tidak sesuai" |
| 4 | mahasiswa and dosen can sign in by email | FR-1, FR-2, FR-6 | Mahasiswa login lalu logout, kemudian dosen login | Kedua peran berhasil masuk ke dashboard |
| 5 | onboarding is shown once and skipped afterwards | - | Membuka aplikasi pertama kali, menyelesaikan onboarding, lalu mengunjunginya kembali | Onboarding hanya muncul sekali; kunjungan berikutnya menuju `/login` atau `/dashboard` |

### 5.3 tests/users.e2e.ts

Semua test dalam `describe("dashboard pengguna")` diawali login admin dan membuka `/dashboard/users`.

| No. | Judul Test | FR Terkait | Skenario Pengujian | Hasil yang Diharapkan |
| --- | --- | --- | --- | --- |
| 1 | shows users from the database | FR-16 | Admin membuka halaman pengguna | Tabel dan data pengguna dari seed ditampilkan |
| 2 | shows the creation date column | FR-16 | Admin melihat kolom tanggal dibuat | Kolom "Dibuat" dan tanggal dengan format `dd MMM yyyy` ditampilkan |
| 3 | shows the filtered total data count | FR-16 | Admin mencari "budi" | Total Data menjadi 1 |
| 4 | searches users by query | FR-16 | Admin mencari pengguna lewat kolom pencarian | URL memuat `q=budi`; hanya hasil yang cocok ditampilkan |
| 5 | filters users by role and status | FR-16 | Admin memilih peran Dosen dan status Aktif | URL memuat `role=dosen&status=aktif`; data sesuai filter ditampilkan |
| 6 | sorts users by name from the drawer | FR-16, FR-17 | Admin membuat dua dosen lalu mengurutkan nama Z–A | URL memuat `sort=name-desc`; urutan baris berubah |
| 7 | resets filters | FR-16 | Admin menekan Reset filter | Filter bersih, sort kembali A–Z, dan data lengkap ditampilkan |
| 8 | shows pagination state | FR-16 | Admin melihat kontrol halaman | Informasi rentang data, tombol halaman sebelumnya dinonaktifkan, tombol berikutnya tampil |
| 9 | hides row actions for admin accounts | FR-16 | Admin mencari akun Administrator | Tombol Ubah dan Nonaktifkan tidak tersedia pada baris tersebut |
| 10 | creates a lecturer from the create drawer | FR-17 | Admin menambahkan dosen lewat drawer | Toast "Pengguna Ditambahkan" tampil dan data dosen muncul saat dicari |
| 11 | updates a lecturer from the action column | FR-18 | Admin mengubah nama dosen lewat tombol Ubah | Toast "Perubahan Disimpan" tampil; nama baru muncul dan nama lama hilang |
| 12 | cancels then confirms deactivation | FR-19 | Admin membatalkan konfirmasi, lalu mengonfirmasi nonaktif | Status tetap Aktif, kemudian berubah menjadi Nonaktif dan tombol aksi hilang |z
| 13 | rejects a duplicate email and keeps the form filled | FR-17 | Admin menambahkan dosen dengan email yang sudah dipakai | Pesan "Email sudah digunakan pengguna lain." tampil dan form tetap terisi |
| 14 | rejects a duplicate identity and keeps the form filled | FR-17 | Admin menambahkan dosen dengan NIM/kode dosen yang sudah dipakai | Pesan "NIM atau kode dosen sudah digunakan." tampil dan form tetap terisi |
| 15 | non-admin cannot open the users page | - | Mahasiswa membuka `/dashboard/users` | Mahasiswa diarahkan ke `/unauthorized` |

### 5.4 tests/schedule.e2e.ts

| No. | Judul Test | FR Terkait | Skenario Pengujian | Hasil yang Diharapkan |
| --- | --- | --- | --- | --- |
| 1 | shows the calendar, summary, and seeded schedule | FR-20 | Admin membuka halaman jadwal lalu memilih Senin depan | Kalender, ringkasan, dan jadwal seed B201 (COMP6047, Budi Santoso, 08:00–10:30) tampil |
| 2 | searches and filters schedules from the URL | FR-20 | Admin mencari "B201", mengubah status/prodi/rentang tanggal, lalu mengatur ulang filter dan menekan "Besok" | URL memuat `q`, `status`, `prodi`, `from`, `to`; hasil sesuai filter; tombol "Besok" mengubah `date` |
| 3 | creates a schedule and rejects a room conflict | FR-21 | Admin menambah jadwal pada tanggal terpencil (60 hari ke depan, 06:00–07:00), lalu mencoba jadwal B201 09:00–10:00 di Senin depan | Toast "Jadwal Ditambahkan" tampil; bentrok ruangan ditolak dengan pesan "Ruangan sudah dipakai pada waktu itu." |
| 4 | schedule appears only on its exact date, not every week | FR-20 | Admin menambah jadwal pada tanggal X (60 hari ke depan), lalu membuka tanggal X+7 dengan pencarian ruangan yang sama | Jadwal tampil di tanggal X dan tidak tampil di X+7; muncul pesan "Belum ada jadwal pada tanggal ini." |
| 5 | updates a schedule from its card | FR-22 | Admin mengubah jam menjadi 09:00–10:00 dan ruangan jadwal lewat tombol Ubah | Toast "Perubahan Disimpan" tampil; jam dan ruangan baru muncul saat dicari |
| 6 | marks a past schedule as selesai and filters it | FR-8, FR-20 | Jadwal B201 diubah ke hari ini `00:00-00:01`, lalu difilter `selesai` dan `aktif` | Badge `Selesai` tampil; filter `selesai` menampilkan jadwal; filter `aktif` menyembunyikan jadwal |
| 7 | cancels a schedule after confirmation | FR-23 | Admin membatalkan konfirmasi, lalu mengonfirmasi pembatalan jadwal | Status tetap Aktif, kemudian berubah menjadi Dibatalkan pada kartu jadwal |
| 8 | dosen sees jadwal mengajar without admin actions | FR-8 | Dosen login lalu membuka `/dashboard/schedule` | Judul "Jadwal Mengajar" tampil; jadwal milik dosen terbaca; tombol kelola tidak tersedia |
| 9 | non-admin can read schedules but cannot manage them | FR-3 | Mahasiswa login lalu membuka halaman jadwal | Jadwal terbaca, tetapi tombol Tambah, Ubah, dan Batalkan tidak tersedia |

### 5.5 tests/materials.e2e.ts

| No. | Judul Test | FR Terkait | Skenario Pengujian | Hasil yang Diharapkan |
| --- | --- | --- | --- | --- |
| 1 | shows seeded material and its detail | FR-9, FR-10 | Dosen membuka halaman materi dan memilih materi seed | Materi seed tampil; detail drawer menampilkan tombol "Buka materi" |
| 2 | creates, updates, and deletes material with a URL | FR-11, FR-12, FR-13 | Dosen menambah materi URL, mengubah judul, lalu menghapusnya | Form menampilkan mata kuliah read-only (tanpa pemilih mata kuliah); toast tambah/ubah/hapus tampil; materi muncul, berubah, lalu hilang |
| 3 | uploads a small PDF file when Blob is configured | FR-11 | Jika `BLOB_READ_WRITE_TOKEN` ada, dosen mengunggah PDF kecil lalu mengambil tautan file | Materi terunggah dan muncul di daftar; tautan memakai `/api/materials/{id}/file`; request terautentikasi mengembalikan 200 dan `application/pdf`; jika token kosong, test di-skip |
| 4 | mahasiswa sees curriculum materials read-only | FR-4, FR-5 | Mahasiswa membuka `/dashboard/materials` lalu memilih materi seed | Halaman materi terbuka; materi pada kurikulum prodi tampil; tombol tambah, ubah, dan hapus tidak tersedia; detail menampilkan "Buka materi" |
| 5 | mahasiswa opens a course from the dashboard shelf | FR-4 | Mahasiswa membuka `/dashboard` lalu memilih buku mata kuliah seed pada rak materi | Halaman materi terbuka dengan `course` pada URL; filter "COMP6047" aktif dan materi seed tampil |
| 6 | mahasiswa cannot see or open materials outside their curriculum | FR-4, FR-5 | Test menyiapkan prodi, mata kuliah, dan materi di luar kurikulum mahasiswa, lalu mahasiswa membuka daftar materi dan route file materi tersebut | Materi tidak muncul di daftar; `GET /api/materials/{id}/file` mengembalikan 404 |

### 5.6 tests/functional-requirements.e2e.ts

Setiap test diawali login sesuai peran (kecuali test login itu sendiri); test login selalu berakhir di `/onboarding` lalu membuka rute target.

| No. | Judul Test | FR Terkait | Skenario Pengujian | Hasil yang Diharapkan |
| --- | --- | --- | --- | --- |
| 1 | FR-1 mahasiswa login | FR-1 | Mahasiswa login lalu membuka `/dashboard` | Redirect `/onboarding`, lalu dashboard menampilkan sapaan Mahasiswa |
| 2 | FR-2 mahasiswa logout | FR-2 | Mahasiswa login lalu logout dari menu profil | Redirect ke `/login` |
| 3 | FR-6 dosen login | FR-6 | Dosen login lalu membuka `/dashboard` | Berhasil masuk ke `/dashboard` |
| 4 | FR-7 dosen logout | FR-7 | Dosen login lalu logout dari menu profil | Redirect ke `/login` |
| 5 | FR-14 admin login | FR-14 | Admin login dengan kredensial `.env.local` | Dashboard admin menampilkan Ringkasan dan Aksi cepat |
| 6 | FR-15 admin logout | FR-15 | Admin login lalu logout dari menu profil | Redirect ke `/login` |
| 7 | FR-3 mahasiswa melihat jadwal prodi tanpa aksi kelola | FR-3 | Mahasiswa membuka jadwal seed B201 | Jadwal, ruangan, dan jam tampil; tombol Tambah/Ubah/Batalkan tidak tersedia |
| 8 | FR-8 dosen melihat jadwal mengajar tanpa aksi admin | FR-8 | Dosen membuka jadwal seed B201 | Judul "Jadwal Mengajar" dan jadwal miliknya tampil; tombol kelola tidak tersedia |
| 9 | FR-20 admin melihat jadwal perkuliahan | FR-20 | Admin membuka jadwal seed B201 | Mata kuliah, ruangan, dan jam tampil |
| 10 | FR-21 admin menambah jadwal dan menolak bentrok ruangan | FR-21 | Admin menambah jadwal pada tanggal terpencil, lalu mencoba B201 09:00–10:00 di Senin depan | Toast "Jadwal Ditambahkan"; bentrok ruangan ditolak dengan pesan "Ruangan sudah dipakai pada waktu itu." |
| 11 | FR-22 admin mengubah jadwal | FR-22 | Admin mengubah jam dan ruangan jadwal buatan | Toast "Perubahan Disimpan"; jam dan ruangan baru tampil |
| 12 | FR-23 admin membatalkan jadwal sehingga hilang dari mahasiswa | FR-23 | Admin membatalkan jadwal buatan, lalu mahasiswa membuka tanggal dan ruangan yang sama | Badge "Dibatalkan" tampil di admin; jadwal tidak tampil untuk mahasiswa |
| 13 | FR-4 mahasiswa melihat daftar materi kurikulum | FR-4 | Mahasiswa membuka `/dashboard/materials` | Materi seed tampil; tombol Tambah Materi tidak tersedia |
| 14 | FR-5 mahasiswa melihat detail materi | FR-5 | Mahasiswa memilih materi seed | Drawer detail menampilkan "Buka materi"; tombol Ubah/Hapus tidak tersedia |
| 15 | FR-5 materi di luar kurikulum tidak dapat dilihat | FR-5 | Test menyiapkan prodi, mata kuliah, dan materi di luar kurikulum | Materi tidak tampil; `GET /api/materials/{id}/file` mengembalikan 404 |
| 16 | FR-9 dosen melihat daftar materi | FR-9 | Dosen membuka halaman materi | Materi seed dan tombol Tambah Materi tampil |
| 17 | FR-10 dosen melihat detail materi | FR-10 | Dosen memilih materi seed | Drawer detail menampilkan "Buka materi" |
| 18 | FR-11 dosen menambah materi lewat URL | FR-11 | Dosen menambah materi URL pada mata kuliah aktif | Mata kuliah read-only tampil; toast "Materi Ditambahkan"; materi muncul saat dicari |
| 19 | FR-11 dosen menambah materi lewat upload PDF | FR-11 | Jika `BLOB_READ_WRITE_TOKEN` ada, dosen mengunggah PDF kecil | Materi muncul; tautan `/api/materials/{id}/file` mengembalikan 200 dan `application/pdf`; jika token kosong, test di-skip |
| 20 | FR-12 dosen mengubah materi | FR-12 | Dosen menambah materi lalu mengubah judulnya | Toast "Materi Diperbarui"; judul baru tampil |
| 21 | FR-13 dosen menghapus materi | FR-13 | Dosen menambah materi lalu menghapusnya lewat detail | Toast "Materi Dihapus"; materi hilang dari daftar |
| 22 | FR-16 admin melihat daftar pengguna | FR-16 | Admin membuka `/dashboard/users` | Tabel dan data seed (Budi, Dhandy) tampil |
| 23 | FR-17 admin menambahkan pengguna | FR-17 | Admin menambahkan dosen lewat drawer | Toast "Pengguna Ditambahkan"; dosen muncul saat dicari |
| 24 | FR-18 admin mengubah data pengguna | FR-18 | Admin mengubah nama dosen lewat tombol Ubah | Toast "Perubahan Disimpan"; nama baru tampil, nama lama hilang |
| 25 | FR-19 admin menonaktifkan pengguna | FR-19 | Admin menonaktifkan dosen lewat tombol aksi | Toast "Pengguna Dinonaktifkan"; status menjadi Nonaktif dan tombol aksi hilang |

## 6. Data Seed

| Entitas | Data Seed | Kegunaan |
| --- | --- | --- |
| Admin | `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Pengujian autentikasi dan manajemen pengguna |
| Dosen | `budi.santoso@studentconnect.local` / `dosen12345` (`D001`) | Pengujian dosen |
| Mahasiswa | `dhandy.amir@studentconnect.local` / `mahasiswa12345` (NIM `23123456`) | Pengujian mahasiswa |
| Program Studi | Teknik Informatika | Data pendukung mahasiswa |
| Mata Kuliah | `COMP6047` | Data pendukung kurikulum |
| Kurikulum | `2024/2025` | Data pendukung jadwal |
| Jadwal Kuliah | `08:00–10:30`, `B201`, tanggal Senin depan saat seed | Data pendukung jadwal kuliah; tanggal disetel ulang oleh `tests/schedule.e2e.ts` |
| Materi | Pengantar Rekayasa Perangkat Lunak | Data pendukung materi |

## 7. Catatan Pengujian

- Seed hanya berjalan jika tabel `pengguna` kosong.
- Gunakan `npm run db:reset -- --confirm` untuk mengembalikan data awal.
- Jadwal disimpan per tanggal (D-30), bukan per hari berulang; skenario regresi memastikan jadwal tidak muncul di tanggal lain dengan hari yang sama.
- `tests/schedule.e2e.ts` mengubah tanggal jadwal seed menjadi Senin depan di `beforeEach` dan di test non-admin agar skenario tidak bergantung pada tanggal saat seed dijalankan.
- Data jadwal buatan test memakai tanggal 60 hari ke depan dengan jam 06:00–07:00. Hindari jam acak: pernah terjadi kegagalan karena jam acak 19:30–20:30 bertabrakan dengan jadwal nyata B102 (20:00–21:00) pada tanggal yang sama, sehingga validasi bentrok dosen menolak pembuatan jadwal.
- `tests/materials.e2e.ts` memverifikasi file Blob private lewat route `/api/materials/[materiId]/file`; response harus 200 dengan `Content-Type` PDF.
- `tests/functional-requirements.e2e.ts` memakai penanda unik `E2E-FR-` pada ruangan dan `E2E FR ` pada judul materi; `afterEach` menghapus data tersebut, dan jadwal seed B201 direset ke Senin depan 08:00–10:30 sebelum test jadwal. Dosen buatan test memakai email unik `e2e-fr-<suffix>@example.test` (mengikuti pola file per modul, tidak dibersihkan otomatis).
- Upload PDF di suite konsolidasi juga conditional pada `BLOB_READ_WRITE_TOKEN`; tanpa token test tersebut lolos tanpa mengunggah.
- Akses materi mahasiswa diturunkan dari `kurikulum.id_program_studi` milik mahasiswa, bukan dari daftar KRS; materi di luar kurikulum tidak tampil dan route file menolak dengan 404.
- Setiap FR sebaiknya memiliki minimal satu skenario pengujian.
- Dashboard mahasiswa menampilkan jadwal terdekat, rak materi per mata kuliah, dan materi terbaru; tautan rak memakai `?course=` untuk membuka daftar materi terfilter.
