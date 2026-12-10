"use client"

import { useMemo, useState } from "react"
import { useQueryStates } from "nuqs"
import { Plus, Search } from "reicon-react"
import {
  monthSummary,
  occurrencesForDate,
  occurrencesForMonth,
  parseDateKey,
  toDateKey,
  toMonthKey,
} from "@/modules/schedules/filter-schedules"
import { scheduleFiltersParsers } from "@/modules/schedules/search-params"
import type {
  CurriculumOption,
  ScheduleFilters,
  ScheduleListItem,
  StudyProgramOption,
} from "@/modules/schedules/types"
import { Button } from "@/shared/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group"
import { Toaster } from "@/shared/components/ui/toast"
import { ScheduleCalendar } from "./schedule-calendar"
import { ScheduleFilterDrawer } from "./schedule-filter-drawer"
import { ScheduleFormDrawer } from "./schedule-form-drawer"

type SchedulesPageProps = {
  data: ScheduleListItem[]
  curriculumOptions: CurriculumOption[]
  studyPrograms: StudyProgramOption[]
  canManage: boolean
  title?: string
  description?: string
}

export function SchedulesPage({
  data,
  curriculumOptions,
  studyPrograms,
  canManage,
  title = "Kelola Jadwal",
  description = "Atur jadwal perkuliahan dan cegah bentrok ruangan serta dosen.",
}: SchedulesPageProps) {
  const [filters, setFilters] = useQueryStates(scheduleFiltersParsers)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ScheduleListItem | null>(null)

  const now = useMemo(() => new Date(), [])
  const todayKey = useMemo(() => toDateKey(now), [now])
  const selectedDate =
    filters.date && parseDateKey(filters.date) ? filters.date : todayKey
  const monthKey =
    filters.month && parseDateKey(`${filters.month}-01`)
      ? filters.month
      : toMonthKey(parseDateKey(todayKey) ?? now)

  const monthEvents = useMemo(
    () => occurrencesForMonth(data, filters, monthKey, now),
    [data, filters, monthKey, now],
  )
  const dayEvents = useMemo(
    () => occurrencesForDate(data, filters, selectedDate, now),
    [data, filters, selectedDate, now],
  )
  const summary = useMemo(() => monthSummary(data, monthKey, now), [data, monthKey, now])

  function updateFilters(updates: Partial<ScheduleFilters>) {
    const next = { ...filters, ...updates }

    if (next.from && next.to && next.from > next.to) {
      void setFilters({
        ...updates,
        from: next.to,
        to: next.from,
        date: next.to,
        month: next.to.slice(0, 7),
      })
      return
    }

    if (updates.from && parseDateKey(updates.from)) {
      void setFilters({
        ...updates,
        date: updates.from,
        month: updates.from.slice(0, 7),
      })
      return
    }

    void setFilters(updates)
  }

  function jumpToDate(dateKey: string) {
    void setFilters({ date: dateKey, month: dateKey.slice(0, 7) })
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(schedule: ScheduleListItem) {
    setEditing(schedule)
    setFormOpen(true)
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col items-start gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {canManage ? (
          <Button
            id="add-schedule"
            type="button"
            className="shrink-0 w-full"
            onClick={openCreate}
          >
            <Plus aria-hidden />
            Tambah Jadwal
          </Button>
        ) : null}
      </section>

      <div className="h-px border-border border" />

      <section className="space-y-3" aria-labelledby="toolbar-heading">
        <h2 id="toolbar-heading" className="sr-only">
          Pencarian dan filter jadwal
        </h2>

        <div className="flex items-center gap-2">
          <InputGroup className="flex-1">
            <InputGroupInput
              aria-label="Cari mata kuliah, kode, dosen, atau ruangan"
              placeholder="Cari mata kuliah, kode, atau ruangan"
              value={filters.q}
              onChange={(event) => void setFilters({ q: event.target.value })}
            />
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
          </InputGroup>

          <ScheduleFilterDrawer
            filters={filters}
            studyPrograms={studyPrograms}
            onFiltersChange={updateFilters}
            onReset={() => void setFilters(null)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-muted-foreground">
          <span>
            <span className="font-extrabold text-foreground tabular-nums">
              {summary.total}
            </span>{" "}
            jadwal bulan ini
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="tabular-nums">{summary.active}</span> aktif
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            <span className="tabular-nums">{summary.completed}</span> selesai
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-muted-foreground" />
            <span className="tabular-nums">{summary.cancelled}</span> dibatalkan
          </span>
        </div>
      </section>

      <ScheduleCalendar
        monthKey={monthKey}
        selectedDate={selectedDate}
        todayKey={todayKey}
        from={filters.from}
        to={filters.to}
        monthEvents={monthEvents}
        dayEvents={dayEvents}
        canManage={canManage}
        onMonthChange={(month) => void setFilters({ month })}
        onDateChange={jumpToDate}
        onEdit={openEdit}
        onAdd={openCreate}
      />

      {canManage ? (
        <ScheduleFormDrawer
          mode={editing ? "update" : "create"}
          schedule={editing}
          curriculumOptions={curriculumOptions}
          selectedDate={selectedDate}
          open={formOpen}
          onOpenChange={setFormOpen}
        />
      ) : null}

      <Toaster />
    </div>
  )
}
