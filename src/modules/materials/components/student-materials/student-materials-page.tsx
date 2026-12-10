"use client"

import type { MaterialCourseOption, MaterialListItem } from "../../types"
import { useStudentMaterials } from "../../hooks/use-student-materials"
import { MaterialDetailDrawer } from "../material-detail-drawer"
import { StudentMaterialsHero } from "./student-materials-hero"
import { StudentMaterialsStats } from "./student-materials-stats"
import { StudentMaterialsShelf } from "./student-materials-shelf"
import { StudentMaterialsToolbar } from "./student-materials-toolbar"
import { StudentMaterialsList } from "./student-materials-list"

type Props = {
  materials: MaterialListItem[]
  courses: MaterialCourseOption[]
  initialCourseId?: string
}

export function StudentMaterialsPage({ materials, courses, initialCourseId }: Props) {
  const m = useStudentMaterials(materials, courses, initialCourseId)

  return (
    <div className="space-y-5">
      <StudentMaterialsHero courseCount={m.stats.courses} />

      {/* <StudentMaterialsStats total={m.stats.total} courses={m.stats.courses} recent={m.stats.recent} /> */}

      <StudentMaterialsShelf
        courses={m.shelfCourses}
        selectedId={m.courseId}
        onSelect={m.selectCourse}
      />

      <section aria-labelledby="materials-heading" className="space-y-1">
        <h2 id="materials-heading" className="sr-only">Daftar materi</h2>
        <StudentMaterialsToolbar
          query={m.query}
          onQueryChange={m.setQuery}
          resultCount={m.filtered.length}
          hasFilter={m.courseId !== "all" || m.query.trim().length > 0}
          onReset={() => { m.resetCourse(); m.setQuery("") }}
        />
        <StudentMaterialsList
          items={m.filtered}
          hasData={materials.length > 0}
          onOpen={m.openDetail}
          onReset={() => { m.resetCourse(); m.setQuery("") }}
        />
      </section>

      <MaterialDetailDrawer
        material={m.selected}
        open={m.detailOpen}
        onOpenChange={m.setDetailOpen}
        onEdit={() => {}}
        canManage={false}
      />
    </div>
  )
}
