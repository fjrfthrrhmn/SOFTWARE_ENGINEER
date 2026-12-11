"use client"

import { useMemo } from "react"
import Image from "next/image"
import {
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconInfoCircle,
  IconMapPin,
  IconPlus,
} from "@tabler/icons-react"
import {
  addDaysKey,
  calendarCells,
  formatFullDate,
  formatMonth,
  isDateDisabled,
  scheduleDisplayStatus,
  shiftMonth,
} from "@/modules/schedules/filter-schedules"
import type {
  ScheduleListItem,
  ScheduleOccurrence,
} from "@/modules/schedules/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { AdminScheduleActions } from "./admin-schedule-actions"

const weekdays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]
const numberFormat = new Intl.NumberFormat("id-ID")

type AdminScheduleCalendarProps = {
  monthKey: string
  selectedDate: string
  todayKey: string
  from: string
  to: string
  monthEvents: ScheduleOccurrence[]
  dayEvents: ScheduleOccurrence[]
  canManage: boolean
  onMonthChange: (monthKey: string) => void
  onDateChange: (dateKey: string) => void
  onEdit: (schedule: ScheduleListItem) => void
  onAdd: () => void
}

export function AdminScheduleCalendar({
  monthKey,
  selectedDate,
  todayKey,
  from,
  to,
  monthEvents,
  dayEvents,
  canManage,
  onMonthChange,
  onDateChange,
  onEdit,
  onAdd,
}: AdminScheduleCalendarProps) {
  const cells = useMemo(() => calendarCells(monthKey), [monthKey])
  const dots = useMemo(() => {
    const map = new Map<string, "aktif" | "selesai" | "dibatalkan">()
    const priority = { aktif: 3, selesai: 2, dibatalkan: 1 } as const
    for (const event of monthEvents) {
      const status = scheduleDisplayStatus(event)
      const current = map.get(event.tanggal)
      if (!current || priority[status] > priority[current]) {
        map.set(event.tanggal, status)
      }
    }
    return map
  }, [monthEvents])

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const event of monthEvents) {
      map.set(event.tanggal, (map.get(event.tanggal) ?? 0) + 1)
    }
    return map
  }, [monthEvents])

  return (
    <section className="space-y-3" aria-labelledby="calendar-heading">
      <div className="rounded-lg bg-card p-3 shadow-sm ring-1 ring-border sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="calendar-heading" className="text-sm font-bold tracking-tight">
            {formatMonth(monthKey)}
          </h2>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Bulan sebelumnya"
              onClick={() => onMonthChange(shiftMonth(monthKey, -1))}
            >
              <IconChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Bulan berikutnya"
              onClick={() => onMonthChange(shiftMonth(monthKey, 1))}
            >
              <IconChevronRight aria-hidden />
            </Button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted-foreground"
        >
          {weekdays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            if (!cell.inMonth) {
              return <span key={cell.key} aria-hidden="true" className="aspect-square" />
            }

            const selected = cell.key === selectedDate
            const isToday = cell.key === todayKey
            const disabled = isDateDisabled(cell.key, from, to)
            const dot = dots.get(cell.key)
            const count = counts.get(cell.key) ?? 0

            return (
              <button
                key={cell.key}
                type="button"
                data-date={cell.key}
                aria-pressed={selected}
                aria-label={`${formatFullDate(cell.key)}, ${count} jadwal`}
                disabled={disabled}
                onClick={() => onDateChange(cell.key)}
                className={cn(
                  "flex aspect-square min-h-10 w-full flex-col rounded-xl items-center justify-center gap-1 text-xs font-bold transition active:translate-y-px focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-35",
                  selected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground hover:bg-muted",
                  isToday && !selected ? "ring-2 ring-primary/50 rounded-xl" : "",
                )}
              >
                <span className="tabular-nums">{cell.day}</span>
                    <span className="flex h-1 items-center justify-center">
                      {dot ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1 rounded-full",
                            dot === "aktif"
                              ? "bg-primary"
                              : dot === "selesai"
                                ? "bg-emerald-500"
                                : "bg-muted-foreground/50",
                            selected ? "!bg-primary-foreground" : "",
                          )}
                        />
                      ) : null}
                    </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary" />
              Jadwal aktif
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Selesai
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-muted-foreground/50" />
              Dibatalkan
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onDateChange(todayKey)}
            >
              Hari ini
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onDateChange(addDaysKey(todayKey, 1))}
            >
              Besok
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <h2 id="day-heading" className="text-base font-bold tracking-tight">
          Jadwal {formatFullDate(selectedDate)}
        </h2>
        <Badge variant="secondary" className="rounded-full tabular-nums">
          {numberFormat.format(dayEvents.length)} jadwal
        </Badge>
      </div>

      {dayEvents.length ? (
        <div className="flex flex-col gap-2.5">
          {dayEvents.map((event) => {
            const status = scheduleDisplayStatus(event)
            const active = status === "aktif"

            return (
              <article
                key={`${event.id}-${event.tanggal}`}
                className="rounded-lg bg-card p-3 shadow-sm ring-1 ring-border"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">
                      {event.namaMataKuliah}
                    </h3>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {event.dosenNama}
                    </p>
                  </div>
                  <Badge
                    variant={active ? "default" : "secondary"}
                    className={cn(
                      "rounded-full",
                      status === "selesai" && "bg-emerald-500/10 text-emerald-700",
                    )}
                  >
                    {status === "aktif"
                      ? "Aktif"
                      : status === "selesai"
                        ? "Selesai"
                        : "Dibatalkan"}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-foreground/70">
                  <span className="flex items-center gap-1">
                    <IconClock aria-hidden className="size-3" />
                    <span className="tabular-nums">
                      {event.jamMulai} – {event.jamSelesai}
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <IconMapPin aria-hidden className="size-3" />
                    {event.ruangan}
                  </span>
                  <span className="flex items-center gap-1">
                    <IconInfoCircle aria-hidden className="size-3" />
                    {event.programStudiNama}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                  <span className="text-[10px] font-bold text-muted-foreground">
                    {event.kodeMataKuliah}
                  </span>
                  {canManage ? (
                    <AdminScheduleActions schedule={event} onEdit={onEdit} />
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-lg bg-card p-8 text-center shadow-sm ring-1 ring-border">
          <Image
            src="/brand/data-not-found.png"
            alt=""
            width={64}
            height={64}
            className="mx-auto size-32 object-contain opacity-80"
          />
          <p className="mt-3 text-sm font-bold">
            Belum ada jadwal pada tanggal ini.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pilih tanggal lain atau tambah jadwal baru.
          </p>
          {canManage ? (
            <Button type="button" size="sm" className="mt-4" onClick={onAdd}>
              <IconPlus aria-hidden />
              Tambah Jadwal
            </Button>
          ) : null}
        </div>
      )}
    </section>
  )
}
