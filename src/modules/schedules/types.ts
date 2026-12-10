import type { UserRole } from "@/modules/users/types"

export type ScheduleStatus = "aktif" | "dibatalkan"
export type ScheduleDisplayStatus = ScheduleStatus | "selesai"

export type ScheduleActor = {
  role: UserRole
  idProgramStudi?: number | null
  idDosen?: number | null
}

export type ScheduleListItem = {
  id: number
  tanggal: string
  jamMulai: string
  jamSelesai: string
  ruangan: string
  status: ScheduleStatus
  kurikulumId: number
  tahunKurikulum: string
  programStudiId: number
  programStudiNama: string
  mataKuliahId: number
  kodeMataKuliah: string
  namaMataKuliah: string
  sks: number
  dosenId: number
  dosenNama: string
}

export type ScheduleOccurrence = ScheduleListItem

export type CurriculumOption = {
  id: number
  kodeMataKuliah: string
  namaMataKuliah: string
  sks: number
  tahunKurikulum: string
  semester: number
  programStudiId: number
  programStudiNama: string
  dosenId: number
  dosenNama: string
}

export type StudyProgramOption = {
  id: number
  nama: string
}

export type ScheduleFilters = {
  q: string
  status: ScheduleDisplayStatus | "all"
  prodi: string
  from: string
  to: string
  month: string
  date: string
}

export type CreateScheduleInput = {
  kurikulumId: number
  tanggal: string
  jamMulai: string
  jamSelesai: string
  ruangan: string
}

export type UpdateScheduleInput = CreateScheduleInput & {
  status: ScheduleStatus
}

export type CancelScheduleInput = {
  scheduleId: number
}

export type ScheduleMutationField =
  | "scheduleId"
  | "kurikulumId"
  | "tanggal"
  | "jamMulai"
  | "jamSelesai"
  | "ruangan"
  | "status"

export type ScheduleMutationError =
  | "invalid_input"
  | "room_conflict"
  | "lecturer_conflict"
  | "schedule_not_found"
  | "server_error"

export type ScheduleMutationResult =
  | { ok: true }
  | {
      ok: false
      error: ScheduleMutationError
      fieldErrors?: Partial<Record<ScheduleMutationField, string[]>>
    }
