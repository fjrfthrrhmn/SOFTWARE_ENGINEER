"use client"

import type { MaterialListItem } from "../../types"
import { LecturerMaterialsCard } from "./lecturer-materials-card"
import { LecturerMaterialsEmpty } from "./lecturer-materials-empty"

type Props = {
  items: MaterialListItem[]
  hasData: boolean
  canAdd: boolean
  onOpen: (m: MaterialListItem) => void
  onAdd: () => void
  onReset: () => void
}

export function LecturerMaterialsList({ items, hasData, canAdd, onOpen, onAdd, onReset }: Props) {
  if (!items.length) return <LecturerMaterialsEmpty hasData={hasData} canAdd={canAdd} onAdd={onAdd} onReset={onReset} />
  return (
    <div className="mt-2 flex flex-col gap-2.5">
      {items.map((material) => <LecturerMaterialsCard key={material.id} material={material} onOpen={onOpen} />)}
    </div>
  )
}
