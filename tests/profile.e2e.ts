import { config } from "dotenv"
import { beforeEach, describe, test } from "@e2e-dev/web"
import { expect } from "e2e"

config({ path: ".env.local" })

describe("profil pengguna", () => {
  beforeEach(async ({ app, screen, browser }) => {
    await app.open("/login")
    await screen
      .getByLabel("Email")
      .fill("dhandy.amir@studentconnect.local")
    await screen.getByLabel("Kata Sandi").fill("mahasiswa12345")
    await screen.getByRole("button", "Masuk").click()
    await expect(browser).toHaveURL("/onboarding")

    await app.open("/dashboard")
    await screen.getByRole("button", "Buka profil pengguna").click()
    await screen.getByRole("link", "Lihat profil").click()
    await expect(browser).toHaveURL("/dashboard/profile")
  })

  test("shows the signed-in user profile", async ({ screen }) => {
    await expect(
      screen.getByRole("heading", "Dhandy Amir Faisal"),
    ).toBeVisible()
    await expect(
      screen.getByText("dhandy.amir@studentconnect.local").first(),
    ).toBeVisible()
    await expect(screen.getByText("NIM")).toBeVisible()
    await expect(screen.getByText("Program studi")).toBeVisible()
  })

  test("changes the theme and logs out from preferences", async ({
    screen,
    browser,
  }) => {
    const themeButton = screen.getByRole("button", "Tema", { exact: false })
    await expect(themeButton).toContainText("Terang")
    await themeButton.click()
    await expect(themeButton).toContainText("Gelap")

    await screen.getByRole("button", "Keluar").click()
    const dialog = screen.getByRole("dialog", "Keluar dari akun?")
    await expect(dialog).toBeVisible()
    await dialog.getByRole("button", "Keluar").click()
    await expect(browser).toHaveURL("/login")
  })
})
