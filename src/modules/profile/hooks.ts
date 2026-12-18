"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { toast } from "@/shared/components/ui/toast"
import { PROFILE_LANGUAGES, type ProfileLanguage } from "./constants"

export function useProfilePreferences() {
  const { resolvedTheme, setTheme } = useTheme()
  const [language] = useState<ProfileLanguage>("Indonesia")
  const [languageOpen, setLanguageOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const isDark = resolvedTheme === "dark"

  return {
    languages: PROFILE_LANGUAGES,
    language,
    languageOpen,
    setLanguageOpen,
    notifications: false,
    logoutOpen,
    setLogoutOpen,
    isDark,
    themeLabel: isDark ? "Gelap" : "Terang",
    notificationLabel: "Belum tersedia",
    toggleTheme: () => setTheme(isDark ? "light" : "dark"),
    toggleNotifications: () => {
      toast.add({
        type: "info",
        title: "Notifikasi belum tersedia",
        description: "Fitur ini akan hadir pada versi berikutnya.",
      })
    },
    selectLanguage: (_option: ProfileLanguage) => {
      setLanguageOpen(false)
      toast.add({
        type: "info",
        title: "Pilihan bahasa belum tersedia",
        description: "Demo saat ini menggunakan Bahasa Indonesia.",
      })
    },
    showHelp: () =>
      toast.add({
        type: "info",
        title: "Pusat bantuan",
        description: "Hubungi admin kampus untuk bantuan.",
      }),
    showPrivacy: () =>
      toast.add({
        type: "info",
        title: "Privasi dan keamanan",
        description: "Pengaturan ini belum tersedia.",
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
