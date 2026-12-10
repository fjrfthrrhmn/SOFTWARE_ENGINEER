import { randomUUID } from "node:crypto"
import { del, put } from "@vercel/blob"
import { isBlobUrl } from "./file-url"
import {
  deleteMaterial,
  findCourseForLecturer,
  findMaterialForLecturer,
  insertMaterial,
  updateMaterial,
} from "./repository"
import type { MaterialInput, MaterialMutationResult } from "./types"

function sanitizeFileName(name: string) {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")

  return cleaned.slice(-120) || "file"
}

async function removeBlobIfOwned(url: string) {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token || !isBlobUrl(url)) return

  try {
    await del(url, { token })
  } catch {}
}

async function resolveFileUrl(
  idDosen: number,
  input: MaterialInput,
  file: File | null,
): Promise<MaterialMutationResult | { ok: true; fileUrl: string }> {
  if (!file) {
    if (!input.fileUrl) {
      return {
        ok: false,
        error: "invalid_input",
        fieldErrors: { fileUrl: ["Isi URL atau pilih file."] },
      }
    }

    return { ok: true, fileUrl: input.fileUrl }
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return { ok: false, error: "blob_not_configured" }

  try {
    const blob = await put(
      `materials/${idDosen}/${randomUUID()}-${sanitizeFileName(file.name)}`,
      file,
      {
        access: "private",
        token,
        contentType: file.type || undefined,
      },
    )

    return { ok: true, fileUrl: blob.url }
  } catch (error) {
    console.error("[materials.upload]", error)
    return { ok: false, error: "upload_failed" }
  }
}

export async function createMaterialService(
  idDosen: number,
  input: MaterialInput,
  file: File | null,
): Promise<MaterialMutationResult> {
  const course = await findCourseForLecturer(input.mataKuliahId, idDosen)
  if (!course) return { ok: false, error: "course_not_found" }

  const resolved = await resolveFileUrl(idDosen, input, file)
  if (!resolved.ok) return resolved
  if (!("fileUrl" in resolved)) return { ok: false, error: "server_error" }

  await insertMaterial({
    judul: input.judul,
    deskripsi: input.deskripsi || null,
    fileUrl: resolved.fileUrl,
    idMataKuliah: input.mataKuliahId,
  })

  return { ok: true }
}

export async function updateMaterialService(
  idDosen: number,
  materiId: number,
  input: MaterialInput,
  file: File | null,
): Promise<MaterialMutationResult> {
  const existing = await findMaterialForLecturer(materiId, idDosen)
  if (!existing) return { ok: false, error: "material_not_found" }

  const resolved = await resolveFileUrl(idDosen, input, file)
  if (!resolved.ok) return resolved
  if (!("fileUrl" in resolved)) return { ok: false, error: "server_error" }

  await updateMaterial(materiId, {
    judul: input.judul,
    deskripsi: input.deskripsi || null,
    fileUrl: resolved.fileUrl,
  })

  if (file && existing.fileUrl !== resolved.fileUrl) {
    await removeBlobIfOwned(existing.fileUrl)
  }

  return { ok: true }
}

export async function deleteMaterialService(
  idDosen: number,
  materiId: number,
): Promise<MaterialMutationResult> {
  const existing = await findMaterialForLecturer(materiId, idDosen)
  if (!existing) return { ok: false, error: "material_not_found" }

  await deleteMaterial(materiId)
  await removeBlobIfOwned(existing.fileUrl)

  return { ok: true }
}
