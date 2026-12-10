# Project Progress Report — Week 04

## 1. Informasi Report

| Informasi | Keterangan |
| --- | --- |
| Minggu | Week 04 |
| Periode | 5 Desember – 11 Desember 2026 |
| Fokus Pengerjaan | Penyelesaian tampilan jadwal dan materi untuk mahasiswa, dashboard berbasis data, data master production, serta pengujian seluruh Functional Requirement. |

## 2. Ringkasan Pengerjaan

Pada periode ini, proyek StudentConnect menyelesaikan pengalaman mahasiswa untuk melihat jadwal kuliah dan materi pembelajaran sesuai kurikulum program studinya. Dashboard mahasiswa dan dosen kini menampilkan data aktual, ditambah data master production, kolom semester pada kurikulum, dan suite pengujian yang mencakup seluruh Functional Requirement.

## 3. Hasil Pengerjaan

1. **Halaman jadwal mahasiswa.**
Halaman `/dashboard/schedule` untuk mahasiswa menyediakan kalender bulan, tampilan minggu, daftar jadwal per hari, pencarian, filter hari dan dosen, serta ringkasan jumlah kelas dan SKS. Jadwal yang dibatalkan tidak ditampilkan. Referensi: `src/modules/schedules/components/student-schedule/`, `src/modules/schedules/hooks/use-student-schedule.ts`, `src/app/(root)/(app)/dashboard/schedule/page.tsx`.

2. **Halaman materi mahasiswa.**
Mahasiswa melihat materi secara read-only sesuai kurikulum program studinya, dengan rak mata kuliah, filter mata kuliah, pencarian, dan detail materi. Akses materi di luar kurikulum ditolak di server. Referensi: `src/modules/materials/components/student-materials/`, `src/modules/materials/hooks/use-student-materials.ts`, `src/app/(root)/(app)/dashboard/materials/page.tsx`.

3. **Dashboard mahasiswa dan dosen berbasis data.**
Dashboard menampilkan kelas berikutnya, jadwal beberapa hari ke depan, rak materi kuliah, dan materi terbaru sesuai peran pengguna. Referensi: `src/modules/dashboard/student/student-dashboard.tsx`, `src/modules/dashboard/student/student-schedule-section.tsx`, `src/modules/dashboard/student/student-materials-section.tsx`, `src/modules/dashboard/lecturer/lecturer-dashboard.tsx`, `src/app/(root)/(app)/dashboard/page.tsx`.

4. **Data master production.**
Perintah `npm run db:seed:master` mengisi admin, 5 program studi, 6 dosen, 10 mahasiswa, 30 mata kuliah, dan kurikulum 2026/2027 secara idempoten. Referensi: `src/db/seed.masterdata.ts`, `package.json`, `.env.example`.

5. **Semester pada kurikulum.**
Model kurikulum menyimpan semester rekomendasi mata kuliah melalui migrasi baru. Referensi: `drizzle/0004_redundant_lockjaw.sql`, `src/db/schema.ts`, `docs/DATA_MODEL.md`.

6. **Pengujian Functional Requirement.**
Suite `tests/functional-requirements.e2e.ts` menguji FR-1 sampai FR-23 dalam satu berkas, termasuk login tiga peran, jadwal, materi, dan pengguna. Referensi: `tests/functional-requirements.e2e.ts`, `docs/E2E.md`.

7. **Prototype layar mahasiswa.**
Prototype antarmuka jadwal mahasiswa, materi mahasiswa, dan dashboard mahasiswa tersedia sebagai acuan tampilan. Referensi: `screen/ui-student-schedule.html`, `screen/ui-student-materials.html`, `screen/ui-dashboard-student.html`.

## 4. Kesimpulan

Week 04 menghasilkan tampilan jadwal dan materi untuk mahasiswa, dashboard berbasis data aktual, data master production, penyempurnaan model kurikulum, dan pengujian seluruh Functional Requirement. Hasil ini melengkapi alur mahasiswa dan dosen yang telah dibangun pada periode sebelumnya.
