import { z, type RefinementCtx } from "zod"

export function hariFromTanggal(tanggal: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggal)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  const weekday = date.getUTCDay()
  return weekday === 0 ? null : weekday
}

const validateWaktu = (
  value: { jamMulai: string; jamSelesai: string },
  ctx: RefinementCtx,
) => {
  if (value.jamMulai >= value.jamSelesai) {
    ctx.addIssue({
      code: "custom",
      path: ["jamSelesai"],
      message: "Jam selesai harus lebih lambat dari jam mulai.",
    })
  }
}

const kurikulumIdSchema = z.number().int().positive("Mata kuliah wajib dipilih.")

const tanggalSchema = z
  .string()
  .refine(
    (value) => hariFromTanggal(value) !== null,
    "Tanggal tidak valid atau jatuh pada Minggu.",
  )

const jamSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format jam harus HH:mm.")

const ruanganSchema = z
  .string()
  .trim()
  .min(1, "Ruangan wajib diisi.")
  .max(50, "Ruangan terlalu panjang.")

const jadwalFields = {
  kurikulumId: kurikulumIdSchema,
  tanggal: tanggalSchema,
  jamMulai: jamSchema,
  jamSelesai: jamSchema,
  ruangan: ruanganSchema,
}

export const createScheduleSchema = z.object(jadwalFields).superRefine(validateWaktu)

export const updateScheduleSchema = z
  .object({
    ...jadwalFields,
    status: z.enum(["aktif", "dibatalkan"]),
  })
  .superRefine(validateWaktu)

export const cancelScheduleSchema = z.object({
  scheduleId: z.number().int().positive(),
})
