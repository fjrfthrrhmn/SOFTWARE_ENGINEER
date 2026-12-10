"use client"

import { useEffect, useState } from "react"
import { useForm } from "@tanstack/react-form"
import {
  createMaterial,
  updateMaterial,
} from "@/modules/materials/actions"
import { materialInputSchema, validateMaterialFile } from "@/modules/materials/schema"
import type {
  MaterialCourseOption,
  MaterialListItem,
  MaterialMutationError,
  MaterialMutationField,
} from "@/modules/materials/types"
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
import { Textarea } from "@/shared/components/ui/textarea"
import { toast } from "@/shared/components/ui/toast"

type FormValues = {
  judul: string
  mataKuliahId: number | null
  deskripsi: string
  fileUrl: string
}

type LecturerMaterialsFormDrawerProps = {
  material: MaterialListItem | null
  course: MaterialCourseOption | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export const materialMutationCopy: Record<MaterialMutationError, string> = {
  invalid_input: "Periksa kembali data yang diisi.",
  course_not_found: "Mata kuliah tidak ditemukan.",
  material_not_found: "Materi tidak ditemukan.",
  file_too_large: "Ukuran file maksimal 4MB.",
  file_type_not_allowed: "Tipe file harus PDF, PPT, DOC, atau MP4.",
  blob_not_configured: "Upload file belum dikonfigurasi. Gunakan URL materi.",
  upload_failed: "Gagal mengunggah file. Coba lagi atau gunakan URL.",
  server_error: "Gagal menyimpan data. Coba lagi.",
}

export function firstMaterialFieldError(
  fieldErrors?: Partial<Record<MaterialMutationField, string[]>>,
) {
  if (!fieldErrors) return null

  for (const messages of Object.values(fieldErrors)) {
    if (messages?.[0]) return messages[0]
  }

  return null
}

function valuesFromMaterial(
  material: MaterialListItem | null,
  course: MaterialCourseOption | null,
): FormValues {
  if (!material) {
    return {
      judul: "",
      mataKuliahId: course?.id ?? null,
      deskripsi: "",
      fileUrl: "",
    }
  }

  return {
    judul: material.judul,
    mataKuliahId: material.mataKuliahId,
    deskripsi: material.deskripsi ?? "",
    fileUrl: material.fileUrl,
  }
}

export function LecturerMaterialsFormDrawer({
  material,
  course,
  open,
  onOpenChange,
  onSuccess,
}: LecturerMaterialsFormDrawerProps) {
  const [file, setFile] = useState<File | null>(null)
  const [fileKey, setFileKey] = useState(0)

  const form = useForm({
    defaultValues: valuesFromMaterial(material, course),
    validators: {
      onSubmit: materialInputSchema as never,
    },
    onSubmit: async ({ value }) => {
      const fileResult = validateMaterialFile(file)
      if (!fileResult.ok) {
        toast.add({
          type: "error",
          title: "File Tidak Valid",
          description:
            firstMaterialFieldError(fileResult.fieldErrors) ??
            materialMutationCopy[fileResult.error],
        })
        return
      }

      if (!file && !value.fileUrl.trim()) {
        toast.add({
          type: "error",
          title: "Materi Belum Lengkap",
          description: "Isi URL materi atau pilih file.",
        })
        return
      }

      const formData = new FormData()
      formData.set("judul", value.judul)
      formData.set("mataKuliahId", String(value.mataKuliahId ?? 0))
      formData.set("deskripsi", value.deskripsi)
      formData.set("fileUrl", value.fileUrl)
      if (material) formData.set("materiId", String(material.id))
      if (file) formData.set("file", file)

      const result = material
        ? await updateMaterial(formData)
        : await createMaterial(formData)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Gagal Menyimpan",
          description:
            firstMaterialFieldError(result.fieldErrors) ??
            materialMutationCopy[result.error],
        })
        return
      }

      toast.add({
        type: "success",
        title: material ? "Materi Diperbarui" : "Materi Ditambahkan",
        description: material
          ? "Perubahan materi berhasil disimpan."
          : "Materi baru berhasil ditambahkan.",
      })
      setFile(null)
      setFileKey((key) => key + 1)
      onOpenChange(false)
      onSuccess?.()
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset(valuesFromMaterial(material, course))
  }, [open, material, course, form])

  function handleOpenChange(next: boolean) {
    if (!next) {
      setFile(null)
      setFileKey((key) => key + 1)
    }
    onOpenChange(next)
  }

  const courseLabel = material
    ? `${material.kodeMataKuliah} · ${material.namaMataKuliah}`
    : course
      ? `${course.kodeMataKuliah} · ${course.namaMataKuliah}`
      : null

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-w-[640px] rounded-t-3xl">
        <DrawerHeader className="p-5 pb-3 text-left">
          <DrawerTitle>
            {material ? "Ubah Materi" : "Tambah Materi"}
          </DrawerTitle>
          <DrawerDescription>
            {material
              ? "Perbarui informasi materi pembelajaran."
              : "Bagikan materi melalui URL atau unggah file."}
          </DrawerDescription>
        </DrawerHeader>

        <form
          noValidate
          id="material-form"
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <div className="space-y-4 overflow-y-auto px-5 py-2">
            <form.Field name="judul">
              {(field) => {
                const message = errorMessage(field.state.meta.errors)
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <div className="space-y-2">
                    <Label htmlFor="material-judul">Judul materi</Label>
                    <Input
                      id="material-judul"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      placeholder="Contoh: Pengantar Rekayasa Perangkat Lunak"
                      aria-invalid={invalid}
                    />
                    {invalid && message ? (
                      <p className="text-xs text-destructive">{message}</p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>

            <div className="space-y-2">
              <p className="text-sm font-medium leading-none">Mata kuliah</p>
              <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm font-medium">
                {courseLabel ?? "Pilih mata kuliah pada filter halaman."}
              </div>
              <p className="text-xs text-muted-foreground">
                Materi otomatis masuk ke mata kuliah yang Anda ampu.
              </p>
            </div>

            <form.Field name="deskripsi">
              {(field) => {
                const message = errorMessage(field.state.meta.errors)
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <div className="space-y-2">
                    <Label htmlFor="material-deskripsi">Deskripsi</Label>
                    <Textarea
                      id="material-deskripsi"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      placeholder="Ringkasan singkat materi (opsional)"
                      aria-invalid={invalid}
                    />
                    {invalid && message ? (
                      <p className="text-xs text-destructive">{message}</p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>

            <form.Field name="fileUrl">
              {(field) => {
                const message = errorMessage(field.state.meta.errors)
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <div className="space-y-2">
                    <Label htmlFor="material-url">URL materi</Label>
                    <Input
                      id="material-url"
                      type="url"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      placeholder="https://..."
                      aria-invalid={invalid}
                    />
                    <p className="text-xs text-muted-foreground">
                      Diabaikan jika Anda memilih file di bawah.
                    </p>
                    {invalid && message ? (
                      <p className="text-xs text-destructive">{message}</p>
                    ) : null}
                  </div>
                )
              }}
            </form.Field>

            <div className="space-y-2">
              <Label htmlFor="material-file">File materi</Label>
              <Input
                key={fileKey}
                id="material-file"
                type="file"
                accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4"
                onChange={(event) =>
                  setFile(event.target.files?.[0] ?? null)
                }
              />
              <p className="text-xs text-muted-foreground">
                PDF, PPT, DOC, atau MP4. Maksimal 4MB.
              </p>
            </div>
          </div>

          <DrawerFooter className="p-5 pt-3">
            <Button
              type="submit"
              form="material-form"
              disabled={!material && !course}
            >
              {material ? "Simpan Perubahan" : "Tambah Materi"}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

