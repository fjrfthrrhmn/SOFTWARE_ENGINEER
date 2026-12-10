"use client"

import type { StudentScheduleView } from "../../hooks/use-student-schedule"

type Props = {
  value: StudentScheduleView
  onChange: (value: StudentScheduleView) => void
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentScheduleViewToggle({ value, onChange }: Props) {
  const items: { key: StudentScheduleView; label: string }[] = [
    { key: "calendar", label: "Kalender" },
    { key: "week", label: "Mingguan" },
  ]

  return (
    <div role="tablist" aria-label="Mode tampilan" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
      {items.map((item) => {
        const selected = value === item.key
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.key)}
            className={`h-9 rounded-lg text-xs font-bold transition-colors active:translate-y-px ${ring} ${
              selected ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground"
            }`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
