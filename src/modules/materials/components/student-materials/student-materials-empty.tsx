"use client"

import Image from "next/image"
import { Button } from "@/shared/components/ui/button"

type Props = { hasData: boolean; onReset: () => void }

export function StudentMaterialsEmpty({ hasData, onReset }: Props) {
  return (
    <div className="mt-2 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card/70 px-6 py-10 text-center">
      <Image src="/brand/data-not-found.png" alt="" width={96} height={96} className="size-24 object-contain opacity-80" />
      <p className="text-sm font-bold">{hasData ? "Materi tidak ditemukan." : "Belum ada materi pembelajaran."}</p>
      <p className="max-w-[32ch] text-xs leading-5 text-muted-foreground">
        {hasData
          ? "Coba kata kunci lain atau tampilkan semua mata kuliah."
          : "Materi untuk kurikulummu belum tersedia. Coba periksa kembali nanti."}
      </p>
      {hasData ? (
        <Button type="button" size="sm" className="mt-2 bg-linear-to-b from-primary to-primary-dark text-primary-foreground" onClick={onReset}>
          Tampilkan semua materi
        </Button>
      ) : null}
    </div>
  )
}
