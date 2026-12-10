"use client"

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react"
import type { StudentScheduleEvent } from "../../hooks/use-student-schedule"
import { StudentScheduleClassCard } from "./student-schedule-class-card"

type DayGroup = {
  key: string
  label: string
  isToday: boolean
  events: StudentScheduleEvent[]
}

type Props = {
  weekLabel: string
  days: DayGroup[]
  nowMinutes: number
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentScheduleWeekList({ weekLabel, days, nowMinutes, onPrev, onNext, onToday }: Props) {
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2 rounded-3xl bg-card p-2.5 shadow-sm ring-1 ring-border">
        <button type="button" aria-label="Minggu sebelumnya" onClick={onPrev}
          className={`flex size-9 items-center justify-center rounded-full bg-muted active:translate-y-px ${ring}`}>
          <IconChevronLeft aria-hidden className="size-4" />
        </button>
        <div className="text-center">
          <h2 className="text-sm font-bold">{weekLabel}</h2>
        </div>
        <button type="button" aria-label="Minggu berikutnya" onClick={onNext}
          className={`flex size-9 items-center justify-center rounded-full bg-muted active:translate-y-px ${ring}`}>
          <IconChevronRight aria-hidden className="size-4" />
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-6">
        {days.map((day) => (
          <section key={day.key} aria-label={day.label}>
            <div className="flex items-center justify-between gap-2">
              <h3 className={`flex items-center gap-2 text-sm font-bold ${day.isToday ? "bg-linear-to-b from-primary to-primary-dark text-primary-foreground px-2.5 py-1 rounded-2xl" : ""}`}>
                {day.label}
              </h3>
              <span className="text-[11px] font-semibold text-muted-foreground">{day.events.length} kelas</span>
            </div>
            <div className="mt-2 flex flex-col gap-2.5">
              {day.events.length ? (
                day.events.map((item) => (
                  <StudentScheduleClassCard
                    key={`${item.id}-${item.tanggal}`}
                    item={item}
                    isToday={day.isToday}
                    nowMinutes={nowMinutes}
                  />
                ))
              ) : (
                <p className="rounded-xl bg-muted/50 px-3 py-3 text-xs text-muted-foreground ring-1 ring-border/60">
                  Tidak ada kelas
                </p>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
