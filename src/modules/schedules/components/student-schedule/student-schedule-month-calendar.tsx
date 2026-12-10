"use client"

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

type Cell = { key: string; day: number; inMonth: boolean }

type Props = {
  monthLabel: string
  cells: Cell[]
  selectedDate: string
  todayKey: string
  monthDots: Set<string>
  onPrev: () => void
  onNext: () => void
  onSelect: (key: string) => void
  formatAria: (key: string) => string
  countForDate: (key: string) => number
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentScheduleMonthCalendar({
  monthLabel, cells, selectedDate, todayKey, monthDots,
  onPrev, onNext, onSelect, formatAria, countForDate,
}: Props) {
  const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

  return (
    <div className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-border">
      <div className="flex items-center justify-between gap-2">
        <button type="button" aria-label="Bulan sebelumnya" onClick={onPrev}
          className={`flex size-9 items-center justify-center rounded-full bg-muted active:translate-y-px ${ring}`}>
          <IconChevronLeft aria-hidden className="size-4" />
        </button>
        <h2 className="text-sm font-bold capitalize">{monthLabel}</h2>
        <button type="button" aria-label="Bulan berikutnya" onClick={onNext}
          className={`flex size-9 items-center justify-center rounded-full bg-muted active:translate-y-px ${ring}`}>
          <IconChevronRight aria-hidden className="size-4" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground" aria-hidden>
        {weekdays.map((d) => <span key={d}>{d}</span>)}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {cells.map((cell) => {
          if (!cell.inMonth) return <span key={cell.key} aria-hidden className="h-11" />
          const selected = cell.key === selectedDate
          const isToday = cell.key === todayKey
          const has = monthDots.has(cell.key)
          const count = countForDate(cell.key)
          return (
            <button
              key={cell.key}
              type="button"
              aria-pressed={selected}
              aria-label={`${formatAria(cell.key)}, ${count} kelas`}
              onClick={() => onSelect(cell.key)}
              className={cn(
                `mx-auto flex h-11 w-10 flex-col items-center justify-center rounded-lg text-sm font-semibold tabular-nums transition-colors ${ring}`,
                selected && "bg-linear-to-b from-primary to-primary-dark text-primary-foreground",
                !selected && isToday && "text-primary ring-1 ring-primary",
                !selected && !isToday && "hover:bg-muted",
              )}
            >
              {cell.day}
              <span className="mt-0.5 flex h-1 gap-0.5">
                {has ? <span className={cn("size-1 rounded-full", selected ? "bg-primary-foreground" : "bg-primary")} /> : null}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
