type Props = { total: number; courses: number; recent: number }

export function LecturerMaterialsStats({ total, courses, recent }: Props) {
  const items = [
    { label: "Total materi", value: total, accent: true },
    { label: "Mata kuliah", value: courses, accent: false },
    { label: "Update 30 hari", value: recent, accent: false },
  ]
  return (
    <section aria-label="Ringkasan" className="grid grid-cols-3 gap-2.5">
      {items.map((item) => (
        <div key={item.label}
          className={item.accent
            ? "rounded-xl bg-linear-to-b from-primary to-primary-dark p-3 text-primary-foreground shadow-sm shadow-primary/20"
            : "rounded-xl bg-card p-3 shadow-sm ring-1 ring-border"}>
          <p className={`text-[11px] font-semibold ${item.accent ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{item.label}</p>
          <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{item.value}</p>
        </div>
      ))}
    </section>
  )
}
