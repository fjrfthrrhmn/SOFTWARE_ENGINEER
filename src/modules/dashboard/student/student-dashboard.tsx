import Link from "next/link"
import { IconArrowUpRight, IconClock, IconMapPin } from "@tabler/icons-react"
import type {
  MaterialCourseOption,
  MaterialListItem,
} from "@/modules/materials/types"
import {
  scheduleDisplayStatus,
  toDateKey,
} from "@/modules/schedules/filter-schedules"
import type { ScheduleListItem } from "@/modules/schedules/types"
import type { UserWithProfile } from "@/modules/users/types"
import { DashboardShell } from "../components/dashboard-shell"
import { formatDuration, jakartaDate, timeToMinutes } from "../utils"
import { StudentScheduleSection } from "./student-schedule-section"
import { StudentMaterialsSection } from "./student-materials-section"

type StudentDashboardProps = {
  user: UserWithProfile & { role: "mahasiswa" }
  schedules: ScheduleListItem[]
  materials: MaterialListItem[]
  courses: MaterialCourseOption[]
}

function isOnline(room: string) {
  return /zoom|online|daring|meet|teams/i.test(room)
}

export function StudentDashboard({
  user,
  schedules,
  materials,
  courses,
}: StudentDashboardProps) {
  const now = jakartaDate()
  const todayKey = toDateKey(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const todayActive = schedules
    .filter(
      (item) =>
        item.tanggal === todayKey && scheduleDisplayStatus(item, now) === "aktif",
    )
    .sort((a, b) => timeToMinutes(a.jamMulai) - timeToMinutes(b.jamMulai))

  const nextClass =
    todayActive.find((item) => timeToMinutes(item.jamMulai) >= nowMinutes) ??
    todayActive[0] ??
    null
  const minutesToNext = nextClass
    ? Math.max(0, timeToMinutes(nextClass.jamMulai) - nowMinutes)
    : 0
  const totalMinutes = todayActive.reduce(
    (sum, item) =>
      sum + Math.max(0, timeToMinutes(item.jamSelesai) - timeToMinutes(item.jamMulai)),
    0,
  )

  const counts = new Map<number, number>()
  for (const material of materials) {
    counts.set(material.mataKuliahId, (counts.get(material.mataKuliahId) ?? 0) + 1)
  }
  const shelfCourses = courses
    .map((course) => ({ ...course, count: counts.get(course.id) ?? 0 }))
    .filter((course) => course.count > 0)

  return (
    <DashboardShell user={user}>
      <section aria-label="Ringkasan hari ini" className="enter flex flex-col gap-2.5" style={{ "--d": "90ms" } as React.CSSProperties}>
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-primary-dark p-4 text-primary-foreground shadow-lg shadow-primary/25">
          <span aria-hidden className="absolute -top-10 -right-8 size-36 rounded-full bg-gradient-to-b from-primary-foreground/20 to-transparent" />
          <span aria-hidden className="absolute -right-2 -bottom-14 size-32 rounded-full bg-gradient-to-b from-primary-foreground/15 to-transparent" />
          <div className="relative flex items-start justify-between gap-3">
            <span className="inline-flex h-6 items-center rounded-xl bg-primary-foreground/20 px-2.5 text-[11px] font-bold">
              Kelas berikutnya
            </span>
            <Link
              href="/dashboard/schedule"
              aria-label="Lihat jadwal"
              className="flex size-8 items-center justify-center rounded-xl bg-primary-foreground/20 active:translate-y-px focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              <IconArrowUpRight aria-hidden className="size-4" stroke={2.5} />
            </Link>
          </div>

          {nextClass ? (
            <>
              <h2 className="relative mt-3 text-xl leading-tight font-extrabold tracking-tight">
                {nextClass.namaMataKuliah}
              </h2>
              <p className="relative mt-0.5 text-sm opacity-90">{nextClass.dosenNama}</p>
              <div className="relative mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="flex h-7 items-center gap-1.5 rounded-xl bg-primary-foreground/15 px-2.5">
                  <IconMapPin aria-hidden className="size-3" />
                  {nextClass.ruangan}
                </span>
                <span className="flex h-7 items-center gap-1.5 rounded-xl bg-primary-foreground/15 px-2.5 tabular-nums">
                  <IconClock aria-hidden className="size-3" />
                  {nextClass.jamMulai} - {nextClass.jamSelesai}
                </span>
                <span className="flex h-7 items-center gap-1.5 rounded-xl bg-primary-foreground/15 px-2.5">
                  {isOnline(nextClass.ruangan) ? "Daring" : "F2F"}
                </span>
              </div>
              <p className="relative mt-4 inline-flex h-8 items-center rounded-xl bg-gradient-to-b from-card to-primary-foreground px-3 text-xs font-bold text-primary-dark">
                {minutesToNext > 0
                  ? `Dimulai dalam ${formatDuration(minutesToNext)}`
                  : "Sedang berlangsung / segera"}
              </p>
            </>
          ) : (
            <>
              <h2 className="relative mt-3 text-xl leading-tight font-extrabold tracking-tight">
                Tidak ada kelas hari ini
              </h2>
              <p className="relative mt-1 text-sm opacity-90">
                Gunakan waktu untuk cek materi atau jadwal berikutnya.
              </p>
              <Link
                href="/dashboard/schedule"
                className="relative mt-4 inline-flex h-8 items-center rounded-xl bg-gradient-to-b from-card to-primary-foreground px-3 text-xs font-bold text-primary-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
              >
                Lihat jadwal
              </Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="#schedule-heading"
            className="group flex flex-col justify-between rounded-xl bg-gradient-to-br from-primary/10 to-card p-3 shadow-sm ring-1 ring-border transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Kelas hari ini</span>
              <span className="flex size-6 items-center justify-center rounded-xl bg-gradient-to-b from-primary-light/20 to-primary/20 text-primary">
                <IconArrowUpRight aria-hidden className="size-3.5" stroke={2.5} />
              </span>
            </div>
            <p className="mt-3 text-3xl leading-none font-extrabold tabular-nums">{todayActive.length}</p>
            <p className="mt-1.5 text-[11px] font-semibold text-muted-foreground">
              {totalMinutes > 0 ? `total ${formatDuration(totalMinutes)}` : "tidak ada kelas"}
            </p>
          </a>
          <Link
            href="/dashboard/materials"
            className="group flex flex-col justify-between rounded-xl bg-gradient-to-b from-card to-muted/60 p-3 shadow-sm ring-1 ring-border transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Total materi</span>
              <span className="flex size-6 items-center justify-center rounded-xl bg-gradient-to-b from-primary-light/20 to-primary/20 text-primary">
                <IconArrowUpRight aria-hidden className="size-3.5" stroke={2.5} />
              </span>
            </div>
            <p className="mt-3 text-3xl leading-none font-extrabold tabular-nums">{materials.length}</p>
            <p className="mt-1.5 text-[11px] font-semibold text-muted-foreground">
              dari {courses.length} mata kuliah
            </p>
          </Link>
        </div>
      </section>

      <StudentScheduleSection schedules={schedules} todayKey={todayKey} nowMinutes={nowMinutes} />

      <section aria-labelledby="shelf-heading">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="shelf-heading" className="text-base font-bold tracking-tight">
            Rak materi kuliahmu
          </h2>
          <Link
            href="/dashboard/materials"
            className="shrink-0 rounded-lg text-xs font-bold text-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          >
            Buka rak
          </Link>
        </div>

        {shelfCourses.length ? (
          <>
            <div className="no-scrollbar -mx-5 mt-3 overflow-x-auto px-5 pt-2 sm:-mx-6 sm:px-6">
              <div className="w-max">
                <ul role="list" className="spine-list flex items-end gap-2.5">
                  {shelfCourses.map((course, index) => (
                    <li key={course.id}>
                      <Link
                        href={`/dashboard/materials?course=${course.id}`}
                        aria-label={`Buka materi ${course.namaMataKuliah}`}
                        className="spine spine-in"
                        style={{ "--i": index } as React.CSSProperties}
                      >
                        <span className="spine-code">{course.kodeMataKuliah}</span>
                        <span className="spine-title">{course.namaMataKuliah}</span>
                        <span className="spine-count">{course.count} materi</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div aria-hidden className="shelf-ledge -mt-1" />
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
              Ketuk buku untuk membuka materi mata kuliah itu.
            </p>
          </>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-border bg-gradient-to-b from-card/80 to-muted/60 p-5 text-center text-sm text-muted-foreground">
            Belum ada materi di kurikulum Anda.
          </p>
        )}
      </section>

      <StudentMaterialsSection materials={materials} />
    </DashboardShell>
  )
}
