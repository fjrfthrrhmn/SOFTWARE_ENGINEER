# Implementation Plan

**Task:** Implementasi prototype `Kelola Jadwal` ke dalam aplikasi Next.js: kalender bulan penuh dengan ringkasan dan dot jadwal, toolbar pencarian/filter/status/prodi/rentang tanggal, shortcut tanggal, daftar jadwal per hari berupa card, drawer form tambah/ubah dengan dosen otomatis, validasi bentrok ruangan/dosen, serta pembatalan jadwal lewat soft delete.
**Status:** `COMPLETE`
**Created:** `2026-11-22`
**Updated:** `2026-11-22`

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
  - `docs/01-functional-requirements/admin/FR-20-MELIHAT-JADWAL-KULIAH.md`
  - `docs/01-functional-requirements/admin/FR-21-MENAMBAH-JADWAL-KULIAH.md`
  - `docs/01-functional-requirements/admin/FR-22-MENGUBAH-JADWAL-KULIAH.md`
  - `docs/01-functional-requirements/admin/FR-23-MENGHAPUS-JADWAL-KULIAH.md`
  - `docs/00-plan/m3-crud-users.md`
  - `screen/ui-dashboard-schedule.html`
  - `src/db/schema.ts`
  - `src/db/index.ts`
  - `src/db/seed.ts`
  - `src/lib/auth.ts`
  - `src/app/layout.tsx`
  - `src/app/(root)/(app)/dashboard/users/page.tsx`
  - `src/app/(root)/(app)/dashboard/users/loading.tsx`
  - `src/modules/dashboard/components/dashboard-shell.tsx`
  - `src/modules/dashboard/components/bottom-nav-bar.tsx`
  - `src/modules/users/repository.ts`
  - `src/modules/users/types.ts`
  - `src/modules/users/components/user-form-drawer.tsx`
  - `src/modules/users/components/users-page.tsx`
  - `src/shared/components/ui/drawer.tsx`
  - `src/shared/components/ui/dialog.tsx`
  - `src/shared/components/ui/toast.tsx`
  - `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
  - `node_modules/next/dist/docs/01-app/02-guides/server-actions.md`
  - `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/revalidatePath.md`
- Current behavior:
  - `screen/ui-dashboard-schedule.html` sudah berisi prototype statis lengkap dengan kalender, filter, shortcut, card harian, dan drawer; belum terhubung dengan database/server action.
  - `src/modules/schedules/` belum ada; `bottom-nav-bar.tsx:29,33,38` sudah menautkan `/dashboard/jadwal`, tetapi route tersebut belum ada.
  - `src/db/schema.ts:117-128` menyimpan jadwal sebagai `hari` integer 1-6, bukan tanggal konkret; prototype memakai input tanggal.
  - `src/db/seed.ts:123-129` sudah menyiapkan satu jadwal aktif Senin 08:00-10:30 di B201.
  - Pola CRUD matang tersedia di modul `users`: `nuqs`, drawer form TanStack Form + Zod, server action, service, repository, toast, dan dialog konfirmasi.
  - `NuqsAdapter` sudah dipasang di root layout dari phase users.
- Dependencies:
  - Modul `auth`, `users`, `dashboard`, `schedules`.
  - Drizzle ORM + Neon serverless dengan transaksi tersedia.
  - `nuqs`, `@tanstack/react-form`, `zod`, `date-fns`, `reicon-react`, komponen shadcn di `src/shared/components/ui`.
- Limitations:
  - Kontrak data resmi memakai `hari` berulang per pekan; tidak ada kolom `tanggal` di `jadwal_kuliah`.
  - Prototype memakai tanggal konkret. Implementasi akan menerima tanggal di form lalu mengubahnya menjadi kode hari di server; kalender menampilkan jadwal yang berulang setiap pekan pada hari yang sama.
  - `mata_kuliah` dapat memiliki beberapa `kurikulum`; form harus memilih entitas `kurikulum`, bukan hanya mata kuliah, agar FK terpenuhi.
  - Dosen jadwal diturunkan dari `kurikulum → mata_kuliah.id_dosen` (Q-05), bukan input terpisah.
  - Admin melihat semua status; mahasiswa/dosen hanya melihat jadwal `aktif` sesuai cakupan mereka.

## 2. Task Understanding

- **Problem:** Prototype jadwal belum menjadi fitur nyata; tidak ada route, query database, server action, validasi bentrok, maupun alur tambah/ubah/batalkan.
- **Expected Outcome:**
  - `/dashboard/jadwal` tersedia untuk admin, dosen, dan mahasiswa dengan data dari database dan tampilan sesuai peran.
  - Admin dapat mencari, memfilter status/prodi/rentang tanggal, berpindah bulan, memilih tanggal, menambah, mengubah, dan membatalkan jadwal.
  - Kalender menampilkan satu dot per tanggal bila ada jadwal; ringkasan dihitung dari bulan aktif.
  - Drawer form mengisi dosen dan prodi otomatis dari mata kuliah/kurikulum; status hanya tampil saat ubah.
  - Bentrok ruangan/dosen dan `jamSelesai > jamMulai` divalidasi di server.
- **Behavior Changes:**
  - Navigasi bawah "Jadwal Kuliah"/"Jadwal" menjadi fungsional.
  - Tombol "Tambah Jadwal" membuka drawer create; card jadwal admin memiliki aksi Ubah dan Batalkan.
  - Shortcut Hari ini/Besok/Minggu depan menggeser kalender dan tanggal terpilih.
  - Filter tersimpan di query string, mengikuti pola `nuqs` pada modul users.
- **Out of Scope:**
  - Perubahan schema database atau migrasi baru.
  - Kolom `tanggal` konkret pada `jadwal_kuliah`; tanggal di UI tetap dipetakan ke `hari` 1-6.
  - Jadwal berulang mingguan lintas semester, pengecualian tanggal, dan konflik lintas pekan dengan tanggal spesifik.
  - FR-3/FR-8 tampilan jadwal role di luar route `/dashboard/jadwal`.
  - Upload materi, absensi, notifikasi, ekspor, bulk action, dan pagination tabel.
  - Dependency baru; semua library yang diperlukan sudah terpasang.

## 3. Technical Approach

- **Selected Approach:** Server Component mengambil data jadwal + opsi form sekali per request; Client Component mengelola kalender, filter URL, dan drawer. Mutasi memakai server action modul `schedules` dengan `requireRole(["admin"])`, Zod, service bentrok, repository Drizzle, dan `revalidatePath`.
- **Architecture:**
  - `src/modules/schedules/types.ts`: `ScheduleListItem`, `CurriculumOption`, `StudyProgramOption`, `ScheduleFilters`, input dan hasil mutasi.
  - `src/modules/schedules/search-params.ts`: parser nuqs untuk `q`, `status`, `prodi`, `from`, `to`, `month`, `date`.
  - `src/modules/schedules/schema.ts`: Zod schema create/update/cancel, termasuk tanggal valid non-Minggu dan jam selesai lebih besar dari jam mulai.
  - `src/modules/schedules/repository.ts`: query daftar jadwal dengan join, opsi kurikulum/prodi, overlap query, dan write create/update/cancel.
  - `src/modules/schedules/service.ts`: derivasi `hari`, validasi bentrok ruangan/dosen, validasi jadwal ada.
  - `src/modules/schedules/actions.ts`: `createSchedule`, `updateSchedule`, `cancelSchedule`.
  - `src/modules/schedules/filter-schedules.ts`: helper murni filter jadwal dan generate occurrence kalender.
  - `src/modules/schedules/components/`: `schedules-page.tsx`, `schedule-calendar.tsx`, `schedule-filter-drawer.tsx`, `schedule-form-drawer.tsx`, `schedule-actions.tsx`.
  - `src/app/(root)/(app)/dashboard/jadwal/page.tsx` dan `loading.tsx`.
- **Data Flow:**
  - Baca: page → `requireRole` + `getUserProfile` → `listSchedules(actor)`/opsi → `SchedulesPage` → filter/occurrence → kalender + card.
  - Tulis: drawer → action → Zod + service (derivasi hari, cek bentrok) → repository → `revalidatePath("/dashboard/jadwal")` → toast → UI segar.
  - Batalkan: card → dialog → `cancelSchedule(id)` → set `status = 'dibatalkan'` → revalidate → toast.
- **Database / API:**
  - Tanpa perubahan schema/migrasi. Query explicit select dari `jadwal_kuliah`, `kurikulum`, `mata_kuliah`, `dosen`, `program_studi`.
  - `hari` dihasilkan dari tanggal dengan aturan Senin=1 ... Sabtu=6; Minggu ditolak.
  - Overlap: `jam_mulai < input.jam_selesai` dan `jam_selesai > input.jam_mulai` pada `hari` sama, status `aktif`, kecuali ID yang sedang diubah.
- **UI / State:**
  - `nuqs` menjadi source of truth untuk filter dan tanggal/bulan aktif.
  - Kalender Min-Sab mengikuti prototype, 6 baris x 7 kolom, satu dot per tanggal, disabled di luar rentang.
  - Ringkasan `Total/Aktif/Dibatalkan` dihitung dari occurrence bulan aktif.
  - Drawer memakai `Drawer`, `Input`, `Select`, `Label`, `Button`, TanStack Form, dan toast yang sudah ada; lebar maksimal 640px.
- **Security:**
  - `requireRole` di page dan setiap action; mutation hanya admin.
  - Query jadwal dibatasi sesuai peran: mahasiswa oleh prodi, dosen oleh dosen pengampu, admin semua.
  - Semua input divalidasi server; tidak ada SQL mentah di komponen.
  - Nilai URL divalidasi parser `nuqs`; `q` dipotong maksimal 100 karakter.

## 4. Scope & Constraints

**In Scope:**
- Modul `schedules` lengkap: types, schema, search params, filter helper, repository, service, actions, komponen.
- Route `/dashboard/jadwal` dan loading state untuk admin/dosen/mahasiswa.
- Kalender bulan penuh, dot, ringkasan, shortcut, toolbar search/filter, card harian.
- Drawer tambah/ubah dengan dosen dan prodi otomatis, status hanya pada ubah, validasi tanggal minimum.
- Validasi waktu dan bentrok ruangan/dosen di service layer.
- Soft delete jadwal dengan dialog konfirmasi.
- E2E untuk melihat, memfilter, berpindah tanggal, create, update, conflict, dan cancel.
- Update plan ini sampai status `COMPLETE`.

**Out of Scope:**
- Schema/migrasi database baru.
- Tanggal konkret per jadwal dan pengecualian jadwal.
- Role dosen/mahasiswa mengelola jadwal.
- Dependency baru, refactoring modul users/auth, dan perbaikan route map usang.
- Sorting, pagination, column visibility, ekspor, bulk action, notifikasi email, dan absensi.

**Constraints:**
- Default Server Component; `"use client"` hanya pada komponen interaktif.
- Akses database hanya lewat repository modul `schedules` dan `src/db/index.ts`.
- Peran dicek di server pada page dan action; menyembunyikan tombol bukan otorisasi.
- `max-w-[640px]`, token warna existing, dan komponen shadcn existing harus dipertahankan.
- Identifier kode bahasa Inggris; copy UI dan dokumen bahasa Indonesia.
- Tanpa komentar kecuali keputusan non-obvious.

## 5. Implementation Phases

### Phase 1 — Types, schema, dan repository jadwal

**Objective:** Modul `schedules` memiliki kontrak baca/tulis dan query database aman tanpa perubahan schema.

**Files:**
- CREATE: `src/modules/schedules/types.ts`
- CREATE: `src/modules/schedules/schema.ts`
- CREATE: `src/modules/schedules/repository.ts`
- MODIFY: `src/db/seed.ts`

**Tasks:**
- [x] Definisikan `ScheduleListItem`, `CurriculumOption`, `StudyProgramOption`, `ScheduleFilters`, dan tipe hasil mutasi.
- [x] Buat Zod schema create/update/cancel dengan tanggal `YYYY-MM-DD`, jam `HH:mm`, ruangan wajib, `jamSelesai > jamMulai`, dan Minggu ditolak.
- [x] Tambah `listSchedules(actor)`, `listCurriculumOptions()`, `listStudyPrograms()`, `findScheduleById()`, `findOverlappingSchedules()`, `insertSchedule()`, `updateSchedule()`, dan `cancelSchedule()` di repository.
- [x] Pastikan `listSchedules` memfilter mahasiswa menurut prodi dan dosen menurut dosen pengampu; admin melihat semua status.
- [x] Pastikan seed menghasilkan jadwal yang cukup untuk menampilkan kalender dan bentrok dasar.

**Dependencies:** none

**Validation:**
- [x] `npx tsc --noEmit` lolos.
- [x] Tidak ada perubahan `src/db/schema.ts` atau `drizzle/`.

**Completion Criteria:** Query jadwal dan kontrak mutasi tersedia, seed tetap valid.

### Phase 2 — Service, action, dan otorisasi

**Objective:** Mutasi jadwal aman, tervalidasi, dan menolak bentrok.

**Files:**
- CREATE: `src/modules/schedules/service.ts`
- CREATE: `src/modules/schedules/actions.ts`

**Tasks:**
- [x] Turunkan `hari` dari tanggal di server; tolak Minggu.
- [x] Cek overlap ruangan dan dosen, abaikan ID saat update.
- [x] Pastikan jadwal ada sebelum update/cancel dan cancel hanya untuk status `aktif`.
- [x] `requireRole(["admin"])` di ketiga action; `safeParse`; mapping error `invalid_input`, `time_invalid`, `room_conflict`, `lecturer_conflict`, `schedule_not_found`, `server_error`.
- [x] `revalidatePath("/dashboard/jadwal")` setelah mutasi sukses.

**Dependencies:** Phase 1

**Validation:**
- [x] `npm run lint` dan `npm run build` lolos.
- [x] Service menolak jam selesai <= jam mulai dan bentrok ruangan/dosen.

**Completion Criteria:** Create/update/cancel berjalan hanya untuk admin dengan error yang jelas.

### Phase 3 — Route dan UI kalender

**Objective:** Halaman `/dashboard/jadwal` menampilkan prototype fungsional dengan data database.

**Files:**
- CREATE: `src/modules/schedules/search-params.ts`
- CREATE: `src/modules/schedules/filter-schedules.ts`
- CREATE: `src/modules/schedules/components/schedules-page.tsx`
- CREATE: `src/modules/schedules/components/schedule-calendar.tsx`
- CREATE: `src/modules/schedules/components/schedule-filter-drawer.tsx`
- CREATE: `src/app/(root)/(app)/dashboard/jadwal/page.tsx`
- CREATE: `src/app/(root)/(app)/dashboard/jadwal/loading.tsx`

**Tasks:**
- [x] Parser nuqs untuk `q`, `status`, `prodi`, `from`, `to`, `month`, `date` dengan default aman.
- [x] Helper filter: search kode/nama mata kuliah/dosen/prodi, status, prodi, rentang tanggal occurrence.
- [x] Kalender Min-Sab 6x7 mengikuti prototype, dot tunggal, ringkasan bulan aktif, shortcut Hari ini/Besok/Minggu depan, disabled tanggal di luar rentang.
- [x] Card harian menampilkan mata kuliah, dosen auto, hari/tanggal, jam, ruangan, status, dan aksi admin.
- [x] Page server memanggil `requireRole(["admin","mahasiswa","dosen"])`, mengambil profil, jadwal, dan opsi form, lalu membungkus dengan `DashboardShell`.

**Dependencies:** Phase 1

**Validation:**
- [x] `npm run build` lolos dan route `/dashboard/jadwal` terdaftar.
- [x] Admin/mahasiswa/dosen dapat membuka halaman; non-role ditolak.
- [x] Filter dan navigasi tanggal berubah di URL dan memperbarui kalender/card.

**Completion Criteria:** Tampilan kalender dan filter berfungsi end-to-end dengan data database.

### Phase 4 — Drawer form dan aksi jadwal

**Objective:** Admin dapat menambah, mengubah, dan membatalkan jadwal dari UI.

**Files:**
- CREATE: `src/modules/schedules/components/schedule-form-drawer.tsx`
- CREATE: `src/modules/schedules/components/schedule-actions.tsx`
- MODIFY: `src/modules/schedules/components/schedules-page.tsx`
- MODIFY: `src/modules/schedules/components/schedule-calendar.tsx`

**Tasks:**
- [x] Drawer create/update dengan input tanggal native, jam mulai/selesai, ruangan, kurikulum/mata kuliah, dosen auto disabled, prodi auto disabled, status hanya update.
- [x] `min` tanggal create = hari ini; validasi klien Zod; error server ditampilkan via toast.
- [x] Trigger `#add-schedule` membuka drawer create; card admin memiliki tombol Ubah dan Batalkan.
- [x] Dialog konfirmasi pembatalan memanggil `cancelSchedule` via `useTransition`.
- [x] Toast sukses/gagal dan drawer/dialog ditutup hanya saat sukses.

**Dependencies:** Phase 2, Phase 3

**Validation:**
- [x] Create sukses muncul di kalender/card setelah revalidate.
- [x] Update mengisi data eksisting dan perubahan langsung tampil.
- [x] Cancel mengubah status menjadi `dibatalkan` tanpa menghapus baris.

**Completion Criteria:** FR-21, FR-22, dan FR-23 dapat dijalankan dari UI admin.

### Phase 5 — E2E dan verifikasi akhir

**Objective:** Alur utama teruji dan plan sesuai hasil aktual.

**Files:**
- CREATE: `tests/jadwal.e2e.ts`
- MODIFY: `docs/00-plan/m4-schedules.md`

**Tasks:**
- [x] E2E login admin, buka `/dashboard/jadwal`, verifikasi kalender/card/ringkasan.
- [x] E2E search/filter/status/prodi/rentang, shortcut, create, update, conflict, dan cancel.
- [x] Jalankan `npx tsc --noEmit`, `npm run lint`, `npm run build`, dan `npm run test:e2e` bila lingkungan tersedia.
- [x] Perbarui status plan, execution log, dan final report.

**Dependencies:** Phase 1–4

**Validation:**
- [x] Semua perintah verifikasi lolos tanpa error baru.
- [x] `git status` sesuai file map; tidak ada perubahan di luar scope.

**Completion Criteria:** Plan status `COMPLETE` dan temuan verifikasi tercatat.

## 6. File Map

| File | Action | Purpose | Phase |
|---|---|---|---|
| `docs/00-plan/m4-schedules.md` | CREATE | Living implementation contract | 0, 5 |
| `src/modules/schedules/types.ts` | CREATE | Tipe jadwal, opsi, filter, mutasi | 1 |
| `src/modules/schedules/schema.ts` | CREATE | Zod create/update/cancel | 1 |
| `src/modules/schedules/repository.ts` | CREATE | Query dan write Drizzle | 1 |
| `src/modules/schedules/service.ts` | CREATE | Derivasi hari dan aturan bentrok | 2 |
| `src/modules/schedules/actions.ts` | CREATE | Server action terautorisasi | 2 |
| `src/modules/schedules/search-params.ts` | CREATE | Parser nuqs filter jadwal | 3 |
| `src/modules/schedules/filter-schedules.ts` | CREATE | Filter dan occurrence kalender | 3 |
| `src/modules/schedules/components/schedules-page.tsx` | CREATE | Client wrapper kalender/filter | 3, 4 |
| `src/modules/schedules/components/schedule-calendar.tsx` | CREATE | Grid bulan, dot, ringkasan, shortcut, card harian | 3, 4 |
| `src/modules/schedules/components/schedule-filter-drawer.tsx` | CREATE | Drawer filter status/prodi/rentang | 3 |
| `src/modules/schedules/components/schedule-form-drawer.tsx` | CREATE | Drawer tambah/ubah jadwal | 4 |
| `src/modules/schedules/components/schedule-actions.tsx` | CREATE | Aksi Ubah/Batalkan + dialog | 4 |
| `src/app/(root)/(app)/dashboard/jadwal/page.tsx` | CREATE | Route jadwal berbasis peran | 3 |
| `src/app/(root)/(app)/dashboard/jadwal/loading.tsx` | CREATE | Skeleton route | 3 |
| `src/db/seed.ts` | MODIFY | Data jadwal uji tambahan bila diperlukan | 1 |
| `tests/jadwal.e2e.ts` | CREATE | E2E fitur jadwal | 5 |

## 7. Risks & Validation

| Risk / Edge Case | Impact | Mitigation |
|---|---|---|
| Prototype tanggal konkret vs schema `hari` | Data tidak cocok | Tanggal dipetakan ke kode hari di server; kalender menampilkan occurrence mingguan |
| Minggu dipilih | Tidak ada kode hari 7 | Tolak di Zod dan service dengan pesan jelas |
| Mata kuliah punya banyak kurikulum | FK ambigu | Opsi form adalah entitas kurikulum dengan label prodi dan kode mata kuliah |
| Bentrok saat update | Jadwal sendiri terdeteksi | `findOverlappingSchedules` mengabaikan ID yang diubah |
| Status `dibatalkan` ikut bentrok | Ruangan terasa bentrok padahal batal | Query overlap hanya `status = 'aktif'` |
| Mahasiswa melihat jadwal prodi lain | Pelanggaran izin | Repository membatasi berdasarkan `idProgramStudi` dari profil |
| Dosen melihat jadwal dosen lain | Pelanggaran izin | Repository membatasi berdasarkan `mata_kuliah.id_dosen` |
| Filter rentang kosong/terbalik | Kalender kosong atau error | Parser memberi default kosong; helper mengabaikan rentang invalid |
| Query pencarian >100 karakter | Potensi penyalahgunaan | Potong menjadi 100 karakter di helper |
| Revalidate tidak menyegarkan UI | Data lama tampil | `revalidatePath("/dashboard/jadwal")` pada semua action sukses |
| Drawer menyimpan jadwal salah | Update menimpa data lain | Reset `defaultValues` saat drawer dibuka dan simpan ID target di state |

**Required Checks:**
- [x] Typecheck (`npx tsc --noEmit`)
- [x] Lint (`npm run lint`)
- [x] Tests (`npm run test:e2e`)
- [x] Build (`npm run build`)
- [x] Runtime / UI behavior
- [x] Security / authorization

## 8. Definition of Done

- [x] Semua phase selesai dan terverifikasi.
- [x] FR-20, FR-21, FR-22, dan FR-23 terpenuhi sesuai cakupan plan.
- [x] Validasi relevan lolos.
- [x] Tidak ada perubahan di luar file map.
- [x] Arsitektur modul, repository, dan server action dipertahankan.
- [x] Dokumen plan diperbarui dengan hasil aktual.

## 9. Execution Log

| Phase | Status | Actual Changes | Validation |
|---|---|---|---|
| 1 | COMPLETE | `types.ts`, `schema.ts`, `repository.ts`; seed existing cukup untuk dasar kalender dan conflict | `npx tsc --noEmit` lolos; schema/migrasi tidak diubah |
| 2 | COMPLETE | `service.ts`, `actions.ts`; derivasi hari, overlap ruangan/dosen, admin-only, `revalidatePath` | `npm run lint`, `npm run build`, E2E conflict/cancel lolos |
| 3 | COMPLETE | `search-params.ts`, `filter-schedules.ts`, `schedules-page.tsx`, `schedule-calendar.tsx`, `schedule-filter-drawer.tsx`, route `jadwal/page.tsx`, `loading.tsx` | Build terdaftar `/dashboard/jadwal`; E2E lihat/search/filter/status/prodi/rentang/shortcut lolos |
| 4 | COMPLETE | `schedule-form-drawer.tsx`, `schedule-actions.tsx`, wiring `#add-schedule`, card Ubah/Batalkan, dialog konfirmasi | E2E create/update/cancel dan non-admin read-only lolos |
| 5 | COMPLETE | `tests/jadwal.e2e.ts` dengan 6 skenario; plan diperbarui | `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run test:e2e` 27/27 lolos |

**Deviations:** `src/db/seed.ts` tidak diubah karena jadwal seed existing masih mencukupi. `time_invalid` tidak ditambahkan ke union error; jam tidak valid dilaporkan sebagai `invalid_input` lewat `fieldErrors.jamSelesai`. E2E memakai data unik dan menghapus baris `E2E-%` di `beforeEach` agar bentrok dosen dari run sebelumnya tidak membuat flaky. Jumlah skenario E2E 6, bukan 5 seperti estimasi awal. Lint masih menampilkan dua warning bawaan di `src/app/layout.tsx` (`Geist`, `Roboto` unused) yang tidak terkait perubahan ini.

## 10. Final Report

- **Summary:** Fitur Kelola Jadwal prototype diimplementasikan sebagai modul `schedules` dengan kalender Min-Sab, occurrence mingguan, ringkasan bulan, filter URL, drawer form create/update, soft delete, dan validasi bentrok ruangan/dosen.
- **Files Changed:** `docs/00-plan/m4-schedules.md`, `src/modules/schedules/**`, `src/app/(root)/(app)/dashboard/jadwal/**`, `tests/jadwal.e2e.ts`. `src/db/seed.ts` sengaja tidak diubah.
- **Validation:** `npx tsc --noEmit` lolos; `npm run lint` 0 error (2 warning existing); `npm run build` lolos dengan route `/dashboard/jadwal`; `npm run test:e2e` 4 file / 27 test lolos, termasuk 6 test jadwal.
- **Limitations:** Ringkasan bulan menghitung occurrence bulan aktif tanpa filter sesuai prototype. Cakupan dosen/prodi berasal dari kurikulum dan tidak bisa diinput manual. Verifikasi visual manual pada 360/390/640 px belum dilakukan. `docs/E2E.md` tidak diperbarui karena sudah menjadi perubahan pengguna.
- **Remaining Work:** Opsional: cek visual mobile, pemetaan FR-20/21/22/23 di `docs/E2E.md`, dan pembersihan periodik data uji di luar pola `E2E-%`.
- **Commit:** Belum ada commit (tidak diminta).

---

# PLAN Rules

1. **PLAN FIRST:** Complete planning before coding.
2. **READ FIRST:** Inspect documentation and codebase; never invent files.
3. **NO CODE:** PLAN mode must not modify source code or dependencies.
4. **EXPLICIT SCOPE:** Define exactly what can and cannot change.
5. **FILE PRECISION:** Specify actual file paths and actions.
6. **PHASED EXECUTION:** Complete and validate each phase sequentially.
7. **MINIMAL CHANGES:** Reuse existing patterns; avoid unnecessary refactoring.
8. **APPROVAL REQUIRED:** Never execute a DRAFT plan.
9. **STOP ON DEVIATION:** Request approval before expanding scope.
10. **KEEP UPDATED:** Record actual changes and validation during execution.

**The approved PLAN is the source of truth for implementation.**
