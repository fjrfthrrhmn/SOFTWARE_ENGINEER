import type { UserRole } from "@/modules/users/types"

export const PROFILE_ROLE_META: Record<
  UserRole,
  { label: string; image: string; about: string }
> = {
  admin: {
    label: "Admin",
    image: "/brand/admin.png",
    about:
      "Menjaga data pengguna, jadwal perkuliahan, dan materi pembelajaran tetap rapi serta mudah diakses. Sehari-hari, saya memeriksa akun mahasiswa dan dosen, menyiapkan jadwal baru, dan memastikan setiap perubahan tercatat dengan jelas.",
  },
  dosen: {
    label: "Dosen",
    image: "/brand/lecturer.png",
    about:
      "Membimbing mahasiswa, menyusun jadwal perkuliahan, dan membagikan materi pembelajaran. Saya memastikan setiap kelas berjalan sesuai rencana dan materi mudah diakses oleh mahasiswa.",
  },
  mahasiswa: {
    label: "Mahasiswa",
    image: "/brand/student.png",
    about:
      "Mengikuti perkuliahan, memantau jadwal, dan mengakses materi pembelajaran. Saya memakai StudentConnect untuk menjaga studi tetap teratur dan tidak melewatkan informasi akademik penting.",
  },
}

export const PROFILE_LANGUAGES = ["Indonesia", "English"] as const

export type ProfileLanguage = (typeof PROFILE_LANGUAGES)[number]
