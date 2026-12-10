"use client"

import type { CSSProperties } from "react"
import type { MaterialCourseOption } from "../../types"

type ShelfCourse = MaterialCourseOption & { count: number }

type Props = {
  courses: ShelfCourse[]
  selectedId: string
  onSelect: (id: string) => void
}

export function StudentMaterialsShelf({ courses, selectedId, onSelect }: Props) {
  return (
    <section aria-labelledby="shelf-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="shelf-heading" className="text-base font-bold tracking-tight">Rak materi</h2>
        <span className="text-[11px] font-semibold text-muted-foreground">{courses.length} mata kuliah</span>
      </div>

      {courses.length ? (
        <>
          <div className="no-scrollbar -mx-5 mt-3 overflow-x-auto px-5 pt-2 sm:-mx-6 sm:px-6">
            <div className="w-max">
              <ul role="list" className="spine-list flex items-end gap-2.5">
                {courses.map((course, index) => {
                  const id = String(course.id)
                  const active = selectedId === id
                  return (
                    <li key={course.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        aria-label={`Filter materi ${course.namaMataKuliah}`}
                        onClick={() => onSelect(id)}
                        className="spine spine-in"
                        style={{ "--i": index } as CSSProperties}
                      >
                        <span className="spine-code">{course.kodeMataKuliah}</span>
                        <span className="spine-title">{course.namaMataKuliah}</span>
                        <span className="spine-count">{course.count} materi</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div aria-hidden className="shelf-ledge -mt-1" />
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
            Ketuk buku untuk menyaring materi mata kuliah itu.
          </p>
        </>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-5 text-center text-xs text-muted-foreground">
          Belum ada mata kuliah pada kurikulummu.
        </p>
      )}
    </section>
  )
}
