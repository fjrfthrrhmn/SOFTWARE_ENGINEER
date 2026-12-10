type Props = {
  todayCount: number
  weekCount: number
  sks: number
}

export function StudentScheduleStats({ todayCount, weekCount, sks }: Props) {
  return (
    <section aria-label="Ringkasan" className="grid grid-cols-3 gap-2.5">
      <div className="rounded-xl bg-linear-to-b from-primary to-primary-dark p-3 text-primary-foreground shadow-sm shadow-primary/20">
        <p className="text-[11px] font-semibold text-primary-foreground/85">Kelas hari ini</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{todayCount}</p>
      </div>
      <div className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-border">
        <p className="text-[11px] font-semibold text-muted-foreground">Kelas per minggu</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{weekCount}</p>
      </div>
      <div className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-border">
        <p className="text-[11px] font-semibold text-muted-foreground">Total SKS</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{sks}</p>
      </div>
    </section>
  )
}
