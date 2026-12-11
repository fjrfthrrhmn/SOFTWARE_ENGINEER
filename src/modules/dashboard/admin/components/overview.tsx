import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "reicon-react"
import type { UserRoleCounts } from "@/modules/users/types"
import { Button } from "@/shared/components/ui/button"
import { Card } from "@/shared/components/ui/card"
import { ScrollArea } from "@/shared/components/ui/scroll-area"

const numberFormat = new Intl.NumberFormat("id-ID")

type OverviewStat = {
  label: string
  value: number
  image: string
  tint: string
  href?: string
}

type DataCounts = { prodi: number; materi: number; jadwalAktif: number }

export function AdminOverview({
  counts,
  dataCounts,
}: {
  counts: UserRoleCounts
  dataCounts: DataCounts
}) {
  const stats: OverviewStat[] = [
    {
      label: "Total mahasiswa",
      value: counts.mahasiswa,
      image: "/brand/student.png",
      tint: "from-orange-200",
      href: "/dashboard/users?role=mahasiswa",
    },
    {
      label: "Total dosen",
      value: counts.dosen,
      image: "/brand/lecturer.png",
      tint: "from-blue-200",
      href: "/dashboard/users?role=dosen",
    },
    {
      label: "Total admin",
      value: counts.admin,
      image: "/brand/admin.png",
      tint: "from-zinc-200",
      href: "/dashboard/users?role=admin",
    },
    {
      label: "Total prodi",
      value: dataCounts.prodi,
      image: "/brand/folder.png",
      tint: "from-emerald-200",
      href: "/dashboard/users",
    },
    {
      label: "Total materi",
      value: dataCounts.materi,
      image: "/brand/doc.png",
      tint: "from-violet-200",
    },
    {
      label: "Jadwal aktif",
      value: dataCounts.jadwalAktif,
      image: "/brand/calendar.png",
      tint: "from-rose-200",
      href: "/dashboard/schedule",
    },
  ]

  return (
    <section aria-labelledby="overview-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="overview-heading" className="text-base font-bold tracking-tight">
          Ringkasan
        </h2>
        <p className="text-xs font-medium text-muted-foreground">
          Informasi statistik akademik
        </p>
      </div>

      <ScrollArea className="-mx-5 py-4 overflow-x-auto px-5">
        <div className="flex w-max gap-3">
          {stats.map((stat) => (
            <Card
              key={stat.label}
              size="sm"
              className="w-56 shrink-0 gap-2 px-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`rounded-full bg-linear-to-b to-transparent p-2 ${stat.tint}`}
                >
                  <Image
                    src={stat.image}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 object-contain drop-shadow-sm"
                  />
                </div>
                {stat.href ? (
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Buka data ${stat.label.toLowerCase()}`}
                    className="size-10 rounded-md"
                    render={<Link href={stat.href} />}
                  >
                    <ArrowUpRight size={20} />
                  </Button>
                ) : null}
              </div>

              <p className="text-2xl font-extrabold tracking-tight tabular-nums">
                {numberFormat.format(stat.value)}
              </p>
              <p className="text-sm font-semibold text-muted-foreground">
                {stat.label}
              </p>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </section>
  )
}
