"use client"

import { IconSearch, IconX } from "@tabler/icons-react"

type Props = {
  query: string
  onQueryChange: (v: string) => void
  resultCount: number
  hasFilter: boolean
  onReset: () => void
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentMaterialsToolbar({ query, onQueryChange, resultCount, hasFilter, onReset }: Props) {
  return (
    <div>
      <div className="relative">
        <IconSearch aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <label htmlFor="materials-q" className="sr-only">Cari materi</label>
        <input
          id="materials-q"
          type="search"
          placeholder="Cari judul, mata kuliah, atau dosen"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className={`h-11 w-full rounded-xl border border-border bg-card pr-3 pl-9 text-sm font-medium placeholder:text-muted-foreground ${ring} focus-visible:border-ring`}
        />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold text-muted-foreground" aria-live="polite">
          {resultCount} materi
        </p>
        {hasFilter ? (
          <button type="button" onClick={onReset}
            className={`flex shrink-0 items-center gap-1 rounded-lg text-xs font-bold text-primary ${ring}`}>
            <IconX aria-hidden className="size-3" />
            Tampilkan semua
          </button>
        ) : null}
      </div>
    </div>
  )
}
