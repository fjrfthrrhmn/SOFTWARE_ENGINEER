<div align="center">

   <a href="https://studentconnect-satu.vercel.app/" target="_blank">
    <img src="/public/brand/logo.webp" alt="StudentConnect logo" width="150">
  </a>

  <div align="center">
    <h4>StudentConnect.</h4>
    <i>Academic Information Platform.</i>
    <p>Connecting Students, Learning Materials, and Academic Activities.</p>
  </div>

  <h4 align="center">
    <img src="https://img.shields.io/badge/Next.js-16-334155?style=for-the-badge&logo=next.js&logoColor=white&labelColor=0F172A" />
    <img src="https://img.shields.io/badge/Node.js-087F5B?style=for-the-badge&logo=node.js&logoColor=white&labelColor=065F46" />
    <img src="https://img.shields.io/badge/React-0891B2?style=for-the-badge&logo=react&logoColor=white&labelColor=164E63" />
    <img src="https://img.shields.io/badge/TypeScript-2563EB?style=for-the-badge&logo=typescript&logoColor=white&labelColor=1E40AF" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0E7490" />
    <br />
    <img src="https://img.shields.io/badge/Database-Neon_PostgreSQL-059669?style=for-the-badge&logo=postgresql&logoColor=white&labelColor=065F46" />
    <img src="https://img.shields.io/badge/Deployment-Vercel-475569?style=for-the-badge&logo=vercel&logoColor=white&labelColor=1E293B" />
  </h4>

  <hr style="height: 1px; border: 0; background-color: #d4d4d8;" />

  <img src="/public/Banner.jpg" alt="StudentConnect — Academic Information Platform" width="100%">
</div>

<h4>Masalah</h4>

<p>Mahasiswa, dosen, dan admin sering kesulitan mendapatkan informasi akademik karena jadwal kuliah dan materi pembelajaran tersebar di banyak tempat. Akibatnya, informasi mudah terlewat, tidak seragam, dan merepotkan saat dibutuhkan.</p>

<hr style="height: 1px; border: 0; background-color: #d4d4d8;" />

<h4>Gambaran Umum Proyek</h4>

<p>
  StudentConnect adalah platform web mobile-first yang menyatukan jadwal perkuliahan dan materi pembelajaran dalam satu tempat. 
</p>

<hr style="height: 1px; border: 0; background-color: #d4d4d8;" />

<h4>Peran Pengguna</h4>

<p>
  Sistem memiliki tiga peran pengguna dengan tugas dan hak akses yang berbeda.
</p>

<table>
  <tr>
    <td align="center" width="100">
      <img src="/public/brand/admin.png" width="90" alt="Admin" />
      <br />
    </td>
    <td>
      <b>Admin</b><br />
      Mengelola data mahasiswa dan dosen, serta mengatur jadwal perkuliahan.
    </td>
    <td align="center" width="100">
      <img src="/public/brand/student.png" width="90" alt="Mahasiswa" />
      <br />
    </td>
    <td>
      <b>Mahasiswa</b><br />
      Melihat jadwal kuliah dan materi pembelajaran sesuai kurikulum program studinya.
    </td>
    <td align="center" width="100">
      <img src="/public/brand/lecturer.png" width="90" alt="Dosen" />
      <br />
    </td>
    <td>
      <b>Dosen</b><br />
      Melihat jadwal mengajar serta menambah, mengubah, dan menghapus materi pada mata kuliah yang diampu.
    </td>
  </tr>
</table>

<hr style="height: 1px; border: 0; background-color: #d4d4d8;" />

<h4>⚙️ Spesifikasi Umum Sistem</h4>

<p>
  StudentConnect dibangun sebagai satu aplikasi web terpadu yang menggabungkan tampilan, logika bisnis, dan pengelolaan data dalam satu sistem.
</p>

<table>
  <thead>
    <tr>
      <th>Komponen</th>
      <th>Teknologi</th>
      <th>Deskripsi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Arsitektur Sistem</td>
      <td>
        <img src="https://img.shields.io/badge/Modular_Monolith-334155?style=for-the-badge" />
      </td>
      <td>Satu aplikasi Next.js yang menyatukan frontend, backend, dan akses data; logika dipisah per modul (auth, users, schedules, materials).</td>
    </tr>
    <tr>
      <td>Frontend</td>
      <td>
        <img src="https://img.shields.io/badge/Next.js-16-334155?style=for-the-badge&logo=next.js&logoColor=white&labelColor=0F172A" />
        <img src="https://img.shields.io/badge/React-0891B2?style=for-the-badge&logo=react&logoColor=white&labelColor=164E63" />
      </td>
      <td>Menampilkan antarmuka mobile-first yang mudah dipakai, dengan komponen shadcn/ui dan halaman yang cepat dimuat.</td>
    </tr>
    <tr>
      <td>Backend</td>
      <td width="400">
        <img src="https://img.shields.io/badge/Next.js-16-334155?style=for-the-badge&logo=next.js&logoColor=white&labelColor=0F172A" />
        <img src="https://img.shields.io/badge/Node.js-087F5B?style=for-the-badge&logo=node.js&logoColor=white&labelColor=065F46" />
        <img src="https://img.shields.io/badge/TypeScript-2563EB?style=for-the-badge&logo=typescript&logoColor=white&labelColor=1E40AF" />
      </td>
      <td>Memproses permintaan pengguna, memeriksa hak akses, memvalidasi data, lalu menyimpan atau mengambil data dengan aman.</td>
    </tr>
    <tr>
      <td>Styling</td>
      <td>
        <img src="https://img.shields.io/badge/Tailwind_CSS-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0E7490" />
      </td>
      <td>Mengatur tampilan agar rapi, konsisten, dan nyaman dilihat di layar ponsel.</td>
    </tr>
    <tr>
      <td>Basis Data</td>
      <td>
        <img src="https://img.shields.io/badge/Database-Neon_PostgreSQL-059669?style=for-the-badge&logo=postgresql&logoColor=white&labelColor=065F46" />
      </td>
      <td>Menyimpan data pengguna, jadwal, dan materi di Neon PostgreSQL yang diakses melalui Drizzle ORM.</td>
    </tr>
    <tr>
      <td>Deployment</td>
      <td>
        <img src="https://img.shields.io/badge/Deployment-Vercel-475569?style=for-the-badge&logo=vercel&logoColor=white&labelColor=1E293B" />
      </td>
      <td>Aplikasi dijalankan di Vercel; file materi disimpan di Vercel Blob dan hanya bisa diakses oleh pengguna yang berhak.</td>
    </tr>
  </tbody>
</table>

<hr style="height: 1px; border: 0; background-color: #d4d4d8;" />

<h4>🏗️ Arsitektur</h4>

<h5>📁 Struktur Direktori Proyek</h5>

```text
Studentconnect/
├── docs/                   # Dokumentasi proyek
├── drizzle/                # File migrasi basis data
├── public/                 # Aset statis aplikasi
├── screen/                 # Prototype antarmuka pengguna (UI) dalam format HTML
├── tests/                  # Skenario pengujian E2E
└── src/
    ├── app/                # Routing dan antarmuka pengguna
    ├── modules/            # Modul dan logika bisnis berdasarkan domain
    │   ├── auth/           # Autentikasi dan pengelolaan session
    │   ├── dashboard/      # Dashboard berdasarkan peran pengguna
    │   ├── materials/      # Pengelolaan materi pembelajaran
    │   ├── onboarding/     # Proses pengenalan aplikasi
    │   ├── profile/        # Pengelolaan profil pengguna
    │   ├── schedules/      # Pengelolaan jadwal perkuliahan
    │   └── users/          # Manajemen data pengguna
    ├── shared/             # Komponen dan hook yang digunakan bersama
    │   ├── components/     # Komponen antarmuka bersama
    │   └── hooks/          # Custom hooks
    ├── lib/                # Utilitas dan helper aplikasi
    └── db/                 # Schema, koneksi, dan konfigurasi database
```

<h5>🧩 Arsitektur Sistem</h5>

<img src="/docs/ARCHITECTURE_LAYER.webp" alt="StudentConnect — Academic Information Platform" width="100%">

<hr style="height: 1px; border: 0; background-color: #d4d4d8;" />

<h4>📚 Dokumentasi Proyek</h4>

| Dokumen                                                                                          | Deskripsi                                                                          |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| [00-PLAN](../00-plan/)                                                                           | Rencana kerja rinci untuk setiap tahap implementasi.                               |
| [01_FUNCTIONAL REQUIREMENT](../01-functional-requirements/FUNCTIONAL%20REQUIREMENT.md)           | Daftar 23 kebutuhan fitur (FR-1 s.d. FR-23) untuk Mahasiswa, Dosen, dan Admin.     |
| [01_NON FUNCTIONAL REQUIREMENT](../01-functional-requirements/NON%20FUNCTIONAL%20REQUIREMENT.md) | Kebutuhan kualitas sistem: responsivitas, keamanan data, dan kemudahan penggunaan. |
| [02_USE CASES](../02-usecase-diagram/USE%20CASES.md)                                             | 19 skenario penggunaan yang memetakan kebutuhan fitur ke tiap aktor.               |
| [03_CLASS_DIAGRAM](../03-class-diagram/CLASS_DIAGRAM.plantUML)                                   | Gambaran umum struktur kelas domain.                                               |
| [04_ERD](../04-entity-relationship-diagram/ERD.xml)                                              | Gambaran umum hubungan antar entitas data.                                         |
| [05_Activity Diagram](../05-activity-diagram/Activity%20-%20Diagram.webp)                        | Gambaran umum alur aktivitas pengguna.                                             |
| [06_Sequence Diagram](../06-sequence-diagram/SEQUANCE%20DIAGRAM.md)                              | Gambaran umum urutan interaksi antarmuka, server, dan basis data.                  |
| [ARCHITECTURE](../ARCHITECTURE.md)                                                               | Penjelasan struktur teknis, alur sistem, route, autentikasi, dan keamanan.         |
| [DATA_MODEL](../DATA_MODEL.md)                                                                   | Skema tabel dan relasi data pada basis data.                                       |
| [E2E](../E2E.md)                                                                                 | Pemetaan kebutuhan fitur ke skenario pengujian end-to-end.                         |
| [MODULES](../MODULES.md)                                                                         | Pembagian modul, aturan bisnis, dan hak akses tiap peran.                          |
| [OPEN_QUESTIONS](../OPEN_QUESTIONS.md)                                                           | Keputusan desain yang sudah dikunci beserta alasannya.                             |
| [REPORTS](../reports/)                                                                           | Laporan perkembangan pengerjaan proyek.                                            |
| [ROADMAP](../ROADMAP.md)                                                                         | Rencana dan status pengerjaan proyek per tahap (M0–M5).                            |
