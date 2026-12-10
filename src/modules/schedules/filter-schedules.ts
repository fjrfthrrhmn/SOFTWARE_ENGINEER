import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { id as idLocale } from "date-fns/locale/id"
import type {
  ScheduleDisplayStatus,
  ScheduleFilters,
  ScheduleListItem,
  ScheduleOccurrence,
} from "./types"

const MAX_QUERY_LENGTH = 100

export function parseDateKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd")
}

export function toMonthKey(date: Date): string {
  return format(date, "yyyy-MM")
}

export function addDaysKey(key: string, amount: number): string {
  const date = parseDateKey(key)
  if (!date) return key
  return toDateKey(addDays(date, amount))
}

export function shiftMonth(monthKey: string, amount: number): string {
  const date = parseDateKey(`${monthKey}-01`)
  if (!date) return monthKey
  return toMonthKey(addMonths(date, amount))
}

export function formatMonth(monthKey: string): string {
  const date = parseDateKey(`${monthKey}-01`)
  if (!date) return monthKey
  return format(date, "MMMM yyyy", { locale: idLocale })
}

export function formatFullDate(key: string): string {
  const date = parseDateKey(key)
  if (!date) return key
  return format(date, "EEEE, d MMMM yyyy", { locale: idLocale })
}

export function calendarCells(monthKey: string) {
  const first = parseDateKey(`${monthKey}-01`) ?? new Date()
  const start = startOfWeek(startOfMonth(first), { weekStartsOn: 0 })
  const end = endOfMonth(first)
  const last = new Date(end)
  last.setDate(last.getDate() + 6 - last.getDay())

  const cells: { key: string; day: number; inMonth: boolean }[] = []
  for (const date of eachDayOfInterval({ start, end: last })) {
    cells.push({
      key: toDateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === first.getMonth(),
    })
  }

  while (cells.length < 42) {
    const previous = cells[cells.length - 1]
    const date = addDays(parseDateKey(previous.key) ?? first, 1)
    cells.push({ key: toDateKey(date), day: date.getDate(), inMonth: false })
  }

  return cells.slice(0, 42)
}

export function filterSchedules(
  data: ScheduleListItem[],
  filters: ScheduleFilters,
  now = new Date(),
): ScheduleListItem[] {
  const query = filters.q.trim().slice(0, MAX_QUERY_LENGTH).toLocaleLowerCase("id")

  return data.filter((item) => {
    const displayStatus = scheduleDisplayStatus(item, now)
    if (filters.status !== "all" && displayStatus !== filters.status) return false
    if (filters.prodi !== "all" && String(item.programStudiId) !== filters.prodi) {
      return false
    }
    if (!query) return true

    return [
      item.kodeMataKuliah,
      item.namaMataKuliah,
      item.dosenNama,
      item.programStudiNama,
      item.ruangan,
      displayStatus,
    ].some((value) => value.toLocaleLowerCase("id").includes(query))
  })
}

export function buildOccurrences(
  data: ScheduleListItem[],
  monthKey: string,
  from: string,
  to: string,
): ScheduleOccurrence[] {
  const monthStart = parseDateKey(`${monthKey}-01`)
  if (!monthStart) return []

  const monthStartKey = toDateKey(monthStart)
  const monthEndKey = toDateKey(endOfMonth(monthStart))
  const startKey =
    from && parseDateKey(from) && from > monthStartKey ? from : monthStartKey
  const endKey = to && parseDateKey(to) && to < monthEndKey ? to : monthEndKey
  if (startKey > endKey) return []

  return data
    .filter((item) => item.tanggal >= startKey && item.tanggal <= endKey)
    .sort(
      (a, b) =>
        a.tanggal.localeCompare(b.tanggal) ||
        a.jamMulai.localeCompare(b.jamMulai) ||
        a.id - b.id,
    )
}

export function occurrencesForDate(
  data: ScheduleListItem[],
  filters: ScheduleFilters,
  dateKey: string,
  now = new Date(),
): ScheduleOccurrence[] {
  if (!parseDateKey(dateKey)) return []

  return filterSchedules(data, filters, now)
    .filter((item) => item.tanggal === dateKey)
    .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai) || a.id - b.id)
}

export function occurrencesForMonth(
  data: ScheduleListItem[],
  filters: ScheduleFilters,
  monthKey: string,
  now = new Date(),
): ScheduleOccurrence[] {
  return buildOccurrences(
    filterSchedules(data, filters, now),
    monthKey,
    filters.from,
    filters.to,
  )
}

export function monthSummary(
  data: ScheduleListItem[],
  monthKey: string,
  now = new Date(),
) {
  const occurrences = buildOccurrences(data, monthKey, "", "")
  let active = 0
  let completed = 0
  let cancelled = 0

  for (const item of occurrences) {
    const status = scheduleDisplayStatus(item, now)
    if (status === "aktif") active += 1
    if (status === "selesai") completed += 1
    if (status === "dibatalkan") cancelled += 1
  }

  return {
    total: occurrences.length,
    active,
    completed,
    cancelled,
  }
}

function pad(value: number) {
  return String(value).padStart(2, "0")
}

function nowParts(date: Date) {
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  }
}

export function scheduleDisplayStatus(
  item: Pick<ScheduleListItem, "status" | "tanggal" | "jamSelesai">,
  now = new Date(),
): ScheduleDisplayStatus {
  if (item.status === "dibatalkan") return "dibatalkan"

  const current = nowParts(now)
  if (item.tanggal < current.date) return "selesai"
  if (item.tanggal === current.date && item.jamSelesai <= current.time) {
    return "selesai"
  }

  return "aktif"
}

export function isDateDisabled(
  key: string,
  from: string,
  to: string,
): boolean {
  return Boolean((from && key < from) || (to && key > to))
}
