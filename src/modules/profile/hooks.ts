"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { toast } from "@/shared/components/ui/toast"
import { PROFILE_LANGUAGES, type ProfileLanguage } from "./constants"

export function useProfilePreferences() {
  const { resolvedTheme, setTheme } = useTheme()
  const [language, setLanguage] = useState<ProfileLanguage>("Indonesia")
  const [languageOpen, setLanguageOpen] = useState(false)
  const [notifications, setNotifications] = useState(true)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const isDark = resolvedTheme === "dark"

  return {
    languages: PROFILE_LANGUAGES,
    language,
    languageOpen,
    setLanguageOpen,
    notifications,
    logoutOpen,
    setLogoutOpen,
    isDark,
    themeLabel: isDark ? "Gelap" : "Terang",
    notificationLabel: notifications ? "Aktif" : "Nonaktif",
    toggleTheme: () => setTheme(isDark ? "light" : "dark"),
    toggleNotifications: () => {
      const next = !notifications
      setNotifications(next)
      toast.add({
        type: "info",
        title: `Notifikasi ${next ? "aktif" : "nonaktif"}`,
      })
    },
    selectLanguage: (option: ProfileLanguage) => {
      setLanguage(option)
      setLanguageOpen(false)
      toast.add({ type: "info", title: `Bahasa diubah ke ${option}` })
    },
    showHelp: () =>
      toast.add({
        type: "info",
        title: "Pusat bantuan",
        description: "Belum tersedia.",
      }),
    showPrivacy: () =>
      toast.add({
        type: "info",
        title: "Privasi dan keamanan",
        description: "Belum tersedia.",
      }),
  }
}

export function useBackNavigation(fallback = "/dashboard") {
  const router = useRouter()

  return () => {
    if (window.history.length > 1) router.back()
    else router.push(fallback)
  }
}
