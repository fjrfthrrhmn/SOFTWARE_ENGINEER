"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale/id"
import { IconInfoCircle, IconMapPin } from "@tabler/icons-react"
import {
  addDaysKey,
  parseDateKey,
  scheduleDisplayStatus,
} from "@/modules/schedules/filter-schedules"
import type { ScheduleListItem } from "@/modules/schedules/types"
import { timeToMinutes } from "../utils"

type Props = {
  schedules: ScheduleListItem[]
  todayKey: string
  nowMinutes: number
}

function isOnline(room: string) {
  return /zoom|online|daring|meet|teams/i.test(room)
}

const ring =
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentScheduleSection({ schedules, todayKey, nowMinutes }: Props) {
  const days = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const key = addDaysKey(todayKey, i)
      const date = parseDateKey(key) ?? new Date()
      return {
        key,
        short: format(date, "EEE", { locale: idLocale }).replace(".", ""),
        day: format(date, "d"),
        label: format(date, "EEEE", { locale: idLocale }),
        full: format(date, "EEEE, d MMMM", { locale: idLocale }),
      }
    })
  }, [todayKey])

  const [selectedKey, setSelectedKey] = useState(todayKey)
  const selected = days.find((d) => d.key === selectedKey) ?? days[0]

  const byDay = useMemo(() => {
    const map = new Map<string, ScheduleListItem[]>()
    for (const item of schedules) {
      if (scheduleDisplayStatus(item, parseDateKey(todayKey) ?? new Date()) === "dibatalkan") continue
      const list = map.get(item.tanggal) ?? []
      list.push(item)
      map.set(item.tanggal, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => timeToMinutes(a.jamMulai) - timeToMinutes(b.jamMulai))
    }
    return map
  }, [schedules, todayKey])

  const list = byDay.get(selected.key) ?? []
  const isToday = selected.key === todayKey
  const nextIndex = isToday
    ? list.findIndex((c) => timeToMinutes(c.jamMulai) >= nowMinutes)
    : -1

  return (
    <section aria-labelledby="schedule-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="schedule-heading" className="scroll-mt-20 text-base font-bold tracking-tight">
          Jadwal terdekat
        </h2>
        <Link href="/dashboard/schedule" className={`shrink-0 rounded-xl text-xs font-bold text-primary ${ring}`}>
          Lihat semua
        </Link>
      </div>

      <div role="group" aria-label="Pilih hari" className="mt-3 grid grid-cols-6 gap-2">
        {days.map((d) => {
          const on = d.key === selected.key
          const has = (byDay.get(d.key) ?? []).length > 0
          return (
            <button
              key={d.key}
              type="button"
              aria-pressed={on}
              onClick={() => setSelectedKey(d.key)}
              className={`flex h-16 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition-colors active:translate-y-px ${ring} ${
                on
                  ? "bg-linear-to-b from-primary to-primary-dark text-primary-foreground shadow-sm shadow-primary/30"
                  : "bg-linear-to-b from-card text-foreground ring-1 ring-border"
              }`}
            >
              <span className={`${on ? "opacity-90" : "text-muted-foreground"} text-[11px] font-semibold`}>
                {d.short}
              </span>
              <span className="text-base tabular-nums">{d.day}</span>
              <span className={`size-1 rounded-full ${has ? (on ? "bg-primary-foreground" : "bg-primary") : "bg-transparent"}`} />
            </button>
          )
        })}
      </div>

      <p className="mt-3 text-xs font-semibold text-muted-foreground">
        {list.length ? `${selected.full}: ${list.length} kelas` : selected.full}
      </p>

      <div aria-live="polite" className="swap mt-2 flex flex-col gap-2.5">
        {list.length ? (
          list.map((c, index) => {
            const isNext = isToday && index === nextIndex
            const badge = !isToday
              ? { text: format(parseDateKey(c.tanggal) ?? new Date(), "EEE, d MMM", { locale: idLocale }), cls: "bg-gradient-to-b from-card to-muted text-secondary-foreground ring-1 ring-border" }
              : isNext
                ? { text: "Berikutnya", cls: "bg-gradient-to-b from-primary to-primary-dark text-primary-foreground" }
                : { text: "Hari ini", cls: "bg-gradient-to-b from-primary/10 to-primary/20 text-primary-dark" }

            return (
              <Link
                key={c.id}
                href={`/dashboard/schedule?date=${c.tanggal}&month=${c.tanggal.slice(0, 7)}`}
                className={`flex gap-3 rounded-xl bg-gradient-to-b p-3 shadow-sm ring-1 transition-all hover:shadow-md ${ring} ${
                  isNext ? "from-primary/10 to-card ring-primary/50" : "from-card to-muted/60 ring-border"
                }`}
              >
                <div
                  className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-xl tabular-nums ${
                    isNext
                      ? "bg-gradient-to-b from-primary/20 to-primary/10 text-primary-dark"
                      : "bg-gradient-to-b from-card to-muted text-foreground ring-1 ring-border"
                  }`}
                >
                  <span className="text-[13px] font-extrabold">{c.jamMulai}</span>
                  <span className="text-[10px] font-semibold opacity-70">{c.jamSelesai}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-sm font-bold">{c.namaMataKuliah}</h3>
                    <span className={`inline-flex h-6 shrink-0 items-center rounded-xl px-2.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.text}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{c.dosenNama}</p>
                  <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold text-foreground/70">
                    <span className="flex min-w-0 items-center gap-1">
                      <IconMapPin aria-hidden className="size-3 stroke-2" />
                      <span className="truncate">{c.ruangan}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      <IconInfoCircle aria-hidden className="size-3 stroke-2" />
                      {isOnline(c.ruangan) ? "Daring" : "F2F"}
                    </span>
                  </div>
                </div>
              </Link>
            )
          })
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-gradient-to-b from-card/80 to-muted/60 p-5 text-center">
            <p className="text-sm font-bold">Tidak ada kuliah</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Waktu yang pas untuk membaca materi di rak kuliahmu.
            </p>
            <Link
              href="/dashboard/materials"
              className={`mt-3 inline-flex h-9 items-center rounded-xl bg-gradient-to-b from-primary to-primary-dark px-4 text-xs font-bold text-primary-foreground ${ring}`}
            >
              Buka materi
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
