import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { requireRole } from "@/lib/auth"
import { DashboardShell } from "@/modules/dashboard/components/dashboard-shell"
import { SchedulesPage } from "@/modules/schedules/components/schedules-page"
import { StudentSchedulePage } from "@/modules/schedules/components/student-schedule/student-schedule-page"
import { LecturerSchedulePage } from "@/modules/schedules/components/lecturer-schedule/lecturer-schedule-page"
import {
  listCurriculumOptions,
  listSchedules,
  listStudyPrograms,
} from "@/modules/schedules/repository"
import type { ScheduleActor } from "@/modules/schedules/types"
import { getUserProfile } from "@/modules/users/repository"
import type { UserWithProfile } from "@/modules/users/types"

export const metadata: Metadata = {
  title: "StudentConnect | Jadwal",
}

function actorFromUser(user: UserWithProfile): ScheduleActor {
  if (user.role === "mahasiswa") {
    return {
      role: "mahasiswa",
      idProgramStudi: user.profile?.idProgramStudi ?? null,
    }
  }

  if (user.role === "dosen") {
    return { role: "dosen", idDosen: user.profile?.id ?? null }
  }

  return { role: "admin" }
}

export default async function JadwalPage() {
  const session = await requireRole(["admin", "mahasiswa", "dosen"])
  const user = await getUserProfile(session.userId)

  if (!user) redirect("/login")

  const [schedules, curriculumOptions, studyPrograms] = await Promise.all([
    listSchedules(actorFromUser(user)),
    listCurriculumOptions(),
    listStudyPrograms(),
  ])

  return (
    <DashboardShell user={user}>
      {user.role === "mahasiswa" ? (
        <StudentSchedulePage schedules={schedules} />
      ) : user.role === "dosen" ? (
        <LecturerSchedulePage schedules={schedules} />
      ) : (
        <SchedulesPage
          data={schedules}
          curriculumOptions={curriculumOptions}
          studyPrograms={studyPrograms}
          canManage
        />
      )}
    </DashboardShell>
  )
}
