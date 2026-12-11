"use client"

import { useMemo, useState } from "react"
import {
  addDays,
  endOfWeek,
  format,
  startOfWeek,
} from "date-fns"
import { id as idLocale } from "date-fns/locale/id"
import {
  parseDateKey,
  scheduleDisplayStatus,
  shiftMonth,
  toDateKey,
  toMonthKey,
} from "../filter-schedules"
import type { ScheduleListItem } from "../types"

export type StudentScheduleView = "calendar" | "week"

export type StudentScheduleEvent = ScheduleListItem & {
  displayStatus: "aktif" | "selesai" | "dibatalkan"
}

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]

function dow(dateKey: string) {
  return (parseDateKey(dateKey) ?? new Date()).getDay()
}

function minutes(t: string) {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

type Initial = { initialDate?: string; initialMonth?: string; initialQuery?: string }

export function useStudentSchedule(schedules: ScheduleListItem[], initial: Initial = {}) {
  const now = useMemo(() => new Date(), [])
  const todayKey = toDateKey(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const initialSelected = initial.initialDate && parseDateKey(initial.initialDate) ? initial.initialDate : todayKey
  const initialMonthKey = initial.initialMonth && parseDateKey(`${initial.initialMonth}-01`) ? initial.initialMonth : toMonthKey(parseDateKey(initialSelected) ?? now)
  const initialQuery = initial.initialQuery ?? ""

  const [view, setView] = useState<StudentScheduleView>("calendar")
  const [monthKey, setMonthKey] = useState(initialMonthKey)
  const [selectedDate, setSelectedDate] = useState(initialSelected)
  const [weekStart, setWeekStart] = useState(() =>
    toDateKey(startOfWeek(parseDateKey(initialSelected) ?? now, { weekStartsOn: 1 })),
  )
  const [query, setQuery] = useState(initialQuery)
  const [filterDays, setFilterDays] = useState<Set<number>>(new Set())
  const [filterDosen, setFilterDosen] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)

  const dosenOptions = useMemo(
    () => [...new Set(schedules.map((s) => s.dosenNama))].sort((a, b) => a.localeCompare(b, "id")),
    [schedules],
  )

  const base = useMemo(() => {
    return schedules
      .map((item) => ({
        ...item,
        displayStatus: scheduleDisplayStatus(item, now),
      }))
      .filter((item) => item.displayStatus !== "dibatalkan")
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.jamMulai.localeCompare(b.jamMulai) || a.id - b.id)
  }, [schedules, now])

  const filtered = useMemo(() => {
    return base.filter((item) => {
      if (filterDays.size && !filterDays.has(dow(item.tanggal))) return false
      if (filterDosen && item.dosenNama !== filterDosen) return false
      return true
    })
  }, [base, filterDays, filterDosen])

  const byDate = useMemo(() => {
    const map = new Map<string, StudentScheduleEvent[]>()
    for (const item of filtered) {
      const list = map.get(item.tanggal) ?? []
      list.push(item)
      map.set(item.tanggal, list)
    }
    return map
  }, [filtered])

  const selectedEvents = byDate.get(selectedDate) ?? []

  const monthDate = parseDateKey(`${monthKey}-01`) ?? now
  const monthLabel = format(monthDate, "MMMM yyyy", { locale: idLocale })
  const cells = useMemo(() => {
    const first = parseDateKey(`${monthKey}-01`) ?? now
    const start = startOfWeek(first, { weekStartsOn: 1 })
    return Array.from({ length: 42 }, (_, i) => {
      const d = addDays(start, i)
      const key = toDateKey(d)
      return { key, day: d.getDate(), inMonth: d.getMonth() === first.getMonth() }
    })
  }, [monthKey, now])
  const monthDots = useMemo(() => {
    const set = new Set<string>()
    for (const item of filtered) {
      if (item.tanggal.slice(0, 7) === monthKey) set.add(item.tanggal)
    }
    return set
  }, [filtered, monthKey])

  const weekDays = useMemo(() => {
    const start = parseDateKey(weekStart) ?? startOfWeek(now, { weekStartsOn: 1 })
    return Array.from({ length: 6 }, (_, i) => {
      const d = addDays(start, i)
      const key = toDateKey(d)
      return {
        key,
        label: format(d, "EEEE, d MMM", { locale: idLocale }),
        isToday: key === todayKey,
        events: byDate.get(key) ?? [],
      }
    })
  }, [weekStart, now, todayKey, byDate])

  const weekLabel = useMemo(() => {
    const start = parseDateKey(weekStart) ?? startOfWeek(now, { weekStartsOn: 1 })
    const end = addDays(start, 5)
    return `${format(start, "d MMM", { locale: idLocale })} — ${format(end, "d MMM yyyy", { locale: idLocale })}`
  }, [weekStart, now])



  const stats = useMemo(() => {
    const todayCount = base.filter((i) => i.tanggal === todayKey).length
    const weekStartKey = toDateKey(startOfWeek(now, { weekStartsOn: 1 }))
    const weekEndKey = toDateKey(endOfWeek(now, { weekStartsOn: 1 }))
    const weekItems = base.filter((i) => i.tanggal >= weekStartKey && i.tanggal <= weekEndKey)
    const sks = [...new Map(base.map((i) => [i.mataKuliahId, i.sks])).values()].reduce((a, b) => a + b, 0)
    return { todayCount, weekCount: weekItems.length, sks }
  }, [base, todayKey, now])

  const searchResults = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("id")
    if (!q) return []
    return filtered.filter((i) =>
      [i.namaMataKuliah, i.kodeMataKuliah, i.dosenNama].some((v) => v.toLocaleLowerCase("id").includes(q)),
    )
  }, [filtered, query])

  const activeFilterCount = filterDays.size + (filterDosen ? 1 : 0)

  function jumpToDate(key: string) {
    setSelectedDate(key)
    setMonthKey(key.slice(0, 7))
    setWeekStart(toDateKey(startOfWeek(parseDateKey(key) ?? now, { weekStartsOn: 1 })))
  }

  function shiftMonthBy(n: number) {
    const next = shiftMonth(monthKey, n)
    setMonthKey(next)
    const nextDate = parseDateKey(`${next}-01`)
    if (nextDate) {
      const sameMonthAsToday = next === toMonthKey(now)
      setSelectedDate(sameMonthAsToday ? todayKey : toDateKey(nextDate))
    }
  }

  function shiftWeek(n: number) {
    const start = parseDateKey(weekStart) ?? now
    setWeekStart(toDateKey(addDays(start, n * 7)))
  }

  function resetFilters() {
    setFilterDays(new Set())
    setFilterDosen("")
  }

  function applyFilters(days: Set<number>, dosen: string) {
    setFilterDays(new Set(days))
    setFilterDosen(dosen)
    setFilterOpen(false)
  }

  function submitSearch() {
    if (!query.trim()) return
    setSearchOpen(true)
  }

  return {
    // state
    view, setView,
    monthKey, monthLabel, cells, monthDots,
    selectedDate, selectedEvents,
    weekDays, weekLabel, weekStart,
    query, setQuery,
    filterDays, filterDosen, activeFilterCount, dosenOptions,
    searchOpen, setSearchOpen,
    filterOpen, setFilterOpen,
    // derived
    todayKey, nowMinutes, stats, searchResults, byDate,
    // actions
    jumpToDate, shiftMonthBy, shiftWeek, resetFilters, applyFilters, submitSearch,
    // helpers
    formatDayTitle: (key: string) => format(parseDateKey(key) ?? now, "EEEE, d MMMM yyyy", { locale: idLocale }),
    formatDayShort: (key: string) => format(parseDateKey(key) ?? now, "EEEE, d MMMM", { locale: idLocale }),
    formatTodayLabel: () => format(now, "EEEE, d MMMM yyyy", { locale: idLocale }),
    formatAria: (key: string) => format(parseDateKey(key) ?? now, "EEEE, d MMMM yyyy", { locale: idLocale }),
    isToday: (key: string) => key === todayKey,
    isSelected: (key: string) => key === selectedDate,
    hasEvents: (key: string) => (byDate.get(key)?.length ?? 0) > 0,
    eventTimeMinutes: minutes,
    dayNames: DAYS,
  }
}

export type StudentScheduleModel = ReturnType<typeof useStudentSchedule>
