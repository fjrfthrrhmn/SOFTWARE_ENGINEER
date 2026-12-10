import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { requireRole } from "@/lib/auth"
import { DashboardShell } from "@/modules/dashboard/components/dashboard-shell"
import { LecturerMaterialsPage } from "@/modules/materials/components/lecturer-materials/lecturer-materials-page"
import { StudentMaterialsPage } from "@/modules/materials/components/student-materials/student-materials-page"
import {
  listCoursesForLecturer,
  listCoursesForStudent,
  listMaterialsForLecturer,
  listMaterialsForStudent,
} from "@/modules/materials/repository"
import { getUserProfile } from "@/modules/users/repository"

export const metadata: Metadata = {
  title: "StudentConnect | Materi Pembelajaran",
}

export default async function MaterialsRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string | string[] }>
}) {
  const params = await searchParams
  const initialCourseId =
    typeof params.course === "string" ? params.course : undefined
  const session = await requireRole(["dosen", "mahasiswa"])
  const user = await getUserProfile(session.userId)

  if (user?.role === "mahasiswa" && user.profile) {
    const [materials, courses] = await Promise.all([
      listMaterialsForStudent(user.profile.idProgramStudi),
      listCoursesForStudent(user.profile.idProgramStudi),
    ])

    return (
      <DashboardShell user={user}>
        <StudentMaterialsPage
          materials={materials}
          courses={courses}
          initialCourseId={initialCourseId}
        />
      </DashboardShell>
    )
  }

  if (!user || user.role !== "dosen" || !user.profile) redirect("/login")

  const [materials, courses] = await Promise.all([
    listMaterialsForLecturer(user.profile.id),
    listCoursesForLecturer(user.profile.id),
  ])

  return (
    <DashboardShell user={user}>
      <LecturerMaterialsPage
        materials={materials}
        courses={courses}
        initialCourseId={initialCourseId}
      />
    </DashboardShell>
  )
}
