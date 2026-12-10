import { z } from "zod"
import type { MaterialMutationResult } from "./types"

export const MAX_MATERIAL_FILE_SIZE = 4 * 1024 * 1024

const allowedExtensions = new Set(["pdf", "ppt", "pptx", "doc", "docx", "mp4"])

const allowedMimeTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "video/mp4",
])

export const materialInputSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(1, "Judul wajib diisi.")
    .max(150, "Judul maksimal 150 karakter."),
  deskripsi: z
    .string()
    .trim()
    .max(2000, "Deskripsi maksimal 2000 karakter."),
  mataKuliahId: z.number().int().positive("Mata kuliah wajib dipilih."),
  fileUrl: z
    .string()
    .trim()
    .max(2048, "URL terlalu panjang.")
    .refine(
      (value) => value === "" || /^https?:\/\//i.test(value),
      "URL harus diawali http:// atau https://.",
    ),
})

export const deleteMaterialSchema = z.object({
  materiId: z.number().int().positive(),
})

export function validateMaterialFile(file: File | null): MaterialMutationResult {
  if (!file) return { ok: true }

  if (file.size > MAX_MATERIAL_FILE_SIZE) {
    return {
      ok: false,
      error: "file_too_large",
      fieldErrors: { file: ["Ukuran file maksimal 4MB."] },
    }
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  const mimeAllowed =
    !file.type ||
    file.type === "application/octet-stream" ||
    allowedMimeTypes.has(file.type)

  if (!allowedExtensions.has(extension) || !mimeAllowed) {
    return {
      ok: false,
      error: "file_type_not_allowed",
      fieldErrors: { file: ["Tipe file harus PDF, PPT, DOC, atau MP4."] },
    }
  }

  return { ok: true }
}
