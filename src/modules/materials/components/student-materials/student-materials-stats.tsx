type Props = { total: number; courses: number; recent: number }

export function StudentMaterialsStats({ total, courses, recent }: Props) {
  return (
    <section aria-label="Ringkasan" className="grid grid-cols-3 gap-2.5">
      <div className="rounded-xl bg-linear-to-b from-primary to-primary-dark p-3 text-primary-foreground shadow-sm shadow-primary/20">
        <p className="text-[11px] font-semibold text-primary-foreground/85">Total materi</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{total}</p>
      </div>
      <div className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-border">
        <p className="text-[11px] font-semibold text-muted-foreground">Mata kuliah</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{courses}</p>
      </div>
      <div className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-border">
        <p className="text-[11px] font-semibold text-muted-foreground">Update 30 hari</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{recent}</p>
      </div>
    </section>
  )
}
