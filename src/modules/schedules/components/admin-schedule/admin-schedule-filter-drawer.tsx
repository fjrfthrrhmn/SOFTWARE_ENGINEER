"use client"

import { Filter } from "reicon-react"
import type { ScheduleFilters, StudyProgramOption } from "@/modules/schedules/types"
import { Button } from "@/shared/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/components/ui/drawer"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select"

type AdminScheduleFilterDrawerProps = {
  filters: ScheduleFilters
  studyPrograms: StudyProgramOption[]
  onFiltersChange: (updates: Partial<ScheduleFilters>) => void
  onReset: () => void
}

export function AdminScheduleFilterDrawer({
  filters,
  studyPrograms,
  onFiltersChange,
  onReset,
}: AdminScheduleFilterDrawerProps) {
  return (
    <Drawer>
      <DrawerTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Filter jadwal"
          >
            <Filter aria-hidden />
          </Button>
        }
      />

      <DrawerContent className="mx-auto max-w-[640px] rounded-t-3xl">
        <DrawerHeader className="p-5 pb-3 text-left">
          <DrawerTitle>Filter Jadwal</DrawerTitle>
          <DrawerDescription>
            Saring jadwal berdasarkan rentang tanggal, status, dan program studi.
          </DrawerDescription>
        </DrawerHeader>

        <div className="space-y-4 overflow-y-auto px-5 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="filter-start">Dari</Label>
              <Input
                id="filter-start"
                type="date"
                aria-label="Tanggal mulai rentang"
                value={filters.from}
                onChange={(event) =>
                  onFiltersChange({ from: event.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="filter-end">Sampai</Label>
              <Input
                id="filter-end"
                type="date"
                aria-label="Tanggal akhir rentang"
                value={filters.to}
                onChange={(event) => onFiltersChange({ to: event.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="filter-status">Status</Label>
              <Select
                value={filters.status}
                onValueChange={(value) =>
                  onFiltersChange({
                    status: (value ?? "all") as ScheduleFilters["status"],
                  })
                }
              >
                <SelectTrigger id="filter-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua status</SelectItem>
                  <SelectItem value="aktif">Aktif</SelectItem>
                  <SelectItem value="selesai">Selesai</SelectItem>
                  <SelectItem value="dibatalkan">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-prodi">Program studi</Label>
              <Select
                value={filters.prodi}
                onValueChange={(value) =>
                  onFiltersChange({ prodi: value ?? "all" })
                }
              >
                <SelectTrigger id="filter-prodi" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua prodi</SelectItem>
                  {studyPrograms.map((program) => (
                    <SelectItem key={program.id} value={String(program.id)}>
                      {program.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DrawerFooter className="p-5 pt-4">
          <Button type="button" variant="outline" onClick={onReset}>
            Atur ulang filter
          </Button>
          <DrawerClose
            render={
              <Button type="button" className="w-full">
                Selesai
              </Button>
            }
          />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
