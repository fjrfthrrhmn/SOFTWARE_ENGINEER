"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { AdminScheduleFormDrawer } from "@/modules/schedules/components/admin-schedule/admin-schedule-form-drawer"
import type { CurriculumOption } from "@/modules/schedules/types"
import { UserFormDrawer } from "@/modules/users/components/user-form-drawer"
import type { StudyProgramOption } from "@/modules/users/types"
import { Button } from "@/shared/components/ui/button"

const actions = [
  {
    drawer: "user",
    title: "Tambah Pengguna",
    description: "Buat akun mahasiswa atau dosen baru.",
    image: "/brand/user.png",
  },
  {
    drawer: "schedule",
    title: "Tambah Jadwal Kuliah",
    description: "Atur kelas, ruang, dan waktu kuliah.",
    image: "/brand/calendar.png",
  },
] as const

type ActiveDrawer = (typeof actions)[number]["drawer"] | null

export function AdminQuickActions({
  studyPrograms,
  curriculumOptions,
  selectedDate,
}: {
  studyPrograms: StudyProgramOption[]
  curriculumOptions: CurriculumOption[]
  selectedDate: string
}) {
  const router = useRouter()
  const [active, setActive] = useState<ActiveDrawer>(null)

  return (
    <section aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading" className="text-base font-bold tracking-tight">
        Aksi cepat
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <Button
            key={action.title}
            type="button"
            variant="outline"
            className="h-auto flex-col items-start gap-3 rounded-xl p-4 text-left whitespace-normal shadow-sm dark:bg-card"
            onClick={() => setActive(action.drawer)}
          >
            <span className="rounded-full bg-linear-to-b from-zinc-200 to-transparent p-2">
              <Image
                src={action.image}
                alt=""
                width={48}
                height={48}
                className="size-12 object-contain drop-shadow-sm"
              />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold">{action.title}</span>
              <span className="mt-1 block text-xs leading-5 font-normal text-muted-foreground">
                {action.description}
              </span>
            </span>
          </Button>
        ))}
      </div>

      <UserFormDrawer
        mode="create"
        user={null}
        studyPrograms={studyPrograms}
        open={active === "user"}
        onOpenChange={(open) => setActive(open ? "user" : null)}
        onSuccess={() => router.push("/dashboard/users")}
      />

      <AdminScheduleFormDrawer
        mode="create"
        schedule={null}
        curriculumOptions={curriculumOptions}
        selectedDate={selectedDate}
        open={active === "schedule"}
        onOpenChange={(open) => setActive(open ? "schedule" : null)}
        onSuccess={() => router.push("/dashboard/schedule")}
      />
    </section>
  )
}
