# Data Model — StudentConnect

> **Dokumen:** Data Model
> **Status:** Aktif
> **Sumber:** `docs/04-entity-relationship-diagram/ERD.xml`, `docs/03-class-diagram/CLASS_DIAGRAM.plantUML`
> **Implementasi:** `src/db/schema.ts`
> **Migrasi:** `drizzle/0000_tense_rocket_raccoon.sql`

---

## 1. Enum

| Nama | Nilai | Dipakai di |
|---|---|---|
| `role` | `mahasiswa`, `dosen`, `admin` | `pengguna.role` |
| `status_pengguna` | `aktif`, `nonaktif` | `pengguna.status` |
| `status_jadwal` | `aktif`, `dibatalkan` | `jadwal_kuliah.status` |

Nilai enum disimpan sebagai tipe enum PostgreSQL.

---

## 2. Tabel

Semua tabel memakai primary key `bigserial` dan kolom `created_at`, `updated_at` bertipe `timestamptz`, `not null`, default `now()`.

### 2.1 `pengguna`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `email` | text | not null, unique |
| `password_hash` | text | not null |
| `role` | `role` | not null |
| `status` | `status_pengguna` | not null, default `aktif` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

`email` menyimpan email asli untuk semua peran dan menjadi satu-satunya kredensial login. NIM tetap disimpan di `mahasiswa.nim` sebagai data profil (D-29).

### 2.2 `program_studi`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `nama` | text | not null, unique |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

### 2.3 `mahasiswa`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `nim` | text | not null, unique |
| `nama` | text | not null |
| `angkatan` | integer | not null |
| `id_pengguna` | bigint | not null, unique, FK `pengguna.id` |
| `id_program_studi` | bigint | not null, FK `program_studi.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

Relasi 1-1 dengan `pengguna`.

### 2.4 `dosen`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `kode_dosen` | text | not null, unique |
| `nama` | text | not null |
| `id_pengguna` | bigint | not null, unique, FK `pengguna.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

Relasi 1-1 dengan `pengguna`.

### 2.5 `admin`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `nama` | text | not null |
| `id_pengguna` | bigint | not null, unique, FK `pengguna.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

Relasi 1-1 dengan `pengguna`.

### 2.6 `mata_kuliah`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `kode_mata_kuliah` | text | not null, unique |
| `nama_mata_kuliah` | text | not null |
| `sks` | integer | not null |
| `deskripsi` | text | nullable |
| `id_dosen` | bigint | not null, FK `dosen.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

`id_dosen` adalah dosen pengampu utama.

### 2.7 `kurikulum`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `tahun_kurikulum` | text | not null |
| `semester` | integer | not null |
| `id_program_studi` | bigint | not null, FK `program_studi.id` |
| `id_mata_kuliah` | bigint | not null, FK `mata_kuliah.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

Unique gabungan: `(id_program_studi, id_mata_kuliah, tahun_kurikulum)`.

Tabel ini memetakan mata kuliah ke paket kurikulum prodi-tahun per semester. Header kurikulum bersifat implisit: `(id_program_studi, tahun_kurikulum)`. `tahun_kurikulum` memakai teks periode, mis. `2026/2027` (Q-07, Q-15, D-31). `semester` menandai semester rekomendasi mata kuliah; total SKS per semester dihitung dari `mata_kuliah.sks` (aturan batas SKS KRS di luar scope).

### 2.8 `jadwal_kuliah`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `tanggal` | date | not null (D-30) |
| `jam_mulai` | time | not null |
| `jam_selesai` | time | not null |
| `ruangan` | text | not null |
| `status` | `status_jadwal` | not null, default `aktif` |
| `id_kurikulum` | bigint | not null, FK `kurikulum.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

`jadwal_kuliah` tidak menyimpan `nama` (Q-06) dan `id_dosen` (Q-05). Dosen jadwal sama dengan dosen pengampu dan diturunkan melalui `kurikulum → mata_kuliah`.

Jadwal bersifat per tanggal spesifik, bukan template mingguan (D-30): satu baris hanya tampil pada `tanggal`-nya. Hari diturunkan dari tanggal; tanggal jatuh Minggu ditolak di service.

### 2.9 `materi`

| Kolom | Tipe | Constraint |
|---|---|---|
| `id` | bigserial | PK |
| `judul` | text | not null |
| `deskripsi` | text | nullable |
| `file_url` | text | not null |
| `id_mata_kuliah` | bigint | not null, FK `mata_kuliah.id` |
| `created_at` | timestamptz | not null, default now |
| `updated_at` | timestamptz | not null, default now |

`file_url` menampung URL eksternal atau URL hasil upload Vercel Blob (Q-03, Q-11, Q-14).

`materi` tidak menyimpan `id_dosen`. Kepemilikan materi diturunkan dari `mata_kuliah.id_dosen`; satu mata kuliah hanya memiliki satu dosen pengampu.

---

## 3. Relasi

| Dari | Ke | Kardinalitas |
|---|---|---|
| `pengguna` | `mahasiswa` | 1-1 |
| `pengguna` | `dosen` | 1-1 |
| `pengguna` | `admin` | 1-1 |
| `program_studi` | `mahasiswa` | 1-N |
| `program_studi` | `kurikulum` | 1-N |
| `mata_kuliah` | `kurikulum` | 1-N |
| `dosen` | `mata_kuliah` | 1-N |
| `kurikulum` | `jadwal_kuliah` | 1-N |
| `mata_kuliah` | `materi` | 1-N |

Dosen pada jadwal diakses melalui `kurikulum → mata_kuliah`; tidak ada FK langsung dari `jadwal_kuliah` ke `dosen` (Q-05).

---

## 4. Aturan yang Tidak Ditegakkan di Database

Aturan berikut berada di service layer karena melibatkan beberapa baris atau logika waktu:

| Aturan | Lokasi | Alasan |
|---|---|---|
| `jam_selesai > jam_mulai` | Service jadwal | Mudah berubah, pesan error spesifik |
| Bentrok ruangan pada tanggal dan interval waktu | Service jadwal | Butuh query overlap |
| Bentrok dosen pada tanggal dan interval waktu | Service jadwal | Butuh query overlap; dosen diambil dari `mata_kuliah` |
| Dosen jadwal = dosen pengampu | Service jadwal | Diturunkan melalui `kurikulum → mata_kuliah` (Q-05) |
| Kepemilikan materi oleh dosen pengampu | Repository/service materi | Diturunkan dari `materi.id_mata_kuliah → mata_kuliah.id_dosen`; tidak ada `materi.id_dosen` |
| Status akun aktif saat login | Auth | Butuh cek `pengguna.status` |
| Jadwal dibatalkan tidak tampil | Query read | Filter `status = 'aktif'` |

Soft delete jadwal memakai `status = 'dibatalkan'`, bukan `DELETE` (Q-04).

---

## 5. Rekonsiliasi ERD dan Class Diagram

| Isu | ERD | Class Diagram | Implementasi |
|---|---|---|---|
| Dosen pada mata kuliah dan jadwal | `mata_kuliah.id_dosen` dan `jadwal_kuliah.id_dosen` | `MataKuliah 1--1 Dosen`, `Dosen 1--* JadwalKuliah` | Hanya `mata_kuliah.id_dosen`. `jadwal_kuliah.id_dosen` dihapus; dosen jadwal diturunkan lewat `kurikulum`. Status: Q-05 dijawab |
| `jadwal_kuliah.nama` | Ada | Tidak ada | Dihapus. Status: Q-06 dijawab |
| Atribut `kurikulum` | Hanya FK program studi dan mata kuliah | Class kosong | Tambah `tahun_kurikulum` text; unique gabungan termasuk tahun. Status: Q-07 dan Q-15 dijawab |
| Relasi prodi ke mata kuliah | Lewat `kurikulum` | Lewat `kurikulum` | Sesuai |
| Login semua peran | `pengguna.email` | `Pengguna.email` | Email asli dan satu-satunya kredensial login; NIM tetap di `mahasiswa.nim` sebagai data profil. Status: D-29 |

Perbedaan sudah diputuskan di `docs/OPEN_QUESTIONS.md` dan wajib diikuti implementasinya.

---

## 6. Data Seed

### Demo (`src/db/seed.ts`, `npm run db:seed`)

Membuat data demo: 1 admin (env), 1 program studi (Teknik Informatika), 1 dosen, 1 mahasiswa, 1 mata kuliah (COMP6047), 1 kurikulum (semester 1), 1 jadwal Senin depan 08:00-10:30 di B201, 1 materi. Idempoten kasar: dilewati jika tabel `pengguna` sudah berisi data.

### Production master (`src/db/seed.masterdata.ts`, `npm run db:seed:master`)

Membuat data master fiksi-realistis yang aman rerun (untuk deployment/tugas kuliah): admin (env) + 5 program studi + 6 dosen + 10 mahasiswa (2/prodi, angkatan 2026) + 30 mata kuliah (6/prodi, semester 1-2, 18 SKS/semester, `tahunKurikulum` `2026/2027`) + baris kurikulum + **120 jadwal kuliah** (30 MK × 4 minggu, tiap MK satu sesi/minggu pada grid hari×slot unik agar bebas bentrok ruangan/dosen) + **90 materi** (3 per MK). Tanggal jadwal relatif terhadap Senin depan saat seed dijalankan; jadwal dilewati bila tabel sudah berisi data, materi dilewati per judul.

Env wajib: `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_DOSEN_DEFAULT_PASSWORD`, `SEED_MAHASISWA_DEFAULT_PASSWORD` (min. 8). Hash `bcryptjs` cost 10 (D-11). Idempoten: data yang sudah ada (email/nim/kode/nama/unique kurikulum) dilewati; tidak menimpa password/data existing.

---

## 7. Migrasi

```bash
npm run db:generate   # menghasilkan SQL dari schema
npm run db:migrate    # menerapkan ke Neon
npm run db:seed       # data awal
```

File migrasi awal: `drizzle/0000_tense_rocket_raccoon.sql`. Migrasi `drizzle/0003_third_stellaris.sql` menghapus `materi.id_dosen` dan FK-nya.

Baseline migrasi diregenerasi pada M0 setelah schema disinkronkan dengan Q-05, Q-06, Q-07, dan Q-15 (`jadwal_kuliah.id_dosen` dan `nama` dihapus, `kurikulum.tahun_kurikulum` ditambah). Regenerasi aman karena database Neon belum pernah dimigrasikan (D-26). Perubahan schema berikutnya wajib lewat `db:generate`; jangan mengubah database manual tanpa migrasi.

---

## 8. Referensi

- `docs/04-entity-relationship-diagram/ERD.xml`
- `docs/03-class-diagram/CLASS_DIAGRAM.plantUML`
- `src/db/schema.ts`
- `docs/OPEN_QUESTIONS.md`
