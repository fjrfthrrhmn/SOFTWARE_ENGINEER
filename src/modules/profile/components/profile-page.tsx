import Image from "next/image"
import { ScreenShell } from "@/shared/components/screen-shell"
import type { ProfileView } from "../utils"
import {
  detailLabelClassName,
  detailListClassName,
  detailRowClassName,
  detailValueClassName,
  sectionHeadingClassName,
} from "../styles"
import { BackButton } from "./back-button"
import { ProfilePreferences } from "./profile-preferences"

export function ProfilePage({ view }: { view: ProfileView }) {
  return (
    <ScreenShell className="bg-background">
      <header className="sticky top-0 z-30 bg-background/85 py-2">
        <nav aria-label="Navigasi profil" className="flex w-full items-center">
          <BackButton />
        </nav>
      </header>

      <main className="relative z-10 flex flex-1 flex-col">
        <section
          aria-labelledby="profile-name"
          className="relative isolate px-5 pt-9 pb-14 sm:px-6"
        >
          <Image
            src="/bg/profile.webp"
            alt=""
            fill
            priority
            className="z-0 object-cover object-center relative"
          />

          <div className="flex items-center gap-4 z-10 relative">
            <Image
              src={view.image}
              alt={`Foto profil ${view.name}`}
              width={96}
              height={96}
              className="size-18 shrink-0 rounded-[1.35rem] bg-white/15 object-contain p-1 shadow-lg ring-1 ring-white/25 sm:size-24"
            />
            <div className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-5 items-center gap-1.5 rounded-full bg-white/15 px-2.5 text-[11px] text-white ring-1 ring-white/25">
                  <span
                    className={`size-1.5 rounded-full ${view.isActive ? "bg-emerald-300" : "bg-red-300"}`}
                  />
                  {view.statusLabel}
                </span>
              </div>
              <h1
                id="profile-name"
                className="text-[27px] leading-[1.08] font-extrabold tracking-[-0.035em] text-white text-balance sm:text-3xl"
              >
                {view.name}
              </h1>
              <p className="truncate text-[13px] font-medium text-white/85">
                {view.email}
              </p>
            </div>
          </div>
        </section>

        <div className="relative flex-1 bg-background px-4 pt-7 pb-[calc(2rem+env(safe-area-inset-bottom))] shadow-[0_-14px_36px_rgba(15,23,42,0.07)] sm:px-6">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className={sectionHeadingClassName}>
              Tentang
            </h2>
            <div className="mt-3">
              <p className="max-w-[58ch] text-sm leading-[1.7] text-muted-foreground text-pretty">
                {view.about}
              </p>
            </div>
          </section>

          <section aria-labelledby="details-heading" className="mt-7">
            <h2 id="details-heading" className={sectionHeadingClassName}>
              Informasi lengkap
            </h2>

            <dl className={detailListClassName}>
              {view.details.map((row) => (
                <div key={row.label} className={detailRowClassName}>
                  <dt className={detailLabelClassName}>{row.label}</dt>
                  <dd className={detailValueClassName}>{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <ProfilePreferences />
        </div>
      </main>
    </ScreenShell>
  )
}
