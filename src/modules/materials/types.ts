export type MaterialListItem = {
  id: number
  judul: string
  deskripsi: string | null
  fileUrl: string
  mataKuliahId: number
  kodeMataKuliah: string
  namaMataKuliah: string
  createdAt: Date
  updatedAt: Date
}

export type MaterialCourseOption = {
  id: number
  kodeMataKuliah: string
  namaMataKuliah: string
}

export type MaterialInput = {
  judul: string
  deskripsi: string
  mataKuliahId: number
  fileUrl: string
}

export type DeleteMaterialInput = {
  materiId: number
}

export type MaterialMutationField =
  | "materiId"
  | "judul"
  | "deskripsi"
  | "mataKuliahId"
  | "fileUrl"
  | "file"

export type MaterialMutationError =
  | "invalid_input"
  | "course_not_found"
  | "material_not_found"
  | "file_too_large"
  | "file_type_not_allowed"
  | "blob_not_configured"
  | "upload_failed"
  | "server_error"

export type MaterialMutationResult =
  | { ok: true }
  | {
      ok: false
      error: MaterialMutationError
      fieldErrors?: Partial<Record<MaterialMutationField, string[]>>
    }
