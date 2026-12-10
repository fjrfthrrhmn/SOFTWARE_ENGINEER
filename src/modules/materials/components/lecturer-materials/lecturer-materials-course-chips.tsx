"use client"

import type { MaterialCourseOption } from "../../types"

type Props = {
  courses: MaterialCourseOption[]
  value: string
  onChange: (id: string) => void
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function LecturerMaterialsCourseChips({ courses, value, onChange }: Props) {
  const items = [{ id: "all", label: "Semua" }, ...courses.map((c) => ({ id: String(c.id), label: c.kodeMataKuliah }))]
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1" role="group" aria-label="Filter mata kuliah">
      {items.map((item) => {
        const active = value === item.id
        return (
          <button key={item.id} type="button" aria-pressed={active} onClick={() => onChange(item.id)}
            className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-xs font-bold ring-1 transition-colors ${ring} ${
              active ? "bg-linear-to-b from-primary to-primary-dark text-primary-foreground ring-primary/40" : "bg-card text-muted-foreground ring-border hover:bg-muted/40"
            }`}>
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
