# Project Progress Report — Week 02

## 1. Informasi Report

| Informasi | Keterangan |
| --- | --- |
| Minggu | Week 02 |
| Periode | 20 November – 27 November 2026 |
| Fokus Pengerjaan | Kelola jadwal kuliah, penyesuaian model data jadwal, pengujian end-to-end, dan dokumentasi pelaporan proyek. |

## 2. Ringkasan Pengerjaan

Pada periode ini, proyek StudentConnect menyelesaikan fitur kelola jadwal mulai dari prototype hingga implementasi kalender, pencarian, filter, tambah, ubah, dan pembatalan jadwal. Model jadwal juga disesuaikan menjadi tanggal spesifik. Selain itu, dokumentasi pengujian, sistem laporan mingguan, penyesuaian route pengguna, dan skrip reset database turut dihasilkan.

## 3. Hasil Pengerjaan

1. **Prototype halaman kelola jadwal.**
Prototype statis halaman jadwal tersedia sebagai acuan tampilan kalender, shortcut tanggal, filter, kartu jadwal, dan drawer formulir. Referensi: `screen/ui-dashboard-schedule.html`.

2. **Fitur kelola jadwal kuliah.**
Halaman `/dashboard/schedule` tersedia untuk admin, dosen, dan mahasiswa dengan tampilan kalender, ringkasan, daftar jadwal per tanggal, pencarian, filter status/prodi/rentang tanggal, serta aksi tambah, ubah, dan batalkan jadwal untuk admin. Referensi: `src/app/(root)/(app)/dashboard/schedule/page.tsx`, `src/modules/schedules/`.

3. **Penyesuaian model data jadwal.**
Jadwal disimpan per tanggal spesifik, bukan hari berulang. Perubahan ini tercermin pada schema, seed, dan migrasi database. Referensi: `src/db/schema.ts`, `src/db/seed.ts`, `drizzle/0001_jadwal_tanggal_add.sql`, `drizzle/0002_jadwal_tanggal_final.sql`.

4. **Dokumentasi aturan jadwal.**
Model data, batas modul, dan keputusan proyek diperbarui untuk mencatat penggunaan tanggal spesifik serta validasi bentrok ruangan dan dosen. Referensi: `docs/DATA_MODEL.md`, `docs/MODULES.md`, `docs/OPEN_QUESTIONS.md`.

5. **Pengujian end-to-end jadwal.**
Skenario pengujian untuk kalender, ringkasan, pencarian dan filter, pembuatan jadwal, penolakan bentrok, tampilan per tanggal, perubahan, pembatalan, dan pembatasan akses non-admin tersedia. Referensi: `tests/schedule.e2e.ts`, `docs/E2E.md`.

6. **Skrip reset database.**
Perintah reset database tersedia untuk mengembalikan skema dan data awal setelah migrasi serta seed. Referensi: `src/db/reset.ts`, `package.json`.

7. **Sistem dokumentasi laporan mingguan.**
Panduan pembuatan laporan dan laporan Week 01 tersedia sebagai dasar pelaporan progres yang dibuat sesuai permintaan. Referensi: `docs/reports/README.md`, `docs/reports/week-01.md`.

## 4. Kesimpulan

Week 02 menghasilkan fitur kelola jadwal kuliah beserta penyesuaian model data, pengujian, dan dokumentasi pendukungnya. Penyeragaman route pengguna, skrip reset database, serta sistem pelaporan mingguan.
