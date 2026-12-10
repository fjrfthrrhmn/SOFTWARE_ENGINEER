# Project Progress Report — Week 03

## 1. Informasi Report

| Informasi | Keterangan |
| --- | --- |
| Minggu | Week 03 |
| Periode | 28 November – 4 Desember 2026 |
| Fokus Pengerjaan | Penyelesaian fitur dosen untuk jadwal mengajar dan materi pembelajaran, halaman profil pengguna, penyempurnaan dashboard admin, serta pengujian end-to-end dan dokumentasi. |

## 2. Ringkasan Pengerjaan

Pada periode ini, proyek StudentConnect menyelesaikan kebutuhan dosen untuk melihat jadwal mengajar dan mengelola materi pembelajaran, termasuk upload file ke Vercel Blob private. Halaman profil pengguna, penyempurnaan dashboard admin, penyesuaian model data materi, pengujian end-to-end, dan dokumentasi pendukung juga dihasilkan.

## 3. Hasil Pengerjaan

1. **Modul materi pembelajaran dosen.**
Halaman `/dashboard/materials` menyediakan daftar materi berdasarkan mata kuliah, detail materi, serta operasi tambah, ubah, dan hapus untuk dosen pengampu. Referensi: `src/app/(root)/(app)/dashboard/materials/page.tsx`, `src/modules/materials/`.

2. **Upload materi ke Vercel Blob private.**
Form materi menerima URL atau file maksimal 4MB. File disimpan pada Vercel Blob private dan diakses melalui route `/api/materials/[materiId]/file` yang memeriksa session dan kepemilikan sebelum mengalirkan file. Referensi: `src/modules/materials/service.ts`, `src/app/api/materials/[materiId]/file/route.ts`, `next.config.ts`.

3. **Halaman profil pengguna.**
Halaman `/dashboard/profile` menampilkan identitas dan data akademik pengguna, pengaturan tema, serta aksi keluar akun. Halaman dapat dibuka dari menu profil pada header dashboard. Referensi: `src/app/(root)/(app)/dashboard/profile/page.tsx`, `src/modules/profile/`, `src/modules/dashboard/components/dashboard-header.tsx`.

4. **Penyempurnaan dashboard admin.**
Ringkasan dashboard admin menampilkan jumlah pengguna dari database, tautan ke daftar pengguna sesuai peran, serta aksi cepat untuk membuka form tambah pengguna dan tambah jadwal. Referensi: `src/modules/dashboard/admin/`, `src/modules/users/repository.ts`, `src/modules/users/components/user-form-drawer.tsx`.

5. **Prototype pendukung.**
Prototype antarmuka jadwal dosen, materi dosen, dan profil pengguna tersedia sebagai acuan tampilan. Referensi: `screen/ui-lecturer-schedule.html`, `screen/ui-lecturer-materials.html`, `screen/ui-dashboard-admin-profile.html`.

6. **Pengujian end-to-end.**
Skenario pengujian profil pengguna, jadwal dosen, dan materi dosen tersedia. Hasil verifikasi: `tests/profile.e2e.ts` 2/2, `tests/schedule.e2e.ts` 10/10, dan `tests/materials.e2e.ts` 4/4 termasuk akses file private. Referensi: `tests/profile.e2e.ts`, `tests/schedule.e2e.ts`, `tests/materials.e2e.ts`, `docs/E2E.md`.

7. **Dokumentasi implementasi.**
Rencana implementasi M5, arsitektur, batas modul, model data, dan dokumentasi E2E diperbarui sesuai hasil implementasi jadwal dosen serta materi private. Referensi: `docs/00-plan/m5-lecturer-materials-schedule.md`, `docs/ARCHITECTURE.md`, `docs/MODULES.md`, `docs/DATA_MODEL.md`, `docs/E2E.md`.

## 4. Kesimpulan

Week 03 menghasilkan penyelesaian fitur dosen untuk jadwal mengajar dan materi pembelajaran, termasuk penyimpanan file private yang aksesnya divalidasi di server. Halaman profil pengguna, penyempurnaan dashboard admin, pengujian end-to-end, dan dokumentasi pendukung turut melengkapi hasil periode ini.
