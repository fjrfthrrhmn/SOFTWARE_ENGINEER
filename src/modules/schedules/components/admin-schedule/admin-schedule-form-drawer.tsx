"use client"

import { useEffect, useMemo } from "react"
import { useForm } from "@tanstack/react-form"
import { createSchedule, updateSchedule } from "@/modules/schedules/actions"
import { toDateKey } from "@/modules/schedules/filter-schedules"
import {
  createScheduleSchema,
  updateScheduleSchema,
} from "@/modules/schedules/schema"
import type {
  CurriculumOption,
  ScheduleListItem,
  ScheduleMutationError,
  ScheduleMutationField,
  ScheduleStatus,
} from "@/modules/schedules/types"
import { errorMessage } from "@/lib/utils"
import { Button } from "@/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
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
import { toast } from "@/shared/components/ui/toast"

type FormValues = {
  kurikulumId: number | null
  tanggal: string
  jamMulai: string
  jamSelesai: string
  ruangan: string
  status: ScheduleStatus
}

type AdminScheduleFormDrawerProps = {
  mode: "create" | "update"
  schedule: ScheduleListItem | null
  curriculumOptions: CurriculumOption[]
  selectedDate: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export const scheduleMutationCopy: Record<ScheduleMutationError, string> = {
  invalid_input: "Periksa kembali data yang diisi.",
  room_conflict: "Ruangan sudah dipakai pada waktu itu.",
  lecturer_conflict: "Dosen sudah mengajar pada waktu itu.",
  schedule_not_found: "Jadwal tidak ditemukan atau sudah dibatalkan.",
  server_error: "Gagal menyimpan data. Coba lagi.",
}

export function firstScheduleFieldError(
  fieldErrors?: Partial<Record<ScheduleMutationField, string[]>>,
) {
  if (!fieldErrors) return null

  for (const messages of Object.values(fieldErrors)) {
    if (messages?.[0]) return messages[0]
  }

  return null
}

function valuesFromSchedule(
  schedule: ScheduleListItem | null,
  curriculumOptions: CurriculumOption[],
  selectedDate: string,
  todayKey: string,
): FormValues {
  if (!schedule) {
    const tanggal = selectedDate >= todayKey ? selectedDate : todayKey
    return {
      kurikulumId: curriculumOptions[0]?.id ?? null,
      tanggal,
      jamMulai: "",
      jamSelesai: "",
      ruangan: "",
      status: "aktif",
    }
  }

  return {
    kurikulumId: schedule.kurikulumId,
    tanggal: schedule.tanggal,
    jamMulai: schedule.jamMulai,
    jamSelesai: schedule.jamSelesai,
    ruangan: schedule.ruangan,
    status: schedule.status,
  }
}

export function AdminScheduleFormDrawer({
  mode,
  schedule,
  curriculumOptions,
  selectedDate,
  open,
  onOpenChange,
  onSuccess,
}: AdminScheduleFormDrawerProps) {
  const todayKey = useMemo(() => toDateKey(new Date()), [])
  const schema = mode === "create" ? createScheduleSchema : updateScheduleSchema

  const form = useForm({
    defaultValues: valuesFromSchedule(
      schedule,
      curriculumOptions,
      selectedDate,
      todayKey,
    ),
    validators: {
      onSubmit: schema as never,
    },
    onSubmit: async ({ value }) => {
      const input = {
        kurikulumId: value.kurikulumId ?? 0,
        tanggal: value.tanggal,
        jamMulai: value.jamMulai,
        jamSelesai: value.jamSelesai,
        ruangan: value.ruangan,
      }

      const result =
        mode === "create"
          ? await createSchedule(input)
          : await updateSchedule(schedule?.id ?? 0, {
              ...input,
              status: value.status,
            })

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Gagal Menyimpan",
          description:
            firstScheduleFieldError(result.fieldErrors) ??
            scheduleMutationCopy[result.error],
        })
        return
      }

      toast.add({
        type: "success",
        title: mode === "create" ? "Jadwal Ditambahkan" : "Perubahan Disimpan",
        description:
          mode === "create"
            ? "Jadwal baru berhasil ditambahkan."
            : "Perubahan jadwal disimpan.",
      })
      onOpenChange(false)
      onSuccess?.()
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      valuesFromSchedule(schedule, curriculumOptions, selectedDate, todayKey),
    )
  }, [open, schedule, curriculumOptions, selectedDate, todayKey, form])

  const minDate =
    mode === "update" && schedule
      ? form.state.values.tanggal < todayKey
        ? form.state.values.tanggal
        : todayKey
      : todayKey

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-[640px] rounded-t-3xl">
        <DrawerHeader className="p-5 pb-3 text-left">
          <DrawerTitle>
            {mode === "create" ? "Tambah Jadwal" : "Ubah Jadwal"}
          </DrawerTitle>
          <DrawerDescription>
            {mode === "create"
              ? "Isi detail kelas untuk menambah jadwal baru."
              : "Perbarui detail kelas tanpa mengubah identitas jadwal."}
          </DrawerDescription>
        </DrawerHeader>

        <form
          noValidate
          id="schedule-form"
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <div className="space-y-4 overflow-y-auto px-5 py-2">
            <form.Field name="kurikulumId">
              {(field) => {
                const message = errorMessage(field.state.meta.errors)
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <div className="space-y-2">
                    <Label htmlFor="form-kode">Mata kuliah</Label>
                    <Select
                      value={
                        field.state.value === null
                          ? ""
                          : String(field.state.value)
                      }
                      onValueChange={(value) => field.handleChange(Number(value))}
                      disabled={mode === "update"}
                    >
                      <SelectTrigger
                        id="form-kode"
                        className="w-full"
                        aria-label="Mata kuliah"
                        aria-invalid={invalid}
                        onBlur={field.handleBlur}
                      >
                        <SelectValue placeholder="Pilih mata kuliah" />
                      </SelectTrigger>
                      <SelectContent>
                        {curriculumOptions.map((option) => (
                          <SelectItem key={option.id} value={String(option.id)}>
                            {option.kodeMataKuliah} - {option.namaMataKuliah} (Smt {option.semester}, {option.tahunKurikulum})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {invalid && message ? (
                      <p className="text-xs text-destructive">{message}</p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>

            <form.Subscribe selector={(state) => state.values.kurikulumId}>
              {(kurikulumId) => {
                const option = curriculumOptions.find(
                  (item) => item.id === kurikulumId,
                )

                return (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="form-dosen">Dosen pengampu</Label>
                      <Input
                        id="form-dosen"
                        value={option?.dosenNama ?? ""}
                        disabled
                        aria-describedby="form-dosen-help"
                      />
                      <p
                        id="form-dosen-help"
                        className="text-[11px] text-muted-foreground"
                      >
                        Diisi otomatis sesuai mata kuliah.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="form-prodi">Program studi</Label>
                      <Input
                        id="form-prodi"
                        value={option?.programStudiNama ?? ""}
                        disabled
                      />
                    </div>
                  </>
                )
              }}
            </form.Subscribe>

            <form.Field name="tanggal">
              {(field) => {
                const message = errorMessage(field.state.meta.errors)
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <div className="space-y-2">
                    <Label htmlFor="form-tanggal">Tanggal</Label>
                    <Input
                      id="form-tanggal"
                      name={field.name}
                      type="date"
                      min={minDate}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={invalid}
                    />
                    {invalid && message ? (
                      <p className="text-xs text-destructive">{message}</p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>

            <div className="grid grid-cols-2 gap-3">
              <form.Field name="jamMulai">
                {(field) => {
                  const message = errorMessage(field.state.meta.errors)
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <div className="space-y-2">
                      <Label htmlFor="form-mulai">Jam mulai</Label>
                      <Input
                        id="form-mulai"
                        name={field.name}
                        type="time"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        aria-invalid={invalid}
                      />
                      {invalid && message ? (
                        <p className="text-xs text-destructive">{message}</p>
                      ) : null}
                    </div>
                  )
                }}
              </form.Field>

              <form.Field name="jamSelesai">
                {(field) => {
                  const message = errorMessage(field.state.meta.errors)
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <div className="space-y-2">
                      <Label htmlFor="form-selesai">Jam selesai</Label>
                      <Input
                        id="form-selesai"
                        name={field.name}
                        type="time"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        aria-invalid={invalid}
                      />
                      {invalid && message ? (
                        <p className="text-xs text-destructive">{message}</p>
                      ) : null}
                    </div>
                  )
                }}
              </form.Field>
            </div>

            <form.Field name="ruangan">
              {(field) => {
                const message = errorMessage(field.state.meta.errors)
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <div className="space-y-2">
                    <Label htmlFor="form-ruangan">Ruangan</Label>
                    <Input
                      id="form-ruangan"
                      name={field.name}
                      autoComplete="off"
                      placeholder="Contoh: Ruang 3.12"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={invalid}
                    />
                    {invalid && message ? (
                      <p className="text-xs text-destructive">{message}</p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>

            {mode === "update" ? (
              <form.Field name="status">
                {(field) => (
                  <div className="space-y-2">
                    <Label htmlFor="form-status">Status</Label>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) =>
                        field.handleChange(value as ScheduleStatus)
                      }
                    >
                      <SelectTrigger id="form-status" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="aktif">Aktif</SelectItem>
                        <SelectItem value="dibatalkan">Dibatalkan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </form.Field>
            ) : null}
          </div>

          <DrawerFooter className="flex-row gap-2 p-5 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" className="flex-[2]">
              Simpan Jadwal
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
