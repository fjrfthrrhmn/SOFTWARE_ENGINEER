"use client"

import { Search } from "reicon-react"
import type {
  ScheduleFilters,
  StudyProgramOption,
} from "@/modules/schedules/types"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group"
import { AdminScheduleFilterDrawer } from "./admin-schedule-filter-drawer"

type AdminScheduleToolbarProps = {
  filters: ScheduleFilters
  studyPrograms: StudyProgramOption[]
  onQueryChange: (query: string) => void
  onFiltersChange: (updates: Partial<ScheduleFilters>) => void
  onReset: () => void
}

export function AdminScheduleToolbar({
  filters,
  studyPrograms,
  onQueryChange,
  onFiltersChange,
  onReset,
}: AdminScheduleToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      <InputGroup className="flex-1">
        <InputGroupInput
          aria-label="Cari mata kuliah, kode, dosen, atau ruangan"
          placeholder="Cari mata kuliah, kode, atau ruangan"
          value={filters.q}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
      </InputGroup>

      <AdminScheduleFilterDrawer
        filters={filters}
        studyPrograms={studyPrograms}
        onFiltersChange={onFiltersChange}
        onReset={onReset}
      />
    </div>
  )
}
