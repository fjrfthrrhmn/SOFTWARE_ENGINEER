import Image from "next/image"

type Props = { courseCount: number }

export function StudentMaterialsHero({ courseCount }: Props) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-b from-primary to-primary-dark p-5 text-primary-foreground shadow-lg shadow-primary/20">
      <div aria-hidden className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-primary-foreground/10" />
      <div aria-hidden className="pointer-events-none absolute -bottom-10 -left-6 size-28 rounded-full bg-primary-foreground/10" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary-foreground/85">{courseCount} mata kuliah</p>
          <h1 className="mt-1.5 text-[22px] leading-tight font-extrabold tracking-tight text-balance sm:text-2xl">
            Materi pembelajaran
          </h1>
          <p className="mt-1.5 max-w-[32ch] text-sm leading-6 text-primary-foreground/85">
            Materi dari kurikulummu, siap dibuka kapan saja.
          </p>
        </div>
        <Image
          src="/brand/folder.png"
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
