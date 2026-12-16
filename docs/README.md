# StudentConnect

StudentConnect adalah Platform mobile untuk menyediakan informasi akademik berbasis Next.js yang menyatukan jadwal perkuliahan dan materi pembelajaran dalam satu tempat.

- **Mahasiswa:** melihat jadwal kuliah serta daftar/detail materi sesuai kurikulum program studi (read-only).
- **Dosen:** melihat jadwal mengajar serta menambah, mengubah, dan menghapus materi pada mata kuliah yang diampu.
- **Admin:** mengelola data pengguna (mahasiswa/dosen) dan jadwal perkuliahan.

Status implementasi: M0-M4 selesai, M5 sebagian (E2E tersedia; ikon PWA 192/512 dan workflow CI E2E belum). Lihat [ROADMAP](ROADMAP.md).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui (`base-rhea`, ikon Tabler)
- Drizzle ORM + `@neondatabase/serverless` (Neon PostgreSQL)
- Autentikasi: `bcryptjs` + `jose` (cookie session)
- Storage materi: `@vercel/blob`
- E2E: `e2e` + `@e2e-dev/web`

## Dokumentasi

| Dokumen | Link |
| --- | --- |
| Roadmap | [ROADMAP](ROADMAP.md) |
| Arsitektur & route | [ARCHITECTURE](ARCHITECTURE.md) |
| Modul & izin akses | [MODULES](MODULES.md) |
| Data model | [DATA_MODEL](DATA_MODEL.md) |
| Keputusan & pertanyaan | [OPEN_QUESTIONS](OPEN_QUESTIONS.md) |
| Functional Requirement | [FUNCTIONAL REQUIREMENT](01-functional-requirements/FUNCTIONAL%20REQUIREMENT.md) |
| Non Functional Requirement | [NON FUNCTIONAL REQUIREMENT](01-functional-requirements/NON%20FUNCTIONAL%20REQUIREMENT.md) |
| Use Case | [USE CASES](02-usecase-diagram/USE%20CASES.md) |
| Class Diagram | [CLASS_DIAGRAM](03-class-diagram/CLASS_DIAGRAM.plantUML) |
| ERD | [ERD](04-entity-relationship-diagram/ERD.xml) |
| Activity Diagram | [Activity Diagram](05-activity-diagram/Activity%20-%20Diagram.webp) |
| Sequence Diagram | [SEQUANCE DIAGRAM](06-sequence-diagram/SEQUANCE%20DIAGRAM.md) |
| Rencana implementasi | [00-plan](00-plan/) |
| Laporan progres | [reports](reports/) |
| Pengujian E2E | [E2E](E2E.md) |

## Getting Started

### Prasyarat

- Node.js 24+ dan npm 11+
- Database Neon PostgreSQL

### Menjalankan Aplikasi

```bash
npm run dev
```

Buka `http://localhost:3000`.

Perintah lain:

```bash
npm run lint           # ESLint
npm run build          # production build
npm run start          # jalankan hasil build
npm run db:generate    # generate migrasi dari schema Drizzle
npm run db:migrate     # terapkan migrasi ke Neon
npm run db:seed        # isi data demo
npm run db:seed:master # isi data master production
npm run test:e2e       # E2E (APP_URL default http://localhost:3000)
```

## Help

- `DATABASE_URL` tidak terbaca: pastikan file bernama `.env.local` di root proyek.
- Port 3000 dipakai proses lain: jalankan `npm run dev -- -p 3001`.
- Migrasi gagal: periksa connection string Neon, SSL, dan hak akses database.
- `db:seed` gagal: pastikan env admin terisi; seed demo berhenti jika tabel `pengguna` sudah berisi data.
- `db:seed:master` gagal: pastikan env admin, dosen default, dan mahasiswa default terisi.
- E2E gagal konek: jalankan aplikasi lebih dulu atau set `APP_URL`.

## Authors

- Benedictus Mikael Kapo  (2910013364) 
- Dhandy Amir Faisal  (2910013553) 
- Fadhlul Aziz Furqan  (291001156)
- Fajar Fathurrahman Ramdhani  (2910012393) 

## Acknowledgments

- [Next.js](https://nextjs.org)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Drizzle ORM](https://orm.drizzle.team)
- [Neon](https://neon.tech)
- [awesome-readme](https://github.com/matiassingers/awesome-readme)