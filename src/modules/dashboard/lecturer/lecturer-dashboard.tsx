import Link from "next/link"
import { IconArrowUpRight, IconClock, IconMapPin } from "@tabler/icons-react"
import type { MaterialCourseOption, MaterialListItem } from "@/modules/materials/types"
import { scheduleDisplayStatus, toDateKey } from "@/modules/schedules/filter-schedules"
import type { ScheduleListItem } from "@/modules/schedules/types"
import type { UserWithProfile } from "@/modules/users/types"
import { DashboardShell } from "../components/dashboard-shell"
import { formatDuration, jakartaDate, timeToMinutes } from "../utils"
import { StudentScheduleSection } from "../student/student-schedule-section"
import { StudentMaterialsSection } from "../student/student-materials-section"

type Props = {
  user: UserWithProfile & { role: "dosen" }
  schedules: ScheduleListItem[]
  materials: MaterialListItem[]
  courses: MaterialCourseOption[]
}

function isOnline(room: string) {
  return /zoom|online|daring|meet|teams/i.test(room)
}

export function LecturerDashboard({ user, schedules, materials, courses }: Props) {
  const now = jakartaDate()
  const todayKey = toDateKey(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const todayActive = schedules
    .filter((item) => item.tanggal === todayKey && scheduleDisplayStatus(item, now) === "aktif")
    .sort((a, b) => timeToMinutes(a.jamMulai) - timeToMinutes(b.jamMulai))

  const nextClass = todayActive.find((item) => timeToMinutes(item.jamMulai) >= nowMinutes) ?? todayActive[0] ?? null
  const minutesToNext = nextClass ? Math.max(0, timeToMinutes(nextClass.jamMulai) - nowMinutes) : 0
  const totalMinutes = todayActive.reduce((sum, item) => sum + Math.max(0, timeToMinutes(item.jamSelesai) - timeToMinutes(item.jamMulai)), 0)

  return (
    <DashboardShell user={user}>
      <section aria-label="Ringkasan hari ini" className="enter flex flex-col gap-2.5">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-primary-dark p-4 text-primary-foreground shadow-lg shadow-primary/25">
          <span aria-hidden className="absolute -top-10 -right-8 size-36 rounded-full bg-gradient-to-b from-primary-foreground/20 to-transparent" />
          <span aria-hidden className="absolute -right-2 -bottom-14 size-32 rounded-full bg-gradient-to-b from-primary-foreground/15 to-transparent" />
          <div className="relative flex items-start justify-between gap-3">
            <span className="inline-flex h-6 items-center rounded-xl bg-primary-foreground/20 px-2.5 text-[11px] font-bold">Kelas mengajar berikutnya</span>
            <Link href="/dashboard/schedule" aria-label="Lihat jadwal" className="flex size-8 items-center justify-center rounded-xl bg-primary-foreground/20 active:translate-y-px focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40">
              <IconArrowUpRight aria-hidden className="size-4" stroke={2.5} />
            </Link>
          </div>

          {nextClass ? (
            <>
              <h2 className="relative mt-3 text-xl leading-tight font-extrabold tracking-tight">{nextClass.namaMataKuliah}</h2>
              <p className="relative mt-0.5 text-sm opacity-90">{nextClass.kodeMataKuliah}</p>
              <div className="relative mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="flex h-7 items-center gap-1.5 rounded-xl bg-primary-foreground/15 px-2.5"><IconMapPin aria-hidden className="size-3" />{nextClass.ruangan}</span>
                <span className="flex h-7 items-center gap-1.5 rounded-xl bg-primary-foreground/15 px-2.5 tabular-nums"><IconClock aria-hidden className="size-3" />{nextClass.jamMulai} - {nextClass.jamSelesai}</span>
                <span className="flex h-7 items-center gap-1.5 rounded-xl bg-primary-foreground/15 px-2.5">{isOnline(nextClass.ruangan) ? "Daring" : "F2F"}</span>
              </div>
              <p className="relative mt-4 inline-flex h-8 items-center rounded-xl bg-gradient-to-b from-card to-primary-foreground px-3 text-xs font-bold text-primary-dark">
                {minutesToNext > 0 ? `Dimulai dalam ${formatDuration(minutesToNext)}` : "Sedang berlangsung / segera"}
              </p>
            </>
          ) : (
            <>
              <h2 className="relative mt-3 text-xl leading-tight font-extrabold tracking-tight">Tidak ada kelas mengajar hari ini</h2>
              <p className="relative mt-1 text-sm opacity-90">Gunakan waktu untuk cek materi atau jadwal berikutnya.</p>
              <Link href="/dashboard/schedule" className="relative mt-4 inline-flex h-8 items-center rounded-xl bg-gradient-to-b from-card to-primary-foreground px-3 text-xs font-bold text-primary-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40">Lihat jadwal</Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a href="#schedule-heading" className="group flex flex-col justify-between rounded-xl bg-gradient-to-br from-primary/10 to-card p-3 shadow-sm ring-1 ring-border transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Kelas hari ini</span>
              <span className="flex size-6 items-center justify-center rounded-xl bg-gradient-to-b from-primary-light/20 to-primary/20 text-primary"><IconArrowUpRight aria-hidden className="size-3.5" stroke={2.5} /></span>
            </div>
            <p className="mt-3 text-3xl leading-none font-extrabold tabular-nums">{todayActive.length}</p>
            <p className="mt-1.5 text-[11px] font-semibold text-muted-foreground">{totalMinutes > 0 ? `total ${formatDuration(totalMinutes)}` : "tidak ada kelas"}</p>
          </a>
          <Link href="/dashboard/materials" className="group flex flex-col justify-between rounded-xl bg-gradient-to-b from-card to-muted/60 p-3 shadow-sm ring-1 ring-border transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Total materi</span>
              <span className="flex size-6 items-center justify-center rounded-xl bg-gradient-to-b from-primary-light/20 to-primary/20 text-primary"><IconArrowUpRight aria-hidden className="size-3.5" stroke={2.5} /></span>
            </div>
            <p className="mt-3 text-3xl leading-none font-extrabold tabular-nums">{materials.length}</p>
            <p className="mt-1.5 text-[11px] font-semibold text-muted-foreground">dari {courses.length} mata kuliah</p>
          </Link>
        </div>
      </section>

      <StudentScheduleSection schedules={schedules} todayKey={todayKey} nowMinutes={nowMinutes} />
      <StudentMaterialsSection materials={materials} />
    </DashboardShell>
  )
}
