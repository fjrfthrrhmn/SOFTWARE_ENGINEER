"use server"

import { revalidatePath } from "next/cache"
import type { ZodError } from "zod"
import { requireRole } from "@/lib/auth"
import { getUserProfile } from "@/modules/users/repository"
import {
  deleteMaterialSchema,
  materialInputSchema,
  validateMaterialFile,
} from "./schema"
import {
  createMaterialService,
  deleteMaterialService,
  updateMaterialService,
} from "./service"
import type {
  DeleteMaterialInput,
  MaterialInput,
  MaterialMutationField,
  MaterialMutationResult,
} from "./types"

const MATERIALS_PATH = "/dashboard/materials"

function invalidInput(error: ZodError): MaterialMutationResult {
  return {
    ok: false,
    error: "invalid_input",
    fieldErrors: error.flatten().fieldErrors as Partial<
      Record<MaterialMutationField, string[]>
    >,
  }
}

function serverError(): MaterialMutationResult {
  return { ok: false, error: "server_error" }
}

function readInput(formData: FormData): MaterialInput {
  return {
    judul: String(formData.get("judul") ?? ""),
    deskripsi: String(formData.get("deskripsi") ?? ""),
    mataKuliahId: Number(formData.get("mataKuliahId")),
    fileUrl: String(formData.get("fileUrl") ?? ""),
  }
}

function readFile(formData: FormData): File | null {
  const entry = formData.get("file")
  return entry instanceof File && entry.size > 0 ? entry : null
}

async function lecturerId() {
  const session = await requireRole(["dosen"])
  const user = await getUserProfile(session.userId)

  return user?.role === "dosen" && user.profile ? user.profile.id : null
}

export async function createMaterial(
  formData: FormData,
): Promise<MaterialMutationResult> {
  const idDosen = await lecturerId()
  if (!idDosen) return serverError()

  const parsed = materialInputSchema.safeParse(readInput(formData))
  if (!parsed.success) return invalidInput(parsed.error)

  const file = readFile(formData)
  const fileResult = validateMaterialFile(file)
  if (!fileResult.ok) return fileResult

  try {
    const result = await createMaterialService(idDosen, parsed.data, file)
    if (result.ok) revalidatePath(MATERIALS_PATH)
    return result
  } catch {
    return serverError()
  }
}

export async function updateMaterial(
  formData: FormData,
): Promise<MaterialMutationResult> {
  const idDosen = await lecturerId()
  if (!idDosen) return serverError()

  const materiId = Number(formData.get("materiId"))
  if (!Number.isInteger(materiId) || materiId <= 0) {
    return {
      ok: false,
      error: "invalid_input",
      fieldErrors: { materiId: ["Materi tidak valid."] },
    }
  }

  const parsed = materialInputSchema.safeParse(readInput(formData))
  if (!parsed.success) return invalidInput(parsed.error)

  const file = readFile(formData)
  const fileResult = validateMaterialFile(file)
  if (!fileResult.ok) return fileResult

  try {
    const result = await updateMaterialService(
      idDosen,
      materiId,
      parsed.data,
      file,
    )
    if (result.ok) revalidatePath(MATERIALS_PATH)
    return result
  } catch {
    return serverError()
  }
}

export async function deleteMaterial(
  input: DeleteMaterialInput,
): Promise<MaterialMutationResult> {
  const idDosen = await lecturerId()
  if (!idDosen) return serverError()

  const parsed = deleteMaterialSchema.safeParse(input)
  if (!parsed.success) return invalidInput(parsed.error)

  try {
    const result = await deleteMaterialService(idDosen, parsed.data.materiId)
    if (result.ok) revalidatePath(MATERIALS_PATH)
    return result
  } catch {
    return serverError()
  }
}
