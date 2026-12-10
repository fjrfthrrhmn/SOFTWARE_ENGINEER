"use client"

import { useMemo, useState } from "react"
import type { MaterialCourseOption, MaterialListItem } from "../types"

export function extensionFromUrl(url: string) {
  try {
    return new URL(url).pathname.split(".").pop()?.toLowerCase() ?? ""
  } catch {
    return ""
  }
}

export function materialType(url: string) {
  const ext = extensionFromUrl(url)
  if (ext === "pdf") return "PDF"
  if (ext === "ppt" || ext === "pptx") return "PPT"
  if (ext === "doc" || ext === "docx") return "DOC"
  if (ext === "mp4") return "MP4"
  return "FILE"
}

export function useStudentMaterials(
  materials: MaterialListItem[],
  courses: MaterialCourseOption[],
  initialCourseId?: string,
) {
  const [now] = useState(() => new Date())
  const [query, setQuery] = useState("")
  const [courseId, setCourseId] = useState(() => {
    if (initialCourseId && courses.some((c) => String(c.id) === initialCourseId)) return initialCourseId
    return "all"
  })
  const [selected, setSelected] = useState<MaterialListItem | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const counts = useMemo(() => {
    const map = new Map<number, number>()
    for (const m of materials) map.set(m.mataKuliahId, (map.get(m.mataKuliahId) ?? 0) + 1)
    return map
  }, [materials])

  const shelfCourses = useMemo(
    () => courses.map((c) => ({ ...c, count: counts.get(c.id) ?? 0 })),
    [courses, counts],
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

  function selectCourse(id: string) {
    setCourseId((prev) => (prev === id ? "all" : id))
  }

  function openDetail(material: MaterialListItem) {
    setSelected(material)
    setDetailOpen(true)
  }

  return {
    query, setQuery,
    courseId, selectCourse, resetCourse: () => setCourseId("all"),
    selected, detailOpen, setDetailOpen, openDetail,
    shelfCourses, filtered, stats,
  }
}

export type StudentMaterialsModel = ReturnType<typeof useStudentMaterials>
