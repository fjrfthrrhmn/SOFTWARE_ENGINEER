import {
  DocumentText,
  FilePdf,
  Link2,
  Presentation,
  Video,
  type IconComponent,
} from "reicon-react"
import { cn } from "@/lib/utils"

function extensionFromUrl(url: string) {
  try {
    const pathname = new URL(url).pathname
    return pathname.split(".").pop()?.toLowerCase() ?? ""
  } catch {
    return ""
  }
}

export function materialFileLabel(url: string) {
  try {
    const pathname = decodeURIComponent(new URL(url).pathname)
    const name = pathname.split("/").pop()
    return name || "Buka materi"
  } catch {
    return "Buka materi"
  }
}

export function MaterialFileIcon({
  url,
  className,
}: {
  url: string
  className?: string
}) {
  const extension = extensionFromUrl(url)
  let Icon: IconComponent = Link2

  if (extension === "pdf") Icon = FilePdf
  else if (extension === "ppt" || extension === "pptx") Icon = Presentation
  else if (extension === "doc" || extension === "docx") Icon = DocumentText
  else if (extension === "mp4") Icon = Video

  return <Icon aria-hidden className={cn("size-4", className)} />
}

export function materialTone(url: string) {
  const extension = extensionFromUrl(url)
  if (extension === "pdf") return { border: "border-l-rose-500", icon: "bg-rose-500/10 text-rose-600" }
  if (extension === "ppt" || extension === "pptx") return { border: "border-l-amber-500", icon: "bg-amber-500/10 text-amber-600" }
  if (extension === "doc" || extension === "docx") return { border: "border-l-sky-500", icon: "bg-sky-500/10 text-sky-600" }
  if (extension === "mp4") return { border: "border-l-violet-500", icon: "bg-violet-500/10 text-violet-600" }
  return { border: "border-l-primary", icon: "bg-primary/10 text-primary" }
}
