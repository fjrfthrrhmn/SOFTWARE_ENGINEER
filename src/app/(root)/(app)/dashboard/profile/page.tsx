import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { requireRole } from "@/lib/auth"
import { ProfilePage } from "@/modules/profile/components/profile-page"
import { buildProfileView } from "@/modules/profile/utils"
import { getUserProfile } from "@/modules/users/repository"

export const metadata: Metadata = {
  title: "StudentConnect | Profil",
}

export default async function ProfilPage() {
  const session = await requireRole(["mahasiswa", "dosen", "admin"])
  const user = await getUserProfile(session.userId)

  if (!user) redirect("/login")

  return <ProfilePage view={buildProfileView(user)} />
}
