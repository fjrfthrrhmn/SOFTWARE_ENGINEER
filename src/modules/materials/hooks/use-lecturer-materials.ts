"use client"

import { useMemo, useState } from "react"
import type { MaterialCourseOption, MaterialListItem } from "../types"

export function useLecturerMaterials(
  materials: MaterialListItem[],
  courses: MaterialCourseOption[],
  initialCourseId?: string,
) {
  const [now] = useState(() => new Date())
  const [query, setQuery] = useState("")
  const [courseId, setCourseId] = useState(() => {
    if (initialCourseId && courses.some((c) => String(c.id) === initialCourseId)) return initialCourseId
    if (courses[0]) return String(courses[0].id)
    return "all"
  })
  const [selected, setSelected] = useState<MaterialListItem | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [editing, setEditing] = useState<MaterialListItem | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const activeCourse = useMemo(
    () => courses.find((c) => String(c.id) === courseId) ?? courses[0] ?? null,
    [courses, courseId],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("id")
    return materials.filter((item) => {
      if (courseId !== "all" && String(item.mataKuliahId) !== courseId) return false
      if (!q) return true
      return [item.judul, item.namaMataKuliah, item.kodeMataKuliah, item.deskripsi ?? ""].some((v) =>
        v.toLocaleLowerCase("id").includes(q),
      )
    })
  }, [materials, query, courseId])

  const stats = useMemo(() => {
    const cutoff = now.getTime() - 30 * 24 * 60 * 60 * 1000
    const recent = materials.filter((m) => new Date(m.updatedAt).getTime() >= cutoff).length
    return { total: materials.length, courses: courses.length, recent }
  }, [materials, courses, now])

  function openCreate() {
    if (!activeCourse) return
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(material: MaterialListItem) {
    setDetailOpen(false)
    setEditing(material)
    setFormOpen(true)
  }

  function openDetail(material: MaterialListItem) {
    setSelected(material)
    setDetailOpen(true)
  }

  return {
    query, setQuery,
    courseId, setCourseId, activeCourse,
    selected, detailOpen, setDetailOpen, openDetail,
    editing, setEditing, formOpen, setFormOpen, openCreate, openEdit,
    filtered, stats,
    resetFilter: () => { setCourseId("all"); setQuery("") },
  }
}

export type LecturerMaterialsModel = ReturnType<typeof useLecturerMaterials>
