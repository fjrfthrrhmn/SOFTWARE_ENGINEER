"use client"

import { useState, useTransition } from "react"
import { cancelSchedule } from "@/modules/schedules/actions"
import { scheduleDisplayStatus } from "@/modules/schedules/filter-schedules"
import type { ScheduleListItem } from "@/modules/schedules/types"
import {
  firstScheduleFieldError,
  scheduleMutationCopy,
} from "./admin-schedule-form-drawer"
import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import { toast } from "@/shared/components/ui/toast"

export function AdminScheduleActions({
  schedule,
  onEdit,
}: {
  schedule: ScheduleListItem
  onEdit: (schedule: ScheduleListItem) => void
}) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function confirmCancel() {
    startTransition(async () => {
      const result = await cancelSchedule({ scheduleId: schedule.id })

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Gagal Membatalkan",
          description:
            firstScheduleFieldError(result.fieldErrors) ??
            scheduleMutationCopy[result.error],
        })
        return
      }

      toast.add({
        type: "success",
        title: "Jadwal Dibatalkan",
        description: "Status jadwal berubah menjadi dibatalkan.",
      })
      setOpen(false)
    })
  }

  const displayStatus = scheduleDisplayStatus(schedule)

  return (
    <>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onEdit(schedule)}
        >
          Ubah
        </Button>
        {displayStatus === "aktif" ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-destructive"
            onClick={() => setOpen(true)}
          >
            Batalkan
          </Button>
        ) : null}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Batalkan Jadwal?</DialogTitle>
            <DialogDescription>
              Jadwal {schedule.kodeMataKuliah} akan ditandai dibatalkan dan tidak
              dapat diedit kembali sebagai jadwal aktif.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={confirmCancel}
            >
              {pending ? "Membatalkan..." : "Batalkan Jadwal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
