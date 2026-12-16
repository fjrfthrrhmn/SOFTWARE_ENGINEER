# Architecture — StudentConnect

> **Dokumen:** Arsitektur Sistem
> **Status:** Aktif
> **Tujuan:** Menjelaskan struktur teknis, batas layer, routing, dan konvensi implementasi.

---

## 1. Konteks Sistem

StudentConnect adalah aplikasi web monolith. Browser mengakses UI Next.js; Next.js menangani rendering, autentikasi, otorisasi, logika bisnis, dan akses database. Tidak ada backend terpisah.

```text
Pengguna (Mobile)
        |
        v
Frontend (Next.js Client)
        |
        v
Backend (Next.js Server)
        |
        v
Akses Data (Drizzle ORM)
        |
        v
Basis Data (Neon PostgreSQL)
```

Alur: pengguna berinteraksi dengan frontend, frontend memanggil backend Next.js, backend mengakses database melalui Drizzle ORM, lalu respons dikembalikan ke pengguna.

---

## 2. Stack

| Komponen       | Teknologi                                   | Keterangan                               |
| -------------- | ------------------------------------------- | ---------------------------------------- |
| Framework      | Next.js 16.4.6 (App Router, Turbopack)      | Rendering, routing, server actions       |
| Bahasa         | TypeScript strict                           | Alias `@/*` ke `src/*`                   |
| UI             | React 19.3.0, Tailwind CSS 4.3.3, shadcn/ui | Style `base-rhea`, icon Tabler           |
| Komponen dasar | `@base-ui/react`                            | Primitive UI dari shadcn                 |
| Form           | TanStack Form (`@tanstack/react-form`)      | State dan validasi form di klien         |
| Validasi       | Zod                                         | Schema validasi dipakai klien dan server |
| Database       | Neon PostgreSQL                             | Serverless Postgres                      |
| ORM            | Drizzle ORM + `@neondatabase/serverless`    | Driver `neon-http`                       |
| Migrasi        | drizzle-kit                                 | Output ke `drizzle/`                     |
| Auth           | `bcryptjs` + `jose`                         | Hash password dan JWT session            |
| Storage        | `@vercel/blob`                              | Upload file materi                       |
| E2E            | `e2e` + `@e2e-dev/web`                      | Konfigurasi `e2e.config.ts`              |
| Deployment     | Vercel                                      | Target produksi                          |
| PWA            | `app/manifest.ts`                           | Manifest saja; tanpa service worker      |

---

## 3. Layer

```text
src/app/**/page.tsx, layout.tsx     UI dan routing
        |
        v
src/modules/*/actions.ts             Server action: validasi input, cek session/peran
        |
        v
src/modules/*/service.ts             Logika bisnis: aturan jadwal, kepemilikan materi
        |
        v
src/modules/*/repository.ts          Query Drizzle
        |
        v
src/db/schema.ts + src/db/index.ts   Schema dan koneksi Neon
        |
        v
Neon PostgreSQL
```

Aturan layer:

- `page.tsx` dan komponen tidak mengakses database langsung.
- Server action adalah satu-satunya pintu mutasi.
- Pemeriksaan session dan peran dilakukan di server action, bukan hanya di UI.
- Aturan bisnis yang dipakai lebih dari satu action diletakkan di service.
- Query database per domain berada di `repository.ts` modul terkait.
- Query read sederhana boleh berada di server component, tetapi tetap melalui repository atau helper modul.

---

## 4. Struktur Proyek

### 4.1 Struktur Folder

```text
studentconnect/
├── drizzle/                        # Migrasi SQL hasil drizzle-kit (hasil generate, jangan edit manual)
├── public/                         # Aset statis publik (ikon, gambar, font, svg)
├── tests/                          # Skenario E2E (e2e + @e2e-dev/web)
└── src/
    ├── app/                        # Routing dan UI (Next.js App Router: page/layout/route)
    ├── modules/                    # Logika bisnis per domain (actions, service, repository, schema, components)
    │   ├── auth/                   # Login/logout, session, dan guard peran
    │   ├── dashboard/              # Komposisi dashboard per peran (mahasiswa/dosen/admin)
    │   ├── materials/              # Materi pembelajaran: daftar/detail/CRUD dan akses file
    │   ├── onboarding/             # Alur onboarding pengunjung baru
    │   ├── profile/                # Tampilan profil pengguna yang sedang login
    │   ├── schedules/              # Jadwal kuliah: baca/CRUD, filter, validasi bentrok
    │   └── users/                  # Manajemen pengguna admin dan data profil
    ├── shared/                     # Kode lintas modul (reuse, tanpa logika domain)
    │   ├── components/             # Komponen UI bersama (termasuk wrapper/komponen shadcn)
    │   └── hooks/                  # Custom hook bersama
    ├── lib/                        # Utilitas/infrastruktur app (helper auth, utils)
    └── db/                         # Infrastruktur database (schema Drizzle, client Neon, seed)
```

### 4.2 Struktur Route

Struktur folder `src/app/`.

```text
src/app/
├── (root)/
│   ├── (auth)/
│   │   └── login/page.tsx             # /login
│   ├── (app)/
│   │   ├── layout.tsx                 # guard session
│   │   └── dashboard/
│   │       ├── page.tsx               # /dashboard
│   │       ├── schedule/page.tsx      # /dashboard/schedule
│   │       ├── materials/page.tsx     # /dashboard/materials
│   │       ├── users/page.tsx         # /dashboard/users (admin)
│   │       └── profile/page.tsx       # /dashboard/profile
│   ├── onboarding/page.tsx            # /onboarding
│   └── unauthorized/page.tsx          # /unauthorized
├── api/
│   ├── route.ts
│   └── materials/[materiId]/file/route.ts # stream file Blob private
├── layout.tsx                         # root layout
├── manifest.ts                        # manifest PWA
├── globals.css                        # Tailwind dan token shadcn
├── page.tsx                           # /
└── not-found.tsx                      # 404
```

---

## 5. Route Map

| No. | Nama Halaman       | Tujuan | Route |
| --- | ------------------ | ------ | ----- |
| 1   | Splash Screen      | Branding awal lalu redirect ke onboarding/login/dashboard. | `/` |
| 1a  | Onboarding         | Menjelaskan fitur utama sekali per browser sebelum login. | `/onboarding` |
| 2   | Login              | Autentikasi mahasiswa, dosen, dan admin. | `/login` |
| 3   | Dashboard          | Dashboard bersama semua role; konten disesuaikan per peran. | `/dashboard` |
| 4   | Jadwal             | Mahasiswa melihat jadwal kuliah; dosen melihat jadwal mengajar; admin mengelola jadwal. | `/dashboard/schedule` |
| 5   | Materi             | Mahasiswa melihat materi read-only; dosen melihat/CRUD materi mata kuliah yang diampu. | `/dashboard/materials` |
| 6   | Manajemen Pengguna | Admin mengelola data pengguna mahasiswa dan dosen. | `/dashboard/users` |
| 7   | Profile            | Menampilkan informasi akun pengguna yang sedang login. | `/dashboard/profile` |
| 8   | Access Denied      | Menampilkan informasi ketika pengguna tidak memiliki izin akses. | `/unauthorized` |
| 9   | Not Found          | Menampilkan informasi ketika halaman tidak ditemukan. | `404` |

> Form dan CRUD memakai Drawer/Dialog sesuai kebutuhan komponen.
> Detail materi dibuka dari daftar (drawer/panel), bukan route detail terpisah.

### Komponen pendukung (tanpa route)

| Komponen            | Kegunaan                                          |
| ------------------- | ------------------------------------------------- |
| App Header          | Identitas aplikasi dan akses profile.             |
| Bottom Navigation   | Navigasi utama aplikasi mobile.                   |
| Drawer Form         | Form tambah dan edit data.                        |
| Confirmation Dialog | Konfirmasi tindakan penting.                      |
| Loading Skeleton    | Indikator pemuatan data.                          |
| Empty State         | Tampilan ketika data kosong.                      |
| Error State         | Tampilan ketika terjadi kesalahan.                |
| Toast/Alert         | Notifikasi keberhasilan atau kegagalan.           |
| Protected Route     | Membatasi akses berdasarkan autentikasi dan role. |

---

## 6. Alur Data

Contoh tambah materi:

1. Dosen membuka `/dashboard/materials`, memilih konteks mata kuliah, lalu memilih aksi tambah materi.
2. Form memvalidasi input di klien; server tetap memvalidasi ulang.
3. Form memanggil server action `createMaterial` di `src/modules/materials/actions.ts`.
4. Action memeriksa session, peran `dosen`, dan kepemilikan mata kuliah.
5. Action memvalidasi input dengan schema Zod.
6. Action memanggil service/repository; query Drizzle menulis ke Neon.
7. Action memanggil `revalidatePath("/dashboard/materials")`.
8. Halaman menampilkan data terbaru.

Untuk file Vercel Blob yang bersifat private, tautan materi mengarah ke `/api/materials/[materiId]/file`. Route handler memeriksa session, peran, dan kepemilikan, lalu mengalirkan file dari Blob.

---

## 7. Autentikasi dan Otorisasi

Mekanisme session (Q-02, Q-16):

- Password di-hash dengan `bcryptjs`.
- JWT dibuat dan diverifikasi dengan `jose`, berlaku 7 hari, tanpa refresh token.
- Token disimpan pada cookie `studentconnect_session` dengan `HttpOnly`, `Secure` di produksi, dan `SameSite=Lax`.
- Secret diambil dari environment `AUTH_SECRET`.
- Otorisasi role memakai pemeriksaan session/role di server action dan guard layout.

Batasan yang tidak berubah:

- Password tidak pernah disimpan plaintext.
- `pengguna.email` menyimpan email asli semua peran dan menjadi satu-satunya kredensial login; NIM hanya data profil (`mahasiswa.nim`) (D-29).
- Setiap server action memeriksa session dan peran; UI bukan batas keamanan.
- Guard per peran ditempatkan pada layout `(app)`.
- Redirect optimistik boleh memakai `proxy.ts`, tetapi bukan pengganti pemeriksaan server.

Matriks izin ada di `docs/MODULES.md`.

---

## 8. PWA

- `src/app/manifest.ts` menyediakan name, short_name, start_url, display standalone, warna, dan ikon.
- Ikon saat ini memakai `favicon.ico`. Ikon 192/512 belum ditambahkan.
- Ruang lingkup PWA adalah manifest saja; service worker dan mode offline tidak termasuk scope (Q-09).

---

## 9. Konvensi Validasi dan Error

- Validasi dilakukan di server sebelum menulis database.
- Form memakai TanStack Form; schema Zod dipakai di klien dan server.
- Pesan error mengikuti kebutuhan FR.
- Operasi hapus jadwal memakai soft delete (`status = dibatalkan`), bukan `DELETE`.

---

## 10. Keamanan

| NFR                        | Implementasi                                                                    |
| -------------------------- | ------------------------------------------------------------------------------- |
| NFR-2 Keamanan data        | `bcryptjs`, `jose`, cookie HttpOnly, otorisasi server-side, secret di env        |
| NFR-2 Hak akses            | Guard layout + pemeriksaan peran di setiap action                               |
| NFR-3 Kemudahan penggunaan | Shell mobile, komponen shadcn, pesan error jelas                                |

Larangan:

- Jangan expose `DATABASE_URL` ke klien.
- Jangan menaruh secret di `NEXT_PUBLIC_*`.
- Jangan mengandalkan penyembunyian tombol sebagai otorisasi.

---

## 11. Pengujian

- E2E: `e2e.config.ts`, target `http://localhost:3000` atau `APP_URL`.
- Cakupan minimum: login/logout, jadwal, materi, CRUD utama setiap role (Q-17).
- Workflow CI E2E belum ditambahkan di repo ini.
- Build dan lint wajib lulus sebelum menandai perubahan selesai.

---

## 12. Keputusan Terkait

Lihat `docs/OPEN_QUESTIONS.md`:

- Q-02 dan Q-16: `bcryptjs`, `jose`, cookie `studentconnect_session` 7 hari, `AUTH_SECRET`.
- Q-09 dan Q-17: manifest saja; E2E dasar.
- Q-11 dan Q-14: penyimpanan materi memakai Vercel Blob.
