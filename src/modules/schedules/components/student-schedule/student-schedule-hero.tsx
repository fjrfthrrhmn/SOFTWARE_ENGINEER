import Image from "next/image"

type Props = {
  todayLabel: string
}

export function StudentScheduleHero({ todayLabel }: Props) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-b from-primary to-primary-dark p-5 text-primary-foreground shadow-lg shadow-primary/20">
      <div aria-hidden className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary-foreground/10" />
      <div aria-hidden className="pointer-events-none absolute -bottom-10 -left-6 size-28 rounded-full bg-primary-foreground/10" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary-foreground/85">{todayLabel}</p>
          <h1 className="mt-1.5 text-[22px] leading-tight font-extrabold tracking-tight text-balance sm:text-2xl">
            Jadwal Kuliah
          </h1>
          <p className="mt-1.5 max-w-[30ch] text-sm leading-6 text-primary-foreground/85">
            Lihat jadwal kelas pada kurikulum program studimu.
          </p>
        </div>
        <Image
          src="/brand/calendar.png"
          alt=""
          aria-hidden
          width={112}
          height={112}
          className="size-24 shrink-0 object-contain drop-shadow-sm sm:size-28"
        />
      </div>
    </section>
  )
}
