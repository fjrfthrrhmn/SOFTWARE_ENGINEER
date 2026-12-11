"use client"

import { IconClock, IconInfoCircle, IconMapPin, IconUser } from "@tabler/icons-react"
import type { StudentScheduleEvent } from "../../hooks/use-student-schedule"

type Props = {
  item: StudentScheduleEvent
  isToday: boolean
  nowMinutes: number
}

function badge(item: StudentScheduleEvent, isToday: boolean, nowMinutes: number) {
  if (item.displayStatus === "selesai") return { text: "Selesai", cls: "bg-muted text-muted-foreground ring-1 ring-border" }
  if (!isToday) return { text: "Terjadwal", cls: "bg-gradient-to-b from-card to-muted text-secondary-foreground ring-1 ring-border" }
  const [sh, sm] = item.jamMulai.split(":").map(Number)
  const [eh, em] = item.jamSelesai.split(":").map(Number)
  const start = sh * 60 + sm
  const end = eh * 60 + em
  if (nowMinutes >= start && nowMinutes < end) return { text: "Berlangsung", cls: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200" }
  if (nowMinutes < start) return { text: "Berikutnya", cls: "bg-gradient-to-b from-primary to-primary-dark text-primary-foreground" }
  return { text: "Hari ini", cls: "bg-gradient-to-b from-primary/10 to-primary/20 text-primary-dark" }
}

export function StudentScheduleClassCard({ item, isToday, nowMinutes }: Props) {
  const b = badge(item, isToday, nowMinutes)
  const active = b.text === "Berikutnya" || b.text === "Berlangsung"

  return (
    <article
      className={`flex gap-3 rounded-xl bg-gradient-to-b p-3 shadow-sm ring-1 ${
        active ? "from-primary/10 to-card ring-primary/40" : "from-card to-muted/50 ring-border"
      }`}
    >
      <div
        className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 tabular-nums ${
          active
            ? "bg-gradient-to-b from-primary/20 to-primary/10 text-primary-dark"
            : "bg-gradient-to-b from-card to-muted text-foreground ring-1 ring-border"
        }`}
      >
        <span className="text-[13px] font-extrabold">{item.jamMulai}</span>
        <span className="text-[10px] font-semibold opacity-70">{item.jamSelesai}</span>
        <span className="sr-only">{item.jamMulai} – {item.jamSelesai}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-bold">{item.namaMataKuliah}</h3>
          <span className={`inline-flex h-6 shrink-0 items-center rounded-xl px-2.5 text-[10px] font-bold ${b.cls}`}>
            {b.text}
          </span>
        </div>
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
          <IconUser aria-hidden className="size-3 shrink-0" />
          <span className="truncate">{item.dosenNama}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-foreground/70">
          <span className="flex items-center gap-1">
            <IconMapPin aria-hidden className="size-3" />
            {item.ruangan}
          </span>
          <span className="flex items-center gap-1">
            <IconInfoCircle aria-hidden className="size-3" />
            {item.kodeMataKuliah}
          </span>
          <span className="flex items-center gap-1">
            <IconClock aria-hidden className="size-3" />
            {item.sks} SKS
          </span>
        </div>
      </div>
    </article>
  )
}
