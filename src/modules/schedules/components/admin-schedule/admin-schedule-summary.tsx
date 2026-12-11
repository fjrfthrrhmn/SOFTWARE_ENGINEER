"use client"

type AdminScheduleSummaryProps = {
  total: number
  active: number
  completed: number
  cancelled: number
}

export function AdminScheduleSummary({
  total,
  active,
  completed,
  cancelled,
}: AdminScheduleSummaryProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-muted-foreground">
      <span>
        <span className="font-extrabold text-foreground tabular-nums">
          {total}
        </span>{" "}
        jadwal bulan ini
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-primary" />
        <span className="tabular-nums">{active}</span> aktif
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        <span className="tabular-nums">{completed}</span> selesai
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-muted-foreground" />
        <span className="tabular-nums">{cancelled}</span> dibatalkan
      </span>
    </div>
  )
}
