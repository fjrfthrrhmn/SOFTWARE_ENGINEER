"use client"

import type { MaterialListItem } from "../../types"
import { StudentMaterialsCard } from "./student-materials-card"
import { StudentMaterialsEmpty } from "./student-materials-empty"

type Props = {
  items: MaterialListItem[]
  hasData: boolean
  onOpen: (material: MaterialListItem) => void
  onReset: () => void
}

export function StudentMaterialsList({ items, hasData, onOpen, onReset }: Props) {
  if (!items.length) return <StudentMaterialsEmpty hasData={hasData} onReset={onReset} />

  return (
    <div className="mt-2 flex flex-col gap-2.5">
      {items.map((material) => (
        <StudentMaterialsCard key={material.id} material={material} onOpen={onOpen} />
      ))}
    </div>
  )
}
