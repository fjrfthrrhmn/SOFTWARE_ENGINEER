"use client"

import { useState } from "react"
import {
  Drawer, DrawerContent, DrawerDescription,
  DrawerFooter, DrawerHeader, DrawerTitle,
} from "@/shared/components/ui/drawer"
import { Button } from "@/shared/components/ui/button"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/shared/components/ui/select"

const DAYS = [
  { v: 1, label: "Senin" }, { v: 2, label: "Selasa" }, { v: 3, label: "Rabu" },
  { v: 4, label: "Kamis" }, { v: 5, label: "Jumat" }, { v: 6, label: "Sabtu" },
]

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  days: Set<number>
  dosen: string
  dosenOptions: string[]
  onApply: (days: Set<number>, dosen: string) => void
  onReset: () => void
}

const chip = "h-10 rounded-full px-4 text-xs font-bold ring-1 ring-border transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40"

export function StudentScheduleFilterDrawer({ open, onOpenChange, days, dosen, dosenOptions, onApply, onReset }: Props) {
  const [localDays, setLocalDays] = useState<Set<number>>(new Set(days))
  const [localDosen, setLocalDosen] = useState(dosen)

  // sync when opened
  const [prevOpen, setPrevOpen] = useState(false)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) { setLocalDays(new Set(days)); setLocalDosen(dosen) }
  }

  function toggleDay(v: number) {
    setLocalDays((prev) => {
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="down">
      <DrawerContent className="mx-auto max-w-[640px]">
        <DrawerHeader className="text-left">
          <DrawerTitle>Filter jadwal</DrawerTitle>
          <DrawerDescription>Berlaku untuk tampilan kalender, mingguan, dan pencarian.</DrawerDescription>
        </DrawerHeader>

        <div className="space-y-5 px-4 pb-2">
          <div>
            <p className="text-xs font-bold">Hari kuliah</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS.map((d) => {
                const on = localDays.has(d.v)
                return (
                  <button key={d.v} type="button" aria-pressed={on} onClick={() => toggleDay(d.v)}
                    className={`${chip} ${on ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-muted-foreground"}`}>
                    {d.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold">Dosen pengampu</p>
            <Select value={localDosen || "all"} onValueChange={(v) => setLocalDosen(v === "all" ? "" : (v ?? ""))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Semua dosen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua dosen</SelectItem>
                {dosenOptions.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DrawerFooter className="grid grid-cols-2 gap-3 pt-4">
          <Button type="button" variant="outline" onClick={() => { onReset(); onOpenChange(false) }}>
            Reset
          </Button>
          <Button type="button" className="bg-linear-to-b from-primary to-primary-dark text-primary-foreground" onClick={() => onApply(localDays, localDosen)}>
            Terapkan filter
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
