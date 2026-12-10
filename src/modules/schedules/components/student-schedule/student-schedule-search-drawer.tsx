"use client"

import Image from "next/image"
import {
  Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle,
} from "@/shared/components/ui/drawer"
import type { StudentScheduleEvent } from "../../hooks/use-student-schedule"
import { StudentScheduleClassCard } from "./student-schedule-class-card"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  query: string
  results: StudentScheduleEvent[]
  todayKey: string
  nowMinutes: number
  filterNote: string
}

export function StudentScheduleSearchDrawer({
  open, onOpenChange, query, results, todayKey, nowMinutes, filterNote,
}: Props) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="down">
      <DrawerContent className="mx-auto max-w-[640px]">
        <DrawerHeader className="text-left">
          <DrawerTitle>Hasil pencarian</DrawerTitle>
          <DrawerDescription>{results.length} jadwal untuk &ldquo;{query}&rdquo;</DrawerDescription>
        </DrawerHeader>
        <div className="max-h-[60dvh] overflow-y-auto px-4 pb-6">
          {filterNote ? (
            <p className="mb-3 rounded-xl bg-muted px-3 py-2 text-[11px] font-semibold text-muted-foreground">
              Filter aktif: {filterNote}
            </p>
          ) : null}
          {results.length ? (
            <div className="flex flex-col gap-2.5">
              {results.map((item) => (
                <StudentScheduleClassCard
                  key={`${item.id}-${item.tanggal}-s`}
                  item={item}
                  isToday={item.tanggal === todayKey}
                  nowMinutes={nowMinutes}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-xl bg-muted/50 px-4 py-6 text-center ring-1 ring-border/60">
              <Image src="/brand/data-not-found.png" alt="" width={96} height={96} className="size-24 object-contain opacity-80" />
              <p className="text-xs leading-5 text-muted-foreground">
                Tidak ada jadwal untuk &ldquo;{query}&rdquo;. Coba kata kunci lain atau ubah filter.
              </p>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
