# Implementation Plan

**Task:** Implementasi FR-8 sampai FR-13 untuk dosen: jadwal mengajar memakai halaman schedule yang ada, status tampilan `Selesai`, serta modul materi pembelajaran dengan URL dan upload Vercel Blob.
**Status:** `DONE`
**Created:** `2026-12-02`
**Updated:** `2026-12-02`

## 1. Discovery

- [x] `AGENTS.md` dan dokumentasi relevan dibaca.
- [x] Arsitektur dan konvensi proyek diperiksa.
- [x] Codebase dan reusable patterns diperiksa.
- [x] API / data contracts diperiksa jika relevan.

**Findings:**
- Relevant files:
  - `AGENTS.md`
  - `docs/TEMPLATE.PLAN.md`
  - `docs/ARCHITECTURE.md`
  - `docs/MODULES.md`
  - `docs/DATA_MODEL.md`
  - `docs/OPEN_QUESTIONS.md`
  - `docs/E2E.md`
  - `docs/01-functional-requirements/dosen/FR-8-MELIHAT-JADWAL-MENGAJAR.md`
  - `docs/01-functional-requirements/dosen/FR-9-MELIHAT-DAFTAR-MATERI-PEMBELAJARAN.md`
  - `docs/01-functional-requirements/dosen/FR-10-MELIHAT-DETAIL-MATERI-PEMBELAJARAN.md`
  - `docs/01-functional-requirements/dosen/FR-11-MENAMBAHKAN-MATERI-PEMBELAJARAN.md`
  - `docs/01-functional-requirements/dosen/FR-12-MENGUBAH-MATERI-PEMBELAJARAN.md`
  - `docs/01-functional-requirements/dosen/FR-13-MENGHAPUS-MATERI-PEMBELAJARAN.md`
  - `screen/ui-lecturer-schedule.html`
  - `screen/ui-lecturer-materials.html`
  - `src/db/schema.ts`
  - `src/db/seed.ts`
  - `src/app/(root)/(app)/dashboard/schedule/page.tsx`
  - `src/modules/schedules/types.ts`
  - `src/modules/schedules/search-params.ts`
  - `src/modules/schedules/filter-schedules.ts`
  - `src/modules/schedules/repository.ts`
  - `src/modules/schedules/service.ts`
  - `src/modules/schedules/actions.ts`
  - `src/modules/schedules/components/schedules-page.tsx`
  - `src/modules/schedules/components/schedule-calendar.tsx`
  - `src/modules/schedules/components/schedule-filter-drawer.tsx`
  - `src/modules/schedules/components/schedule-actions.tsx`
  - `src/modules/dashboard/components/bottom-nav-bar.tsx`
  - `src/modules/dashboard/lecturer/lecturer-dashboard.tsx`
  - `src/modules/users/repository.ts`
  - `src/modules/users/types.ts`
  - `tests/schedule.e2e.ts`
  - `tests/profile.e2e.ts`
  - `package.json`
  - `next.config.ts`
- Current behavior:
  - `/dashboard/schedule` sudah tersedia untuk admin, dosen, dan mahasiswa melalui `SchedulesPage`.
  - Dosen hanya menerima jadwal `aktif` miliknya melalui `listSchedules(actor)`.
  - `SchedulesPage` masih memakai judul “Kelola Jadwal” dan ringkasan `aktif`/`dibatalkan`.
  - Status “Selesai” belum ada; `ScheduleStatus` hanya `aktif | dibatalkan`.
  - Modul `materials` dan route `/dashboard/materials` belum ada.
  - Bottom nav dosen masih menautkan `/dashboard/materi`; link perlu diubah ke `/dashboard/materials`.
  - `lecturer-dashboard.tsx` masih placeholder dan bukan bagian FR-8..FR-13.
- Dependencies:
  - `schedules`, `users`, `dashboard`, `auth`.
  - Drizzle ORM dan Neon PostgreSQL.
  - `@tanstack/react-form`, `zod`, `date-fns`, `nuqs`, komponen shadcn existing.
  - `@vercel/blob` belum terpasang.
- Limitations:
  - Tidak ada kolom/enum `selesai`; status ini harus diturunkan dari tanggal dan jam selesai.
  - Upload server action dibatasi body request; Vercel membatasi sekitar 4.5MB.
  - File lebih besar dari 4MB harus memakai URL.
  - Mode Pekan/Kalender untuk Admin/Dosen/Mahasiswa ditunda.
  - E2E upload membutuhkan `BLOB_READ_WRITE_TOKEN`; tanpa token skenario upload di-skip.
  - Ada 27 file staged baseline yang tidak terkait plan ini dan tidak boleh diubah.

## 2. Task Understanding

- **Problem:**
  - Dosen belum memiliki tampilan jadwal berlabel “Jadwal Mengajar”.
  - Jadwal aktif yang sudah lewat belum dibedakan dari jadwal yang masih berlangsung.
  - Dosen belum memiliki modul untuk melihat, menambah, mengubah, menghapus, dan membuka materi pembelajaran.
- **Expected Outcome:**
  - Dosen melihat jadwal miliknya pada halaman schedule yang ada, tanpa aksi admin.
  - Jadwal aktif yang sudah lewat tampil sebagai `Selesai`; filter status mendukung `selesai`.
  - Dosen dapat mengelola materi miliknya dengan URL atau upload file.
  - File upload tersimpan di Vercel Blob dan URL-nya disimpan di `materi.file_url`.
  - Ownership dan role divalidasi di server.
- **Behavior Changes:**
  - Judul halaman schedule untuk dosen menjadi “Jadwal Mengajar”.
  - Ringkasan bulan menampilkan `Aktif`, `Selesai`, dan `Dibatalkan`.
  - Filter status memiliki opsi `Selesai`.
  - Tombol “Batalkan” tidak muncul untuk jadwal berstatus tampilan `Selesai`.
  - Bottom nav “Materi” membuka halaman materi dosen.
  - Form materi menerima URL atau file maksimal 4MB.
- **Out of Scope:**
  - Mode Pekan/Kalender dan refactor kalender.
  - Perubahan schema atau migrasi database.
  - Dashboard dosen placeholder.
  - Client upload `handleUpload`.
  - File upload lebih dari 4MB.
  - Perubahan 27 file staged baseline.
  - Pagination, notifikasi, absensi, dan ekspor.

## 3. Technical Approach

- **Selected Approach:**
  - Jadwal memakai halaman schedule existing; status `Selesai` dihitung sebagai status tampilan, bukan status database.
  - Materi dibuat sebagai modul baru yang mengikuti pola `schedules`/`users`.
  - Upload memakai server action `@vercel/blob` `put` dengan validasi tipe/ukuran dan fallback URL.
- **Architecture:**
  - `src/modules/schedules/types.ts`: tambah `ScheduleDisplayStatus`, perluas filter status.
  - `src/modules/schedules/filter-schedules.ts`: helper status tampilan, filter, ringkasan bulan, dan dot kalender.
  - `src/modules/schedules/components/`: judul role-aware, badge `Selesai`, filter, dan aksi.
  - `src/modules/materials/types.ts`: kontrak data materi.
  - `src/modules/materials/schema.ts`: validasi Zod.
  - `src/modules/materials/repository.ts`: query database.
  - `src/modules/materials/service.ts`: aturan bisnis dan ownership.
  - `src/modules/materials/actions.ts`: server action.
  - `src/modules/materials/components/`: halaman, detail drawer, form drawer, helper file.
  - `src/app/(root)/(app)/dashboard/materials/page.tsx`: route dosen.
- **Data Flow:**
  - Jadwal baca: page -> `listSchedules(actor)` -> `SchedulesPage` -> helper status -> kalender/card.
  - Materi baca: page -> `requireRole(["dosen"])` -> profil dosen -> repository -> `MaterialsPage`.
  - Materi tulis: form -> server action -> Zod + ownership -> upload/URL -> repository -> `revalidatePath`.
  - Upload: `FormData` -> validasi file -> `put` -> URL -> simpan `fileUrl`.
- **Database / API:**
  - Tanpa migrasi.
  - `materi` sudah memiliki `createdAt` dan `updatedAt`.
  - Query materi memakai `materi.idDosen` dan `mata_kuliah.idDosen` untuk ownership.
  - Materi diurutkan `updatedAt desc`.
  - Upload memakai pathname `materials/{idDosen}/{uuid}-{nama-file}`.
- **UI / State:**
  - Search/filter materi memakai state lokal; tidak perlu nuqs.
  - Form materi memakai TanStack Form + Zod untuk field teks; file input native.
  - Reuse `Drawer`, `Dialog`, `Badge`, `Textarea`, `Toaster`, dan komponen existing.
  - Layout tetap `max-w-[640px]`.
- **Security:**
  - `requireRole(["dosen"])` di page dan setiap action.
  - Materi hanya bisa diubah/dihapus jika `idDosen` cocok.
  - Mata kuliah yang dipilih harus milik dosen.
  - URL wajib `http`/`https`.
  - File wajib lolos allowlist MIME/ekstensi dan maksimal 4MB.
  - Dosen lain dan mahasiswa tidak boleh mengakses data dosen.

## 4. Scope & Constraints

**In Scope:**
- Derived status `Selesai` dan filter status baru.
- Tampilan jadwal dosen memakai halaman schedule existing.
- Modul materi lengkap: types, schema, repository, service, actions, komponen, route.
- Upload Vercel Blob dan validasi file.
- E2E jadwal dosen, status selesai, dan CRUD materi.
- Update `docs/E2E.md`.

**Out of Scope:**
- Migrasi atau enum baru.
- Mode Pekan/Kalender.
- Client upload dan file lebih dari 4MB.
- Perubahan dashboard dosen placeholder.
- Refactor modul lain.
- Pagination, notifikasi, absensi, dan ekspor.
- Perubahan file staged baseline.

**Constraints:**
- Default Server Component; `"use client"` hanya pada komponen interaktif.
- Mutasi data lewat server action.
- Akses database hanya lewat repository modul.
- `max-w-[640px]` dan komponen existing harus dipertahankan.
- Identifier kode bahasa Inggris; copy UI dan dokumen bahasa Indonesia.
- Tanpa komentar kecuali keputusan non-obvious.
- Jangan commit `.env.local` atau token.
- Validasi server wajib meskipun klien memakai Zod.

## 5. Implementation Phases

### Phase 1 — Derived status `Selesai` dan tampilan jadwal dosen

**Objective:** Jadwal dosen tampil sebagai “Jadwal Mengajar”; jadwal aktif yang sudah lewat tampil `Selesai`.

**Files:**
- MODIFY: `src/modules/schedules/types.ts`
- MODIFY: `src/modules/schedules/search-params.ts`
- MODIFY: `src/modules/schedules/filter-schedules.ts`
- MODIFY: `src/modules/schedules/components/schedules-page.tsx`
- MODIFY: `src/modules/schedules/components/schedule-calendar.tsx`
- MODIFY: `src/modules/schedules/components/schedule-filter-drawer.tsx`
- MODIFY: `src/modules/schedules/components/schedule-actions.tsx`
- MODIFY: `src/app/(root)/(app)/dashboard/schedule/page.tsx`

**Tasks:**
- [ ] Tambah `ScheduleDisplayStatus = ScheduleStatus | "selesai"`.
- [ ] Perluas `ScheduleFilters["status"]` menjadi `ScheduleDisplayStatus | "all"`.
- [ ] Tambah helper `scheduleDisplayStatus(item, now)`:
  - `dibatalkan` selalu `dibatalkan`.
  - Tanggal lebih kecil dari hari ini -> `selesai`.
  - Tanggal sama dengan hari ini dan `jamSelesai <= sekarang` -> `selesai`.
  - Selain itu -> `aktif`.
- [ ] Update `filterSchedules` agar membandingkan status tampilan, bukan `item.status`.
- [ ] Update pencarian agar mencakup label status tampilan.
- [ ] Update `monthSummary` menjadi `total`, `active`, `completed`, dan `cancelled`.
- [ ] Tambah opsi filter “Selesai” di `schedule-filter-drawer.tsx`.
- [ ] Update dot kalender dengan prioritas `aktif > selesai > dibatalkan`; tambah legenda `Selesai`.
- [ ] Tambah badge `Selesai` pada card jadwal.
- [ ] Sembunyikan tombol “Batalkan” untuk jadwal berstatus tampilan `Selesai`.
- [ ] Tambah props judul/deskripsi role-aware pada `SchedulesPage`.
- [ ] Kirim judul “Jadwal Mengajar” dan deskripsi dosen dari route.
- [ ] Pertahankan `canManage={user.role === "admin"}`.

**Dependencies:** Tidak ada.

**Validation:**
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Manual admin dan dosen pada `/dashboard/schedule`.
- [ ] Manual filter `aktif`, `selesai`, dan `dibatalkan`.
- [ ] E2E status ditambahkan di Phase 5.

**Completion Criteria:** Dosen melihat jadwal miliknya; jadwal lampau berstatus tampilan `Selesai`; filter `selesai` bekerja.

### Phase 2 — Data layer materi

**Objective:** Modul materi memiliki kontrak baca/tulis, ownership, dan validasi server.

**Files:**
- CREATE: `src/modules/materials/types.ts`
- CREATE: `src/modules/materials/schema.ts`
- CREATE: `src/modules/materials/repository.ts`
- CREATE: `src/modules/materials/service.ts`
- CREATE: `src/modules/materials/actions.ts`

**Tasks:**
- [ ] Definisikan `MaterialListItem`, `CourseOption`, input create/update, error, dan result.
- [ ] Buat schema Zod:
  - `judul`: wajib, trim, maksimal 150 karakter.
  - `deskripsi`: opsional, maksimal 2000 karakter.
  - `mataKuliahId`: bilangan bulat positif.
  - `fileUrl`: URL `http`/`https`.
- [ ] Repository:
  - `listMaterialsForLecturer(idDosen)`
  - `listCoursesForLecturer(idDosen)`
  - `findMaterialForLecturer(id, idDosen)`
  - `findCourseForLecturer(id, idDosen)`
  - `insertMaterial`
  - `updateMaterial`
  - `deleteMaterial`
- [ ] Service memvalidasi course ownership, material ownership, dan URL.
- [ ] Actions `createMaterial`, `updateMaterial`, dan `deleteMaterial`.
- [ ] Setiap action memakai `requireRole(["dosen"])`.
- [ ] Ambil `idDosen` dari profil user, bukan input klien.
- [ ] Revalidate `/dashboard/materials` setelah mutasi.

**Dependencies:** Schema `materi` dan pola module existing.

**Validation:**
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Review query ownership.
- [ ] Cek tidak ada SQL di komponen.

**Completion Criteria:** Dosen hanya dapat membaca/menulis materi dan mata kuliah miliknya.

### Phase 3 — UI materi

**Objective:** Dosen dapat melihat daftar, detail, tambah, ubah, dan hapus materi.

**Files:**
- CREATE: `src/app/(root)/(app)/dashboard/materials/page.tsx`
- CREATE: `src/modules/materials/components/materials-page.tsx`
- CREATE: `src/modules/materials/components/material-detail-drawer.tsx`
- CREATE: `src/modules/materials/components/material-form-drawer.tsx`
- CREATE: `src/modules/materials/components/material-file.tsx`
- MODIFY: `src/modules/dashboard/components/bottom-nav-bar.tsx`

**Tasks:**
- [ ] Ubah link bottom nav dosen dari `/dashboard/materi` menjadi `/dashboard/materials`.
- [ ] Route dosen memakai `DashboardShell`, metadata, dan data awal dari repository.
- [ ] Halaman daftar memiliki search, filter mata kuliah, card materi, empty state, dan tombol tambah.
- [ ] Detail drawer menampilkan judul, mata kuliah, deskripsi, tanggal update, tombol buka file, ubah, dan hapus.
- [ ] Form drawer mendukung mode create/update.
- [ ] Field form: judul, mata kuliah, deskripsi, URL, dan file opsional.
- [ ] Jika file dipilih, file menang dan URL diabaikan.
- [ ] Jika tidak ada file, URL wajib diisi.
- [ ] Tambah dialog konfirmasi hapus dan toast.
- [ ] Tampilkan ikon file berdasarkan ekstensi memakai asset existing.
- [ ] Link file memakai `target="_blank"` dan `rel="noopener noreferrer"`.

**Dependencies:** Phase 2.

**Validation:**
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Manual create URL, detail, edit, delete, dan empty state.
- [ ] Cek layout 640px.
- [ ] Cek akses mahasiswa ditolak.

**Completion Criteria:** Semua alur FR-9..FR-13 berfungsi untuk dosen.

### Phase 4 — Upload Vercel Blob

**Objective:** Form materi dapat mengunggah file maksimal 4MB dan menyimpan URL hasil upload.

**Files:**
- MODIFY: `package.json`
- MODIFY: `package-lock.json`
- MODIFY: `next.config.ts`
- MODIFY: `src/modules/materials/actions.ts`
- MODIFY: `src/modules/materials/service.ts`
- MODIFY: `src/modules/materials/types.ts`
- MODIFY lokal, tidak commit: `.env.local`
- MODIFY jika tersedia: `.env.example`

**Tasks:**
- [ ] Tambah dependency `@vercel/blob`.
- [ ] Tambah `experimental.serverActions.bodySizeLimit: "4.5mb"` tanpa menghapus konfigurasi existing.
- [ ] Validasi file:
  - Maksimal 4MB.
  - Allowlist MIME/ekstensi: PDF, PPT/PPTX, DOC/DOCX, dan MP4 kecil.
  - Nama file disanitasi.
- [ ] Upload memakai `put`:
  - Pathname `materials/{idDosen}/{uuid}-{nama-file}`.
  - `access: "public"`.
  - `addRandomSuffix`.
  - `contentType`.
- [ ] Jika upload gagal, kembalikan error yang bisa ditampilkan form.
- [ ] Saat update/hapus, hapus blob lama secara best-effort jika URL berasal dari Vercel Blob.
- [ ] Dokumentasikan `BLOB_READ_WRITE_TOKEN`.
- [ ] Jangan commit token.

**Dependencies:** Phase 2 dan 3.

**Validation:**
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Manual upload file kecil.
- [ ] Manual create dengan URL.
- [ ] Manual tolak file lebih dari 4MB.
- [ ] Manual tolak tipe file yang tidak diizinkan.
- [ ] Cek file dapat dibuka dari detail.

**Completion Criteria:** Upload file kecil berhasil; URL eksternal tetap didukung; file besar ditolak dengan pesan jelas.

### Phase 5 — E2E dan dokumentasi

**Objective:** Alur dosen terlindungi oleh test dan dokumentasi.

**Files:**
- MODIFY: `tests/schedule.e2e.ts`
- CREATE: `tests/materials.e2e.ts`
- MODIFY: `docs/E2E.md`

**Tasks:**
- [ ] Tambah test dosen di `schedule.e2e.ts`:
  - Login `budi.santoso@studentconnect.local` / `dosen12345`.
  - Buka `/dashboard/schedule`.
  - Expect judul “Jadwal Mengajar”.
  - Hanya jadwal milik dosen.
  - Tidak ada “Tambah Jadwal”, “Ubah”, atau “Batalkan”.
- [ ] Tambah test status `Selesai`:
  - Ubah jadwal B201 ke hari ini `00:00-00:01`.
  - Expect badge `Selesai`.
  - Filter `selesai` menampilkan jadwal.
  - Filter `aktif` menyembunyikan jadwal.
  - Restore jadwal di `finally`.
- [ ] Buat `materials.e2e.ts`:
  - Dosen melihat materi seed.
  - Buka detail.
  - Create materi dengan URL.
  - Edit materi.
  - Delete materi.
  - Mahasiswa tidak bisa membuka `/dashboard/materials`.
  - Upload test di-skip jika `BLOB_READ_WRITE_TOKEN` kosong.
  - Cleanup `E2E Materi %`.
- [ ] Update `docs/E2E.md` untuk FR-8..FR-13.
- [ ] Perbaiki typo `tests/shedules.e2e.ts` menjadi `tests/schedule.e2e.ts`.

**Dependencies:** Phase 1 sampai 4.

**Validation:**
- [ ] `npm run test:e2e -- tests/schedule.e2e.ts`
- [ ] `npm run test:e2e -- tests/materials.e2e.ts`
- [ ] `npm run lint`
- [ ] `npm run build`

**Completion Criteria:** Test baru lulus; dokumentasi E2E akurat.

## 6. File Map

| File | Action | Purpose | Phase |
|---|---|---|---|
| `src/modules/schedules/types.ts` | MODIFY | Status tampilan dan filter | 1 |
| `src/modules/schedules/search-params.ts` | MODIFY | Parser filter `selesai` | 1 |
| `src/modules/schedules/filter-schedules.ts` | MODIFY | Helper derived status, filter, summary, dot | 1 |
| `src/modules/schedules/components/schedules-page.tsx` | MODIFY | Judul role-aware dan ringkasan | 1 |
| `src/modules/schedules/components/schedule-calendar.tsx` | MODIFY | Badge, legenda, dan dot `Selesai` | 1 |
| `src/modules/schedules/components/schedule-filter-drawer.tsx` | MODIFY | Opsi filter `Selesai` | 1 |
| `src/modules/schedules/components/schedule-actions.tsx` | MODIFY | Sembunyikan “Batalkan” untuk selesai | 1 |
| `src/app/(root)/(app)/dashboard/schedule/page.tsx` | MODIFY | Kirim konteks role/judul | 1 |
| `src/modules/materials/types.ts` | CREATE | Kontrak materi | 2 |
| `src/modules/materials/schema.ts` | CREATE | Validasi Zod materi | 2 |
| `src/modules/materials/repository.ts` | CREATE | Query materi dan course | 2 |
| `src/modules/materials/service.ts` | CREATE | Ownership dan aturan bisnis | 2 |
| `src/modules/materials/actions.ts` | CREATE | Server action materi | 2 |
| `src/app/(root)/(app)/dashboard/materials/page.tsx` | CREATE | Route materi dosen | 3 |
| `src/modules/dashboard/components/bottom-nav-bar.tsx` | MODIFY | Link nav dosen ke `/dashboard/materials` | 3 |
| `src/modules/materials/components/materials-page.tsx` | CREATE | Daftar dan filter materi | 3 |
| `src/modules/materials/components/material-detail-drawer.tsx` | CREATE | Detail materi | 3 |
| `src/modules/materials/components/material-form-drawer.tsx` | CREATE | Form tambah/ubah | 3 |
| `src/modules/materials/components/material-file.tsx` | CREATE | Ikon dan label file | 3 |
| `package.json` | MODIFY | Dependency `@vercel/blob` | 4 |
| `package-lock.json` | MODIFY | Lockfile | 4 |
| `next.config.ts` | MODIFY | Body size limit upload | 4 |
| `.env.local` | MODIFY, tidak commit | Token Blob | 4 |
| `.env.example` | MODIFY jika ada | Dokumentasi env | 4 |
| `tests/schedule.e2e.ts` | MODIFY | Dosen dan status `Selesai` | 5 |
| `tests/materials.e2e.ts` | CREATE | CRUD materi dan authorization | 5 |
| `docs/E2E.md` | MODIFY | Matriks test FR-8..FR-13 | 5 |
| `docs/00-plan/m5-lecturer-materials-schedule.md` | CREATE | Plan ini | 0 |

## 7. Risks & Validation

| Risk / Edge Case | Impact | Mitigation |
|---|---|---|
| File 4MB + multipart melebihi limit | Upload gagal | File maksimal 4MB; body limit `4.5mb`; pesan error jelas |
| Vercel hard limit 4.5MB | File besar tidak bisa | Gunakan URL untuk file besar |
| `BLOB_READ_WRITE_TOKEN` kosong | Upload gagal | URL tetap bisa; pesan konfigurasi; E2E upload di-skip |
| E2E upload butuh network | Test tidak deterministik | Test upload conditional skip; test utama memakai URL |
| Dosen mengubah materi dosen lain | Kebocoran data | Filter `idDosen` di repository, service, dan action |
| URL berbahaya | XSS atau redirect | Validasi `http`/`https`; render sebagai link `noopener` |
| Blob lama yatim | Biaya storage | Best-effort `del` saat update/hapus |
| Status selesai beda zona waktu | Badge salah | Bandingkan tanggal lokal dan string `HH:mm` secara konsisten |
| E2E B201 mengubah data seed | Test lain gagal | Test status di file yang sama dan restore di `finally` |
| File staged baseline tercampur | Perubahan tidak terkait | Jangan sentuh; commit terpisah |
| Dosen tanpa mata kuliah | Form tidak bisa membuat materi | Tampilkan empty state dan nonaktifkan tombol tambah |

**Required Checks:**
- [ ] Typecheck
- [ ] Lint
- [ ] Tests
- [ ] Build
- [ ] Runtime / UI behavior
- [ ] Security / authorization
- [ ] Upload validation dan ukuran file

## 8. Definition of Done

- [ ] Semua phase selesai.
- [ ] Dosen melihat “Jadwal Mengajar” dengan status `Selesai`.
- [ ] Filter `selesai` bekerja.
- [ ] CRUD materi berfungsi dengan URL dan upload.
- [ ] Ownership dan role divalidasi server.
- [ ] E2E baru lulus atau upload di-skip karena token.
- [ ] `npm run lint` dan `npm run build` lulus.
- [ ] `docs/E2E.md` diperbarui.
- [ ] Tidak ada perubahan di luar scope.
- [ ] Dokumentasi dan plan diperbarui sesuai hasil implementasi.

## 9. Execution Log

| Phase | Status | Actual Changes | Validation |
|---|---|---|---|
| 1 | DONE | Derived status `selesai`, filter, ringkasan, badge/dot, judul dosen | `tests/schedule.e2e.ts` 10/10 |
| 2 | DONE | Modul `materials` + migrasi `0003_third_stellaris.sql` menghapus `materi.id_dosen`; kepemilikan via `mata_kuliah.id_dosen` | `db:generate`, `db:migrate`, `tsc` |
| 3 | DONE | Route `/dashboard/materials`, form materi tanpa pemilih mata kuliah (course aktif read-only), bottom nav | `npm run build` |
| 4 | DONE | `@vercel/blob` + `serverActions.bodySizeLimit: 4.5mb` | build/typecheck |
| 5 | DONE | `tests/materials.e2e.ts` + `docs/E2E.md` diperbarui | `materials.e2e.ts` 4/4, `schedule.e2e.ts` 10/10 |

**Deviations:** Revisi pasca-implementasi: hapus `materi.id_dosen`, jadikan `mata_kuliah.id_dosen` sumber kepemilikan; form tambah/ubah materi tidak punya pemilih mata kuliah, target dari filter mata kuliah aktif. Store Blob dipakai private; file diakses lewat route `/api/materials/[materiId]/file` yang memeriksa session dan kepemilikan, bukan URL Blob langsung.

## 10. Final Report

- **Summary:** -
- **Files Changed:** -
- **Validation:** -
- **Limitations:** -
- **Remaining Work:** -
- **Commit:** -
