"use client"

import type { MaterialCourseOption, MaterialListItem } from "../../types"
import { useLecturerMaterials } from "../../hooks/use-lecturer-materials"
import { MaterialDetailDrawer } from "../material-detail-drawer"
import { Toaster } from "@/shared/components/ui/toast"
import { LecturerMaterialsFormDrawer } from "./lecturer-materials-form-drawer"
import { LecturerMaterialsHero } from "./lecturer-materials-hero"
import { LecturerMaterialsStats } from "./lecturer-materials-stats"
import { LecturerMaterialsCourseChips } from "./lecturer-materials-course-chips"
import { LecturerMaterialsToolbar } from "./lecturer-materials-toolbar"
import { LecturerMaterialsList } from "./lecturer-materials-list"

type Props = {
  materials: MaterialListItem[]
  courses: MaterialCourseOption[]
  initialCourseId?: string
}

export function LecturerMaterialsPage({ materials, courses, initialCourseId }: Props) {
  const m = useLecturerMaterials(materials, courses, initialCourseId)

  return (
    <div className="space-y-5">
      <LecturerMaterialsHero courseCount={m.stats.courses} canAdd={!!m.activeCourse} onAdd={m.openCreate} />
      {/* <LecturerMaterialsStats total={m.stats.total} courses={m.stats.courses} recent={m.stats.recent} /> */}

      <section aria-labelledby="materials-heading" className="space-y-3">
        <h2 id="materials-heading" className="sr-only">Daftar materi</h2>
        {/* <LecturerMaterialsCourseChips courses={courses} value={m.courseId} onChange={m.setCourseId} /> */}
        <LecturerMaterialsToolbar
          query={m.query}
          onQueryChange={m.setQuery}
          resultCount={m.filtered.length}
          hasFilter={m.courseId !== "all" || m.query.trim().length > 0}
          onReset={m.resetFilter}
        />
        <LecturerMaterialsList
          items={m.filtered}
          hasData={materials.length > 0}
          canAdd={!!m.activeCourse}
          onOpen={m.openDetail}
          onAdd={m.openCreate}
          onReset={m.resetFilter}
        />
      </section>

      <MaterialDetailDrawer
        material={m.selected}
        open={m.detailOpen}
        onOpenChange={m.setDetailOpen}
        onEdit={m.openEdit}
        canManage
      />
      <LecturerMaterialsFormDrawer
        material={m.editing}
        course={m.activeCourse}
        open={m.formOpen}
        onOpenChange={m.setFormOpen}
        onSuccess={() => m.setEditing(null)}
      />
      <Toaster />
    </div>
  )
}
