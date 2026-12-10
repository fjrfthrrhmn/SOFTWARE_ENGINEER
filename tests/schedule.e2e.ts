import type { Browser, WebApp } from "@e2e-dev/web"
import { config } from "dotenv"
import { beforeEach, describe, test } from "@e2e-dev/web"
import { expect } from "e2e"
import type { Locator, Screen } from "e2e"
import { eq, like } from "drizzle-orm"

config({ path: ".env.local" })

type Fixtures = { browser: Browser; app: WebApp; screen: Screen }

const searchLabel = "Cari mata kuliah, kode, dosen, atau ruangan"

function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function dateAfter(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  if (date.getDay() === 0) date.setDate(date.getDate() + 1)
  return dateKey(date)
}

function nextWeekday(weekday: number) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  const delta = (weekday - date.getDay() + 7) % 7 || 7
  date.setDate(date.getDate() + delta)
  return dateKey(date)
}

function roomPath(room?: string, date = nextWeekday(1)) {
  const url = new URL("/dashboard/schedule", "http://localhost")
  url.searchParams.set("date", date)
  url.searchParams.set("month", date.slice(0, 7))
  if (room) url.searchParams.set("q", room)
  return url.pathname + url.search
}

function makeScheduleData() {
  const suffix = `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`

  return {
    room: `E2E-${suffix}`,
    tanggal: dateAfter(60),
    start: "06:00",
    end: "07:00",
    updatedStart: "09:00",
    updatedEnd: "10:00",
  }
}

async function loginAdmin({ app, screen, browser }: Fixtures) {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error("SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD wajib diisi.")
  }

  await app.open("/login")
  await screen.getByLabel("Email").fill(email)
  await screen.getByLabel("Kata Sandi").fill(password)
  await screen.getByRole("button", "Masuk").click()
  await expect(browser).toHaveURL("/onboarding")
}

async function fillCreateForm(
  drawer: Locator,
  room: string,
  start: string,
  end: string,
) {
  await expect(drawer.getByLabel("Dosen pengampu")).toHaveValue("Budi Santoso, M.Kom.")
  await expect(drawer.getByLabel("Program studi")).toHaveValue("Teknik Informatika")
  await drawer.getByLabel("Jam mulai").fill(start)
  await drawer.getByLabel("Jam selesai").fill(end)
  await drawer.getByLabel("Ruangan").fill(room)
}

describe("dashboard jadwal", () => {
  beforeEach(async ({ app, screen, browser }) => {
    const { db } = await import("@/db")
    const { jadwalKuliah } = await import("@/db/schema")
    await db.delete(jadwalKuliah).where(like(jadwalKuliah.ruangan, "E2E-%"))
    await db
      .update(jadwalKuliah)
      .set({ tanggal: nextWeekday(1) })
      .where(eq(jadwalKuliah.ruangan, "B201"))

    await loginAdmin({ app, screen, browser })
    await app.open("/dashboard/schedule")
    await expect(screen.getByRole("heading", "Kelola Jadwal")).toBeVisible()
  })

  test("shows the calendar, summary, and seeded schedule", async ({ app, screen }) => {
    await expect(screen.getByText(/jadwal bulan ini/)).toBeVisible()
    await expect(screen.getByRole("button", "Filter jadwal")).toBeVisible()
    await expect(screen.getByRole("button", "Tambah Jadwal").first()).toBeVisible()

    await app.open(roomPath())
    await expect(screen.getByText("Rekayasa Perangkat Lunak").first()).toBeVisible()
    await expect(screen.getByText("Budi Santoso, M.Kom.").first()).toBeVisible()
    await expect(screen.getByText("B201")).toBeVisible()
    await expect(screen.getByText("08:00 – 10:30")).toBeVisible()
  })

  test("searches and filters schedules from the URL", async ({ app, screen, browser }) => {
    await app.open(roomPath("B201"))
    await expect(screen.getByText("Rekayasa Perangkat Lunak").first()).toBeVisible()
    await expect(browser).toHaveURL(/q=B201/)

    await screen.getByRole("button", "Filter jadwal").click()
    await screen.getByRole("combobox", "Status").click()
    await screen.getByRole("option", "Dibatalkan").click()
    await expect(browser).toHaveURL(/status=dibatalkan/)
    await expect(screen.getByText("B201")).toBeHidden()

    await screen.getByRole("combobox", "Status").click()
    await screen.getByRole("option", "Aktif").click()
    await screen.getByRole("combobox", "Program studi").click()
    await screen.getByRole("option", "Teknik Informatika").click()
    await expect(browser).toHaveURL(/status=aktif/)
    await expect(browser).toHaveURL(/prodi=/)
    await expect(screen.getByText("B201")).toBeVisible()

    const monday = nextWeekday(1)
    await screen.getByLabel("Tanggal mulai rentang").fill(monday)
    await screen.getByLabel("Tanggal akhir rentang").fill(monday)
    await expect(browser).toHaveURL(/from=/)
    await expect(browser).toHaveURL(/to=/)
    await expect(screen.getByText("B201")).toBeVisible()

    await screen.getByRole("button", "Atur ulang filter").click()
    await expect(browser).toHaveURL("/dashboard/schedule")
    await expect(screen.getByText(/jadwal bulan ini/)).toBeVisible()
    await screen.getByRole("button", "Selesai").click()
    await screen.getByRole("button", "Besok").click()
    await expect(browser).toHaveURL(new RegExp(`date=${dateAfter(1)}`))
  })

  test("creates a schedule and rejects a room conflict", async ({ app, screen }) => {
    const data = makeScheduleData()

    await app.open(roomPath(undefined, data.tanggal))
    await screen.getByRole("button", "Tambah Jadwal").first().click()
    const drawer = screen.getByRole("dialog", "Tambah Jadwal")
    await fillCreateForm(drawer, data.room, data.start, data.end)
    await drawer.getByRole("button", "Simpan Jadwal").click()
    await expect(screen.getByText("Jadwal Ditambahkan")).toBeVisible()

    await screen.getByLabel(searchLabel).fill(data.room)
    await expect(screen.getByText(data.room)).toBeVisible()

    await app.open(roomPath())
    await screen.getByRole("button", "Tambah Jadwal").first().click()
    const conflictDrawer = screen.getByRole("dialog", "Tambah Jadwal")
    await fillCreateForm(conflictDrawer, "B201", "09:00", "10:00")
    await conflictDrawer.getByRole("button", "Simpan Jadwal").click()
    await expect(screen.getByText("Ruangan sudah dipakai pada waktu itu.")).toBeVisible()
  })

  test("schedule appears only on its exact date, not every week", async ({ app, screen }) => {
    const data = makeScheduleData()

    await app.open(roomPath(undefined, data.tanggal))
    await screen.getByRole("button", "Tambah Jadwal").first().click()
    const drawer = screen.getByRole("dialog", "Tambah Jadwal")
    await fillCreateForm(drawer, data.room, data.start, data.end)
    await drawer.getByRole("button", "Simpan Jadwal").click()
    await expect(screen.getByText("Jadwal Ditambahkan")).toBeVisible()
    await screen.getByLabel(searchLabel).fill(data.room)
    await expect(screen.getByText(data.room)).toBeVisible()

    const weekLater = new Date(`${data.tanggal}T12:00:00`)
    weekLater.setDate(weekLater.getDate() + 7)
    const weekLaterKey = dateKey(weekLater)
    await app.open(
      `/dashboard/schedule?date=${weekLaterKey}&month=${weekLaterKey.slice(0, 7)}&q=${data.room}`,
    )
    await expect(screen.getByText(data.room)).toBeHidden()
    await expect(screen.getByText("Belum ada jadwal pada tanggal ini.")).toBeVisible()
  })

  test("updates a schedule from its card", async ({ app, screen }) => {
    const data = makeScheduleData()
    const updatedRoom = `${data.room}-U`

    await app.open(roomPath(undefined, data.tanggal))
    await screen.getByRole("button", "Tambah Jadwal").first().click()
    const createDrawer = screen.getByRole("dialog", "Tambah Jadwal")
    await fillCreateForm(createDrawer, data.room, data.start, data.end)
    await createDrawer.getByRole("button", "Simpan Jadwal").click()
    await screen.getByLabel(searchLabel).fill(data.room)
    await expect(screen.getByText(data.room)).toBeVisible()

    await screen.getByRole("button", "Ubah").click()
    const updateDrawer = screen.getByRole("dialog", "Ubah Jadwal")
    await updateDrawer.getByLabel("Jam mulai").fill(data.updatedStart)
    await updateDrawer.getByLabel("Jam selesai").fill(data.updatedEnd)
    await updateDrawer.getByLabel("Ruangan").fill(updatedRoom)
    await updateDrawer.getByRole("button", "Simpan Jadwal").click()
    await expect(screen.getByText("Perubahan Disimpan")).toBeVisible()

    await screen.getByLabel(searchLabel).fill(updatedRoom)
    await expect(screen.getByText(`${data.updatedStart} – ${data.updatedEnd}`)).toBeVisible()
  })

  test("marks a past schedule as selesai and filters it", async ({
    app,
    screen,
  }) => {
    const today = dateKey(new Date())
    const { db } = await import("@/db")
    const { jadwalKuliah } = await import("@/db/schema")

    try {
      await db
        .update(jadwalKuliah)
        .set({
          tanggal: today,
          jamMulai: "00:00:00",
          jamSelesai: "00:01:00",
        })
        .where(eq(jadwalKuliah.ruangan, "B201"))

      await app.open(
        `/dashboard/schedule?date=${today}&month=${today.slice(0, 7)}&q=B201&status=selesai`,
      )
      const card = screen.getByRole("article").filter({ hasText: "B201" })
      await expect(card).toBeVisible()
      await expect(card.getByText("Selesai")).toBeVisible()
      await expect(card.getByRole("button", "Batalkan")).toBeHidden()

      await app.open(
        `/dashboard/schedule?date=${today}&month=${today.slice(0, 7)}&q=B201&status=aktif`,
      )
      await expect(screen.getByText("B201")).toBeHidden()
    } finally {
      await db
        .update(jadwalKuliah)
        .set({
          tanggal: nextWeekday(1),
          jamMulai: "08:00:00",
          jamSelesai: "10:30:00",
        })
        .where(eq(jadwalKuliah.ruangan, "B201"))
    }
  })

  test("cancels a schedule after confirmation", async ({ app, screen }) => {
    const data = makeScheduleData()

    await app.open(roomPath(undefined, data.tanggal))
    await screen.getByRole("button", "Tambah Jadwal").first().click()
    const drawer = screen.getByRole("dialog", "Tambah Jadwal")
    await fillCreateForm(drawer, data.room, data.start, data.end)
    await drawer.getByRole("button", "Simpan Jadwal").click()
    await screen.getByLabel(searchLabel).fill(data.room)

    await screen.getByRole("button", "Batalkan").click()
    const dialog = screen.getByRole("dialog", "Batalkan Jadwal?")
    await dialog.getByRole("button", "Batal").click()
    await expect(screen.getByText("Aktif")).toBeVisible()

    await screen.getByRole("button", "Batalkan").click()
    await screen
      .getByRole("dialog", "Batalkan Jadwal?")
      .getByRole("button", "Batalkan Jadwal")
      .click()
    await expect(screen.getByText("Jadwal Dibatalkan")).toBeVisible()
    await expect(screen.getByText(data.room)).toBeVisible()
    const card = screen.getByRole("article").filter({ hasText: data.room })
    await expect(card.getByText("Dibatalkan")).toBeVisible()
  })
})

test("creates a schedule from the dashboard quick action", async ({
  app,
  screen,
  browser,
}: Fixtures) => {
  const { db } = await import("@/db")
  const { jadwalKuliah } = await import("@/db/schema")
  await db.delete(jadwalKuliah).where(like(jadwalKuliah.ruangan, "E2E-%"))

  const data = makeScheduleData()

  await loginAdmin({ app, screen, browser })
  await app.open("/dashboard")
  await screen
    .getByRole("button", "Tambah Jadwal Kuliah", { exact: false })
    .click()

  const drawer = screen.getByRole("dialog", "Tambah Jadwal")
  await fillCreateForm(drawer, data.room, data.start, data.end)
  await drawer.getByRole("button", "Simpan Jadwal").click()

  await expect(browser).toHaveURL("/dashboard/schedule")
  await expect(screen.getByRole("heading", "Kelola Jadwal")).toBeVisible()

  await screen.getByLabel(searchLabel).fill(data.room)
  await expect(screen.getByText(data.room)).toBeVisible()
})

test("dosen sees jadwal mengajar without admin actions", async ({
  app,
  screen,
  browser,
}: Fixtures) => {
  const { db } = await import("@/db")
  const { jadwalKuliah } = await import("@/db/schema")
  await db
    .update(jadwalKuliah)
    .set({ tanggal: nextWeekday(1) })
    .where(eq(jadwalKuliah.ruangan, "B201"))

  await app.open("/login")
  await screen.getByLabel("Email").fill("budi.santoso@studentconnect.local")
  await screen.getByLabel("Kata Sandi").fill("dosen12345")
  await screen.getByRole("button", "Masuk").click()
  await expect(browser).toHaveURL("/onboarding")

  await app.open(roomPath())
  await expect(screen.getByRole("heading", "Jadwal Mengajar")).toBeVisible()
  await expect(screen.getByText("Rekayasa Perangkat Lunak").first()).toBeVisible()
  await expect(screen.getByText("B201")).toBeVisible()
  await expect(screen.getByRole("button", "Tambah Jadwal").first()).toBeHidden()
  await expect(screen.getByRole("button", "Ubah")).toBeHidden()
  await expect(screen.getByRole("button", "Batalkan")).toBeHidden()
})

test("non-admin can read schedules but cannot manage them", async ({
  app,
  screen,
  browser,
}: Fixtures) => {
  const { db } = await import("@/db")
  const { jadwalKuliah } = await import("@/db/schema")
  await db
    .update(jadwalKuliah)
    .set({ tanggal: nextWeekday(1) })
    .where(eq(jadwalKuliah.ruangan, "B201"))

  await app.open("/login")
  await screen.getByLabel("Email").fill("dhandy.amir@studentconnect.local")
  await screen.getByLabel("Kata Sandi").fill("mahasiswa12345")
  await screen.getByRole("button", "Masuk").click()
  await expect(browser).toHaveURL("/onboarding")

  await app.open(roomPath())
  await expect(screen.getByRole("heading", "Kelola Jadwal")).toBeVisible()
  await expect(screen.getByText("Rekayasa Perangkat Lunak").first()).toBeVisible()
  await expect(screen.getByRole("button", "Tambah Jadwal").first()).toBeHidden()
  await expect(screen.getByRole("button", "Ubah")).toBeHidden()
  await expect(screen.getByRole("button", "Batalkan")).toBeHidden()
})
