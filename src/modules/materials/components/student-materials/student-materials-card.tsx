"use client"

import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale/id"
import type { MaterialListItem } from "../../types"
import { MaterialFileIcon, materialTone } from "../material-file"

type Props = {
  material: MaterialListItem
  onOpen: (material: MaterialListItem) => void
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentMaterialsCard({ material, onOpen }: Props) {
  const tone = materialTone(material.fileUrl)
  return (
    <button
      type="button"
      onClick={() => onOpen(material)}
      className={`
        group relative w-full overflow-hidden rounded-xl
        border border-border/70 border-l-4 ${tone.border}
        bg-card p-3 text-left shadow-sm
        transition-all duration-200
        active:scale-[0.99]
        ${ring}
      `}
    >
      <div className="flex items-start gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone.icon}`}>
          <MaterialFileIcon url={material.fileUrl} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-sm font-bold">{material.judul}</h3>
            {/* <ArrowUpRight aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> */}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {material.kodeMataKuliah} - {material.namaMataKuliah}
          </p>
          {material.deskripsi ? (
            <p className="mt-1 line-clamp-2 text-xs text-foreground/70">{material.deskripsi}</p>
          ) : null}
          <p className="mt-2 text-[10px] font-bold text-muted-foreground">
            Diperbarui {format(new Date(material.updatedAt), "d MMM yyyy", { locale: idLocale })}
          </p>
        </div>
      </div>
    </button>
  )
}
