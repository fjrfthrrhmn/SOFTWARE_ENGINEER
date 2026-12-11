import type { CurriculumOption } from "@/modules/schedules/types"
import type {
  StudyProgramOption,
  UserRoleCounts,
  UserWithProfile,
} from "@/modules/users/types"
import { DashboardShell } from "../components/dashboard-shell"
import { AdminOverview } from "./components/overview"
import { AdminQuickActions } from "./components/quick-actions"

export function AdminDashboard({
  user,
  counts,
  dataCounts,
  studyPrograms,
  curriculumOptions,
  selectedDate,
}: {
  user: UserWithProfile & { role: "admin" }
  counts: UserRoleCounts
  dataCounts: { prodi: number; materi: number; jadwalAktif: number }
  studyPrograms: StudyProgramOption[]
  curriculumOptions: CurriculumOption[]
  selectedDate: string
}) {
  return (
    <DashboardShell user={user}>
      <AdminOverview counts={counts} dataCounts={dataCounts} />
      <AdminQuickActions
        studyPrograms={studyPrograms}
        curriculumOptions={curriculumOptions}
        selectedDate={selectedDate}
      />
    </DashboardShell>
  )
}
