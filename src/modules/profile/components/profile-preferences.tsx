"use client"

import {
  Bell,
  ChevronRight,
  Globe,
  HelpCircle,
  Logout,
  Moon,
  ShieldCheck,
  Sun,
} from "reicon-react"
import { logout } from "@/modules/auth/actions"
import { cn } from "@/lib/utils"
import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import { Toaster } from "@/shared/components/ui/toast"
import { useProfilePreferences } from "../hooks"
import {
  preferenceChevronClassName,
  preferenceIconClassName,
  preferenceRowClassName,
  preferenceSubtitleClassName,
  preferenceTextClassName,
  preferenceTitleClassName,
  sectionHeadingClassName,
  toggleKnobClassName,
  toggleTrackClassName,
} from "../styles"

function Toggle({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={toggleTrackClassName}>
      <span className={cn(toggleKnobClassName, on && "translate-x-5")} />
    </span>
  )
}

export function ProfilePreferences() {
  const {
    languages,
    language,
    languageOpen,
    setLanguageOpen,
    notifications,
    logoutOpen,
    setLogoutOpen,
    isDark,
    themeLabel,
    notificationLabel,
    toggleTheme,
    toggleNotifications,
    selectLanguage,
    showHelp,
    showPrivacy,
  } = useProfilePreferences()

  return (
    <section aria-labelledby="preferences-heading" className="mt-7">
      <h2 id="preferences-heading" className={sectionHeadingClassName}>
        Preferensi
      </h2>

      <div className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <button
          type="button"
          aria-pressed={isDark}
          className={preferenceRowClassName}
          onClick={toggleTheme}
        >
          <span className={preferenceIconClassName}>
            {isDark ? <Moon size={18} /> : <Sun size={18} />}
          </span>
          <span className={preferenceTextClassName}>
            <span className={preferenceTitleClassName}>Tema</span>
            <span className={preferenceSubtitleClassName}>{themeLabel}</span>
          </span>
          <Toggle on={isDark} />
        </button>

        <button
          type="button"
          className={preferenceRowClassName}
          onClick={() => setLanguageOpen(true)}
        >
          <span className={preferenceIconClassName}>
            <Globe size={18} />
          </span>
          <span className={preferenceTextClassName}>
            <span className={preferenceTitleClassName}>Bahasa</span>
            <span className={preferenceSubtitleClassName}>{language}</span>
          </span>
          <ChevronRight size={18} className={preferenceChevronClassName} />
        </button>

        <button
          type="button"
          aria-pressed={notifications}
          className={preferenceRowClassName}
          onClick={toggleNotifications}
        >
          <span className={preferenceIconClassName}>
            <Bell size={18} />
          </span>
          <span className={preferenceTextClassName}>
            <span className={preferenceTitleClassName}>Notifikasi</span>
            <span className={preferenceSubtitleClassName}>
              {notificationLabel}
            </span>
          </span>
          <Toggle on={notifications} />
        </button>

        <button
          type="button"
          className={preferenceRowClassName}
          onClick={showHelp}
        >
          <span className={preferenceIconClassName}>
            <HelpCircle size={18} />
          </span>
          <span className={preferenceTextClassName}>
            <span className={preferenceTitleClassName}>Pusat bantuan</span>
            <span className={preferenceSubtitleClassName}>
              Panduan dan kontak admin
            </span>
          </span>
          <ChevronRight size={18} className={preferenceChevronClassName} />
        </button>

        <button
          type="button"
          className={preferenceRowClassName}
          onClick={showPrivacy}
        >
          <span className={preferenceIconClassName}>
            <ShieldCheck size={18} />
          </span>
          <span className={preferenceTextClassName}>
            <span className={preferenceTitleClassName}>
              Privasi dan keamanan
            </span>
            <span className={preferenceSubtitleClassName}>
              Kata sandi dan sesi masuk
            </span>
          </span>
          <ChevronRight size={18} className={preferenceChevronClassName} />
        </button>
      </div>

      <Button
        type="button"
        variant="destructive"
        className="mt-3 w-full gap-2"
        onClick={() => setLogoutOpen(true)}
      >
        <Logout size={17} />
        Keluar
      </Button>

      <Dialog open={languageOpen} onOpenChange={setLanguageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pilih bahasa</DialogTitle>
            <DialogDescription>
              Pilih bahasa tampilan yang ingin digunakan.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 grid gap-2">
            {languages.map((option) => {
              const selected = option === language
              return (
                <Button
                  key={option}
                  type="button"
                  variant="outline"
                  className={cn(
                    "justify-between",
                    selected && "border-primary bg-primary/5 text-primary",
                  )}
                  onClick={() => selectLanguage(option)}
                >
                  {option}
                  {selected ? <ChevronRight size={17} /> : null}
                </Button>
              )
            })}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Keluar dari akun?</DialogTitle>
            <DialogDescription>
              Kamu perlu masuk lagi untuk membuka StudentConnect.
            </DialogDescription>
          </DialogHeader>
          <form action={logout} className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLogoutOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" variant="destructive">
              <Logout size={16} />
              Keluar
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Toaster />
    </section>
  )
}
