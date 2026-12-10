"use client"

import { Button } from "@/shared/components/ui/button"

export default function MaterialsError({ reset }: { reset: () => void }) {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center gap-3 px-5 text-center sm:px-6">
      <p className="text-sm font-semibold">
        Data materi tidak dapat ditampilkan.
      </p>
      <p className="text-xs text-muted-foreground">
        Terjadi kesalahan saat memuat materi. Silakan coba lagi.
      </p>
      <Button type="button" size="sm" onClick={reset}>
        Coba Lagi
      </Button>
    </main>
  )
}
