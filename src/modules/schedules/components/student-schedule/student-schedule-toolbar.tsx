"use client"

import { Button } from "@/shared/components/ui/button"
import { IconChevronRight, IconFilter, IconSearch } from "@tabler/icons-react"

type Props = {
  query: string
  onQueryChange: (value: string) => void
  onSubmit: () => void
  onOpenFilter: () => void
  activeFilterCount: number
}

const ring = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentScheduleToolbar({
  query,
  onQueryChange,
  onSubmit,
  onOpenFilter,
  activeFilterCount,
}: Props) {
  return (
    <section aria-label="Cari dan filter jadwal">
      <div className="flex items-center gap-2">
        <form
          role="search"
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
        >
          <label htmlFor="schedule-q" className="sr-only">Cari mata kuliah</label>
          <IconSearch aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="schedule-q"
            type="search"
            autoComplete="off"
            maxLength={60}
            placeholder="Cari mata kuliah atau dosen"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className={`h-11 w-full rounded-full bg-card pr-12 pl-10 text-sm shadow-sm ring-1 ring-border placeholder:text-muted-foreground ${ring} [&::-webkit-search-cancel-button]:hidden`}
          />
          <Button
            type="submit"
            aria-label="Cari jadwal"
            className={`absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground active:translate-y-[-45%] ${ring}`}
          >
            <IconChevronRight aria-hidden className="size-4" />
          </Button>
        </form>
        <Button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpenFilter}
        >
          <IconFilter aria-hidden className="size-4" />
          Filter
          {activeFilterCount > 0 ? (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary-foreground text-[10px] font-extrabold text-primary">
              {activeFilterCount}
            </span>
          ) : null}
        </Button>
      </div>
      <p className="mt-2 px-1 text-[11px] text-muted-foreground">Tekan Enter untuk melihat hasil pencarian.</p>
    </section>
  )
}
