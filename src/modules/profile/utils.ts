import type { UserWithProfile } from "@/modules/users/types"
import { PROFILE_ROLE_META } from "./constants"

export type ProfileDetail = {
  label: string
  value: string
}

export type ProfileView = {
  name: string
  email: string
  image: string
  about: string
  isActive: boolean
  statusLabel: string
  details: ProfileDetail[]
}

const joinedFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

export function formatJoinedAt(date: Date) {
  return joinedFormat.format(date)
}

function buildDetailRows(user: UserWithProfile): ProfileDetail[] {
  const rows = [
    { label: "Nama lengkap", value: user.profile?.nama ?? "-" },
    { label: "Email", value: user.email },
    { label: "Peran", value: PROFILE_ROLE_META[user.role].label },
    { label: "Status", value: user.status === "aktif" ? "Aktif" : "Nonaktif" },
  ]

  if (user.role === "mahasiswa") {
    rows.push(
      { label: "NIM", value: user.profile?.nim ?? "-" },
      { label: "Program studi", value: user.studyProgram?.nama ?? "-" },
      { label: "Angkatan", value: user.profile?.angkatan?.toString() ?? "-" },
    )
  }

  if (user.role === "dosen") {
    rows.push({ label: "Kode dosen", value: user.profile?.kodeDosen ?? "-" })
  }

  rows.push({ label: "Bergabung", value: formatJoinedAt(user.createdAt) })

  return rows
}

export function buildProfileView(user: UserWithProfile): ProfileView {
  const meta = PROFILE_ROLE_META[user.role]
  const isActive = user.status === "aktif"

  return {
    name: user.profile?.nama ?? "Pengguna",
    email: user.email,
    image: meta.image,
    about: meta.about,
    isActive,
    statusLabel: isActive ? "Akun aktif" : "Akun nonaktif",
    details: buildDetailRows(user),
  }
}
