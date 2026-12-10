"use client"

import { ChevronLeft } from "reicon-react"
import { Button } from "@/shared/components/ui/button"
import { useBackNavigation } from "../hooks"

export function BackButton() {
  const goBack = useBackNavigation()

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="min-h-10 gap-2 rounded-full px-2 font-semibold"
      onClick={goBack}
    >
      <ChevronLeft size={18} />
      Kembali
    </Button>
  )
}
