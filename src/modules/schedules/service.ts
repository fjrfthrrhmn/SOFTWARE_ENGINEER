import { hariFromTanggal } from "./schema"
import {
  cancelSchedule,
  findCurriculumOption,
  findOverlappingSchedules,
  findScheduleById,
  insertSchedule,
  updateSchedule,
} from "./repository"
import type {
  CreateScheduleInput,
  ScheduleMutationResult,
  UpdateScheduleInput,
} from "./types"

function invalidField(
  field: "kurikulumId" | "tanggal" | "ruangan",
  message: string,
): ScheduleMutationResult {
  return {
    ok: false,
    error: "invalid_input",
    fieldErrors: { [field]: [message] },
  }
}

export async function createScheduleService(
  input: CreateScheduleInput,
): Promise<ScheduleMutationResult> {
  const curriculum = await findCurriculumOption(input.kurikulumId)
  if (!curriculum) {
    return invalidField("kurikulumId", "Mata kuliah tidak ditemukan.")
  }

  if (!hariFromTanggal(input.tanggal)) {
    return invalidField("tanggal", "Tanggal tidak valid atau jatuh pada Minggu.")
  }

  const overlaps = await findOverlappingSchedules({
    tanggal: input.tanggal,
    jamMulai: input.jamMulai,
    jamSelesai: input.jamSelesai,
    ruangan: input.ruangan,
  })

  const ruangan = input.ruangan.trim().toLowerCase()
  if (
    overlaps.some((item) => item.ruangan.trim().toLowerCase() === ruangan)
  ) {
    return {
      ok: false,
      error: "room_conflict",
      fieldErrors: {
        ruangan: ["Ruangan sudah dipakai pada waktu itu."],
      },
    }
  }

  if (overlaps.some((item) => item.dosenId === curriculum.dosenId)) {
    return {
      ok: false,
      error: "lecturer_conflict",
      fieldErrors: {
        kurikulumId: ["Dosen sudah mengajar pada waktu itu."],
      },
    }
  }

  await insertSchedule({
    tanggal: input.tanggal,
    jamMulai: input.jamMulai,
    jamSelesai: input.jamSelesai,
    ruangan: input.ruangan.trim(),
    idKurikulum: input.kurikulumId,
  })

  return { ok: true }
}

export async function updateScheduleService(
  id: number,
  input: UpdateScheduleInput,
): Promise<ScheduleMutationResult> {
  const schedule = await findScheduleById(id)
  if (!schedule) {
    return {
      ok: false,
      error: "schedule_not_found",
      fieldErrors: { scheduleId: ["Jadwal tidak ditemukan."] },
    }
  }

  const curriculum = await findCurriculumOption(input.kurikulumId)
  if (!curriculum) {
    return invalidField("kurikulumId", "Mata kuliah tidak ditemukan.")
  }

  if (!hariFromTanggal(input.tanggal)) {
    return invalidField("tanggal", "Tanggal tidak valid atau jatuh pada Minggu.")
  }

  if (input.status === "aktif") {
    const overlaps = await findOverlappingSchedules(
      {
        tanggal: input.tanggal,
        jamMulai: input.jamMulai,
        jamSelesai: input.jamSelesai,
        ruangan: input.ruangan,
      },
      id,
    )

    const ruangan = input.ruangan.trim().toLowerCase()
    if (
      overlaps.some((item) => item.ruangan.trim().toLowerCase() === ruangan)
    ) {
      return {
        ok: false,
        error: "room_conflict",
        fieldErrors: {
          ruangan: ["Ruangan sudah dipakai pada waktu itu."],
        },
      }
    }

    if (overlaps.some((item) => item.dosenId === curriculum.dosenId)) {
      return {
        ok: false,
        error: "lecturer_conflict",
        fieldErrors: {
          kurikulumId: ["Dosen sudah mengajar pada waktu itu."],
        },
      }
    }
  }

  await updateSchedule(id, {
    tanggal: input.tanggal,
    jamMulai: input.jamMulai,
    jamSelesai: input.jamSelesai,
    ruangan: input.ruangan.trim(),
    status: input.status,
    idKurikulum: input.kurikulumId,
  })

  return { ok: true }
}

export async function cancelScheduleService(
  id: number,
): Promise<ScheduleMutationResult> {
  const schedule = await findScheduleById(id)
  if (!schedule || schedule.status === "dibatalkan") {
    return {
      ok: false,
      error: "schedule_not_found",
      fieldErrors: {
        scheduleId: ["Jadwal tidak ditemukan atau sudah dibatalkan."],
      },
    }
  }

  await cancelSchedule(id)
  return { ok: true }
}
