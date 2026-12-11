"use client"

import type { ScheduleListItem } from "../../types"
import { useStudentSchedule } from "../../hooks/use-student-schedule"
import { StudentScheduleStats } from "../student-schedule/student-schedule-stats"
import { StudentScheduleToolbar } from "../student-schedule/student-schedule-toolbar"
import { StudentScheduleViewToggle } from "../student-schedule/student-schedule-view-toggle"
import { StudentScheduleMonthCalendar } from "../student-schedule/student-schedule-month-calendar"
import { StudentScheduleDayList } from "../student-schedule/student-schedule-day-list"
import { StudentScheduleWeekList } from "../student-schedule/student-schedule-week-list"
import { StudentScheduleSearchDrawer } from "../student-schedule/student-schedule-search-drawer"
import { LecturerScheduleHero } from "./lecturer-schedule-hero"
import { LecturerScheduleFilterDrawer } from "./lecturer-schedule-filter-drawer"

type Props = { schedules: ScheduleListItem[]; initialDate?: string; initialMonth?: string; initialQuery?: string }

export function LecturerSchedulePage({ schedules, initialDate, initialMonth, initialQuery }: Props) {
  const m = useStudentSchedule(schedules, { initialDate, initialMonth, initialQuery })
  const filterNote = [...m.filterDays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => m.dayNames[d]).join(", ")

  return (
    <div className="space-y-5">
      <LecturerScheduleHero todayLabel={m.formatTodayLabel()} />
      <StudentScheduleStats todayCount={m.stats.todayCount} weekCount={m.stats.weekCount} sks={m.stats.sks} />
      <StudentScheduleToolbar
        query={m.query}
        onQueryChange={m.setQuery}
        onSubmit={m.submitSearch}
        onOpenFilter={() => m.setFilterOpen(true)}
        activeFilterCount={m.filterDays.size}
      />

      <section aria-label="Tampilan jadwal" className="space-y-4">
        <StudentScheduleViewToggle value={m.view} onChange={m.setView} />
        {m.view === "calendar" ? (
          <div>
            <StudentScheduleMonthCalendar
              monthLabel={m.monthLabel}
              cells={m.cells}
              selectedDate={m.selectedDate}
              todayKey={m.todayKey}
              monthDots={m.monthDots}
              onPrev={() => m.shiftMonthBy(-1)}
              onNext={() => m.shiftMonthBy(1)}
              onSelect={m.jumpToDate}
              formatAria={m.formatAria}
              countForDate={(key) => m.byDate.get(key)?.length ?? 0}
            />
            <StudentScheduleDayList
              title={m.formatDayShort(m.selectedDate)}
              events={m.selectedEvents}
              isToday={m.isToday(m.selectedDate)}
              nowMinutes={m.nowMinutes}
              filteredEmpty={m.filterDays.size > 0}
            />
          </div>
        ) : (
          <StudentScheduleWeekList
            weekLabel={m.weekLabel}
            days={m.weekDays}
            nowMinutes={m.nowMinutes}
            onPrev={() => m.shiftWeek(-1)}
            onNext={() => m.shiftWeek(1)}
            onToday={() => m.jumpToDate(m.todayKey)}
          />
        )}
      </section>

      <LecturerScheduleFilterDrawer
        open={m.filterOpen}
        onOpenChange={m.setFilterOpen}
        days={m.filterDays}
        onApply={(days) => m.applyFilters(days, "")}
        onReset={() => { m.resetFilters(); m.setFilterOpen(false) }}
      />
      <StudentScheduleSearchDrawer
        open={m.searchOpen}
        onOpenChange={m.setSearchOpen}
        query={m.query}
        results={m.searchResults}
        todayKey={m.todayKey}
        nowMinutes={m.nowMinutes}
        filterNote={filterNote}
      />
    </div>
  )
}
