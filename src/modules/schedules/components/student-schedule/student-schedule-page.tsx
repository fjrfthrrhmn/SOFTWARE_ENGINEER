"use client"

import type { ScheduleListItem } from "../../types"
import { useStudentSchedule } from "../../hooks/use-student-schedule"
import { StudentScheduleHero } from "./student-schedule-hero"
import { StudentScheduleStats } from "./student-schedule-stats"
import { StudentScheduleToolbar } from "./student-schedule-toolbar"
import { StudentScheduleViewToggle } from "./student-schedule-view-toggle"
import { StudentScheduleMonthCalendar } from "./student-schedule-month-calendar"
import { StudentScheduleDayList } from "./student-schedule-day-list"
import { StudentScheduleWeekList } from "./student-schedule-week-list"
import { StudentScheduleFilterDrawer } from "./student-schedule-filter-drawer"
import { StudentScheduleSearchDrawer } from "./student-schedule-search-drawer"

type Props = {
  schedules: ScheduleListItem[]
  initialDate?: string
  initialMonth?: string
  initialQuery?: string
}

export function StudentSchedulePage({ schedules, initialDate, initialMonth, initialQuery }: Props) {
  const m = useStudentSchedule(schedules, { initialDate, initialMonth, initialQuery })

  const filterNote = [
    ...[...m.filterDays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => m.dayNames[d]),
    ...(m.filterDosen ? [m.filterDosen] : []),
  ].join(", ")

  return (
    <div className="space-y-5">
      <StudentScheduleHero todayLabel={m.formatTodayLabel()} />

      <StudentScheduleStats
        todayCount={m.stats.todayCount}
        weekCount={m.stats.weekCount}
        sks={m.stats.sks}
      />

      <StudentScheduleToolbar
        query={m.query}
        onQueryChange={m.setQuery}
        onSubmit={m.submitSearch}
        onOpenFilter={() => m.setFilterOpen(true)}
        activeFilterCount={m.activeFilterCount}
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
              filteredEmpty={m.activeFilterCount > 0}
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

      <StudentScheduleFilterDrawer
        open={m.filterOpen}
        onOpenChange={m.setFilterOpen}
        days={m.filterDays}
        dosen={m.filterDosen}
        dosenOptions={m.dosenOptions}
        onApply={m.applyFilters}
        onReset={m.resetFilters}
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
