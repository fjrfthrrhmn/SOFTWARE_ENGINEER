"use client"

import { useState, useTransition } from "react"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale/id"
import { ArrowUpRight, Edit, Trash } from "reicon-react"
import { deleteMaterial } from "@/modules/materials/actions"
import { materialFileHref } from "@/modules/materials/file-url"
import type { MaterialListItem } from "@/modules/materials/types"
import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/components/ui/drawer"
import { toast } from "@/shared/components/ui/toast"
import { MaterialFileIcon, materialFileLabel } from "./material-file"
import {
  firstMaterialFieldError,
  materialMutationCopy,
} from "./lecturer-materials/lecturer-materials-form-drawer"

type MaterialDetailDrawerProps = {
  material: MaterialListItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (material: MaterialListItem) => void
  canManage?: boolean
  onSuccess?: () => void
}

export function MaterialDetailDrawer({
  material,
  open,
  onOpenChange,
  onEdit,
  canManage = true,
  onSuccess,
}: MaterialDetailDrawerProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!material) return

    startTransition(async () => {
      const result = await deleteMaterial({ materiId: material.id })

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Gagal Menghapus",
          description:
            firstMaterialFieldError(result.fieldErrors) ??
            materialMutationCopy[result.error],
        })
        return
      }

      toast.add({
        type: "success",
        title: "Materi Dihapus",
        description: `Materi "${material.judul}" berhasil dihapus.`,
      })
      setDialogOpen(false)
      onOpenChange(false)
      onSuccess?.()
    })
  }

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
        <DrawerContent className="mx-auto max-w-[640px] rounded-t-3xl">
          {material ? (
            <>
              <DrawerHeader className="p-5 pb-3 text-left">
                <DrawerTitle className="pr-6">{material.judul}</DrawerTitle>
                <DrawerDescription>
                  {material.kodeMataKuliah} · {material.namaMataKuliah}
                </DrawerDescription>
              </DrawerHeader>

              <div className="space-y-4 overflow-y-auto px-5 py-2">
                <div className="rounded-lg bg-card p-4 ring-1 ring-border">
                  <p className="text-sm text-foreground">
                    {material.deskripsi || "Belum ada deskripsi materi."}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-card p-4 ring-1 ring-border">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <MaterialFileIcon url={material.fileUrl} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {materialFileLabel(material.fileUrl)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Diperbarui{" "}
                      {format(material.updatedAt, "d MMM yyyy", {
                        locale: idLocale,
                      })}
                    </p>
                  </div>
                </div>

                <a
                  href={materialFileHref(material)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
                >
                  Buka materi
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </div>

              {canManage ? (
                <DrawerFooter className="p-5 pt-3">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => onEdit(material)}
                    >
                      <Edit aria-hidden />
                      Ubah
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="flex-1"
                      onClick={() => setDialogOpen(true)}
                    >
                      <Trash aria-hidden />
                      Hapus
                    </Button>
                  </div>
                </DrawerFooter>
              ) : null}
            </>
          ) : null}
        </DrawerContent>
      </Drawer>

      {canManage ? (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hapus Materi?</DialogTitle>
              <DialogDescription>
                {material
                  ? `Materi "${material.judul}" akan dihapus permanen.`
                  : "Materi akan dihapus permanen."}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose
                render={
                  <Button type="button" variant="outline" disabled={isPending}>
                    Batal
                  </Button>
                }
              />
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                onClick={handleDelete}
              >
                {isPending ? "Menghapus..." : "Hapus"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}
