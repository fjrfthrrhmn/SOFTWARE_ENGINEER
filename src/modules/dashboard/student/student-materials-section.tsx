"use client"

import Link from "next/link"
import Image from "next/image"
import { useMemo, useState } from "react"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale/id"
import type { MaterialListItem } from "@/modules/materials/types"
import { jakartaDate } from "../utils"

const TYPES = ["Semua", "PDF", "PPT", "DOC", "MP4"] as const
type TypeFilter = (typeof TYPES)[number]

function extensionFromUrl(url: string) {
  try {
    return new URL(url).pathname.split(".").pop()?.toLowerCase() ?? ""
  } catch {
    return ""
  }
}

function materialType(url: string): Exclude<TypeFilter, "Semua"> | null {
  const ext = extensionFromUrl(url)
  if (ext === "pdf") return "PDF"
  if (ext === "ppt" || ext === "pptx") return "PPT"
  if (ext === "doc" || ext === "docx") return "DOC"
  if (ext === "mp4") return "MP4"
  return null
}

function iconSrc(url: string) {
  const t = materialType(url)
  if (t === "PDF") return "/brand/pdf.png"
  if (t === "PPT") return "/brand/ppt.png"
  if (t === "DOC") return "/brand/doc.png"
  if (t === "MP4") return "/brand/mp4.png"
  return "/brand/folder.png"
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentMaterialsSection({ materials }: { materials: MaterialListItem[] }) {
  const [type, setType] = useState<TypeFilter>("Semua")

  const rows = useMemo(() => {
    const latest = materials.slice(0, 8)
    if (type === "Semua") return latest
    return latest.filter((m) => materialType(m.fileUrl) === type)
  }, [materials, type])

  return (
    <section aria-labelledby="materials-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="materials-heading" className="text-base font-bold tracking-tight">
          Materi terbaru
        </h2>
        <Link href="/dashboard/materials" className={`shrink-0 rounded-xl text-xs font-bold text-primary ${ring}`}>
          Semua materi
        </Link>
      </div>

      <div role="group" aria-label="Filter tipe materi" className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        {TYPES.map((t) => {
          const on = t === type
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => setType(t)}
              className={`inline-flex h-8 shrink-0 items-center rounded-xl px-3.5 text-xs font-bold transition-colors active:translate-y-px ${ring} ${
                on
                  ? "bg-gradient-to-b from-primary to-primary-dark text-primary-foreground"
                  : "bg-gradient-to-b from-card to-muted/60 text-muted-foreground ring-1 ring-border"
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>

      <div className="no-scrollbar -mx-1 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pt-2 pb-3">
        {rows.length ? (
          rows.map((m) => {
            const updatedAt = jakartaDate(m.updatedAt)
            const t = materialType(m.fileUrl) ?? "FILE"
            return (
              <Link
                key={m.id}
                href={`/dashboard/materials?course=${m.mataKuliahId}`}
                className={`group flex w-64 shrink-0 snap-start items-center gap-3 rounded-xl bg-gradient-to-b from-card to-muted/60 p-3 shadow-sm ring-1 ring-border transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${ring}`}
              >
                <Image
                  src={iconSrc(m.fileUrl)}
                  alt={t}
                  width={44}
                  height={44}
                  className="size-11 shrink-0 object-contain transition-transform duration-300 group-hover:scale-110"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-xs leading-4 font-bold">{m.judul}</h3>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">{m.namaMataKuliah}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end justify-center gap-1 border-l border-border pl-3">
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {format(updatedAt, "MMM", { locale: idLocale })}
                  </span>
                  <span className="text-[13px] font-extrabold tabular-nums text-foreground">
                    {format(updatedAt, "d")}
                  </span>
                </div>
              </Link>
            )
          })
        ) : (
          <p className="w-full py-4 text-center text-xs text-muted-foreground">
            Belum ada materi bertipe {type}.
          </p>
        )}
      </div>
    </section>
  )
}
