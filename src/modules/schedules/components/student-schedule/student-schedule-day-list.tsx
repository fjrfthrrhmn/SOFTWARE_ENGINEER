"use client"

import Image from "next/image"
import type { StudentScheduleEvent } from "../../hooks/use-student-schedule"
import { StudentScheduleClassCard } from "./student-schedule-class-card"

type Props = {
  title: string
  events: StudentScheduleEvent[]
  isToday: boolean
  nowMinutes: number
  filteredEmpty: boolean
}

export function StudentScheduleDayList({ title, events, isToday, nowMinutes, filteredEmpty }: Props) {
  return (
    <div className="mt-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight">{title}</h2>
        <span className="text-xs font-semibold text-muted-foreground">{events.length} kelas</span>
      </div>
      <div className="mt-3 flex flex-col gap-2.5">
        {events.length ? (
          events.map((item) => (
            <StudentScheduleClassCard
              key={`${item.id}-${item.tanggal}`}
              item={item}
              isToday={isToday}
              nowMinutes={nowMinutes}
            />
          ))
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-muted/50 px-4 py-6 text-center ring-1 ring-border/60">
            <Image src="/brand/data-not-found.png" alt="" width={96} height={96} className="size-24 object-contain opacity-80" />
            <p className="text-xs leading-5 text-muted-foreground">
              {filteredEmpty
                ? "Tidak ada kelas yang cocok dengan filter di tanggal ini."
                : "Tidak ada kelas di tanggal ini. Waktunya istirahat atau mengulang materi."}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
