import type { Browser, WebApp } from "@e2e-dev/web"
import { afterEach, beforeEach, describe, test } from "@e2e-dev/web"
import { config } from "dotenv"
import { expect } from "e2e"
import type { Locator, Screen } from "e2e"
import { and, eq, like } from "drizzle-orm"

config({ path: ".env.local" })

type Fixtures = { browser: Browser; app: WebApp; screen: Screen }

const MAHASISWA = {
  email: "fajar.ramdhani@student.studentconnect.local",
  password: process.env.SEED_MAHASISWA_DEFAULT_PASSWORD ?? "mahasiswa123",
}
const DOSEN = {
  email: "dimas.firmansyah@lecturer.studentconnect.local",
  password: process.env.SEED_DOSEN_DEFAULT_PASSWORD ?? "dosen123",
}
const SEED_COURSE = "Web Programming"
const SEED_COURSE_CODE = "CS203"
const SEED_ROOM = "B202"
const SEED_TITLE = "JavaScript dan DOM"
const SEED_LECTURER_NAME = "Dimas Firmansyah, S.Kom., M.Cs"
const SEED_STUDENT_NAME = "Fajar Fathurrahman Ramdhani"
const SEARCH_LABEL = "Cari mata kuliah, kode, dosen, atau ruangan"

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

function uniqueSuffix() {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`
}

function makeDosen() {
  const suffix = uniqueSuffix()
  return {
    name: `E2E FR Dosen ${suffix}`,
    email: `e2e-fr-${suffix}@example.test`,
    code: `FR-${suffix}`,
    password: "Password123!",
  }
}

function makeMaterial() {
  const suffix = uniqueSuffix()
  return {
    title: `E2E FR Materi ${suffix}`,
    updatedTitle: `E2E FR Materi ${suffix} Revisi`,
    url: "https://example.com/e2e-fr-materi.pdf",
  }
}

async function login(
  { app, screen, browser }: Fixtures,
  email: string,
  password: string,
) {
  await app.open("/login")
  await screen.getByLabel("Email").fill(email)
  await screen.getByLabel("Kata Sandi").fill(password)
  await screen.getByRole("button", "Masuk").click()
  await expect(browser).toHaveURL("/onboarding")
}

function loginMahasiswa(fixtures: Fixtures) {
  return login(fixtures, MAHASISWA.email, MAHASISWA.password)
}

function loginDosen(fixtures: Fixtures) {
  return login(fixtures, DOSEN.email, DOSEN.password)
}

function loginAdmin(fixtures: Fixtures) {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error("SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD wajib diisi.")
  }

  return login(fixtures, email, password)
}

async function logout({ screen, browser }: Fixtures) {
  await screen.getByRole("button", "Buka profil pengguna").click()
  await screen.getByRole("button", "Keluar").click()
  await expect(browser).toHaveURL("/login")
}

async function resetSeedSchedule() {
  const { db } = await import("@/db")
  const { jadwalKuliah } = await import("@/db/schema")
  const tanggal = nextWeekday(1)
  await db
    .update(jadwalKuliah)
    .set({
      tanggal,
      jamMulai: "08:00:00",
      jamSelesai: "10:30:00",
      status: "aktif",
    })
    .where(
      and(
        eq(jadwalKuliah.ruangan, SEED_ROOM),
        eq(jadwalKuliah.tanggal, tanggal),
      ),
    )
}

async function fillSchedule(
  drawer: Locator,
  room: string,
  start: string,
  end: string,
) {
  await drawer.getByLabel("Jam mulai").fill(start)
  await drawer.getByLabel("Jam selesai").fill(end)
  await drawer.getByLabel("Ruangan").fill(room)
}

async function createSchedule(
  { app, screen }: Fixtures,
  data: { room: string; start: string; end: string; tanggal: string },
) {
  await app.open(roomPath(undefined, data.tanggal))
  await screen.getByRole("button", "Tambah Jadwal").first().click()
  const drawer = screen.getByRole("dialog", "Tambah Jadwal")
  await fillSchedule(drawer, data.room, data.start, data.end)
  await drawer.getByRole("button", "Simpan Jadwal").click()
}

async function createDosen(screen: Screen, user: ReturnType<typeof makeDosen>) {
  await screen.getByRole("button", "Tambah Pengguna Baru").click()
  const drawer = screen.getByRole("dialog", "Tambah Pengguna Baru")
  await drawer.getByLabel("Email").fill(user.email)
  await drawer.getByLabel("Nama Lengkap").fill(user.name)
  await drawer.getByLabel("NIM / Kode Dosen").fill(user.code)
  await drawer.getByRole("combobox", "Peran").click()
  await screen.getByRole("option", "Dosen").click()
  await drawer.getByLabel("Kata Sandi").fill(user.password)
  await drawer.getByRole("button", "Simpan Pengguna").click()
}

afterEach(async () => {
  const { db } = await import("@/db")
  const { jadwalKuliah, materi } = await import("@/db/schema")
  await db.delete(jadwalKuliah).where(like(jadwalKuliah.ruangan, "E2E-FR-%"))
  await db.delete(materi).where(like(materi.judul, "E2E FR %"))
})

describe("FR-1 dan FR-2 mahasiswa login dan logout", () => {
  test("FR-1 mahasiswa login", async (fixtures) => {
    await loginMahasiswa(fixtures)
    await fixtures.app.open("/dashboard")
    await expect(fixtures.screen.getByText(/Selamat .*, Mahasiswa/)).toBeVisible()
  })

  test("FR-2 mahasiswa logout", async (fixtures) => {
    await loginMahasiswa(fixtures)
    await fixtures.app.open("/dashboard")
    await logout(fixtures)
  })
})

describe("FR-6 dan FR-7 dosen login dan logout", () => {
  test("FR-6 dosen login", async (fixtures) => {
    await loginDosen(fixtures)
    await fixtures.app.open("/dashboard")
    await expect(fixtures.browser).toHaveURL("/dashboard")
  })

  test("FR-7 dosen logout", async (fixtures) => {
    await loginDosen(fixtures)
    await fixtures.app.open("/dashboard")
    await logout(fixtures)
  })
})

describe("FR-14 dan FR-15 admin login dan logout", () => {
  test("FR-14 admin login", async (fixtures) => {
    await loginAdmin(fixtures)
    await fixtures.app.open("/dashboard")
    await expect(fixtures.screen.getByText("Ringkasan")).toBeVisible()
    await expect(fixtures.screen.getByText("Aksi cepat")).toBeVisible()
  })

  test("FR-15 admin logout", async (fixtures) => {
    await loginAdmin(fixtures)
    await fixtures.app.open("/dashboard")
    await logout(fixtures)
  })
})

describe("FR-3 mahasiswa melihat jadwal kuliah", () => {
  beforeEach(async (fixtures) => {
    await resetSeedSchedule()
    await loginMahasiswa(fixtures)
    await fixtures.app.open(roomPath(SEED_ROOM))
  })

  test("FR-3 mahasiswa melihat jadwal prodi tanpa aksi kelola", async ({
    screen,
  }) => {
    await expect(screen.getByText(SEED_COURSE).first()).toBeVisible()
    await expect(screen.getByText(SEED_ROOM)).toBeVisible()
    await expect(screen.getByText("08:00 – 10:30")).toBeVisible()
    await expect(screen.getByRole("button", "Tambah Jadwal").first()).toBeHidden()
    await expect(screen.getByRole("button", "Ubah")).toBeHidden()
    await expect(screen.getByRole("button", "Batalkan")).toBeHidden()
  })
})

describe("FR-8 dosen melihat jadwal mengajar", () => {
  beforeEach(async (fixtures) => {
    await resetSeedSchedule()
    await loginDosen(fixtures)
    await fixtures.app.open(roomPath(SEED_ROOM))
  })

  test("FR-8 dosen melihat jadwal mengajar tanpa aksi admin", async ({
    screen,
  }) => {
    await expect(screen.getByRole("heading", "Jadwal Mengajar")).toBeVisible()
    await expect(screen.getByText(SEED_COURSE).first()).toBeVisible()
    await expect(screen.getByText(SEED_ROOM)).toBeVisible()
    await expect(screen.getByRole("button", "Tambah Jadwal").first()).toBeHidden()
    await expect(screen.getByRole("button", "Ubah")).toBeHidden()
    await expect(screen.getByRole("button", "Batalkan")).toBeHidden()
  })
})

describe("FR-20 sampai FR-23 admin mengelola jadwal", () => {
  beforeEach(async (fixtures) => {
    await resetSeedSchedule()
    await loginAdmin(fixtures)
    await fixtures.app.open("/dashboard/schedule")
    await expect(fixtures.screen.getByRole("heading", "Kelola Jadwal")).toBeVisible()
  })

  test("FR-20 admin melihat jadwal perkuliahan", async ({ app, screen }) => {
    await app.open(roomPath(SEED_ROOM))
    await expect(screen.getByText(SEED_COURSE).first()).toBeVisible()
    await expect(screen.getByText(SEED_ROOM)).toBeVisible()
    await expect(screen.getByText("08:00 – 10:30")).toBeVisible()
  })

  test("FR-21 admin menambah jadwal dan menolak bentrok ruangan", async (
    fixtures,
  ) => {
    const { app, screen } = fixtures
    const room = `E2E-FR-${uniqueSuffix()}`
    const tanggal = dateAfter(60)

    await createSchedule(fixtures, { room, start: "06:00", end: "07:00", tanggal })
    await expect(screen.getByText("Jadwal Ditambahkan")).toBeVisible()
    await screen.getByLabel(SEARCH_LABEL).fill(room)
    await expect(screen.getByText(room)).toBeVisible()

    await app.open(roomPath(undefined, nextWeekday(1)))
    await screen.getByRole("button", "Tambah Jadwal").first().click()
    const conflictDrawer = screen.getByRole("dialog", "Tambah Jadwal")
    await fillSchedule(conflictDrawer, SEED_ROOM, "09:00", "10:00")
    await conflictDrawer.getByRole("button", "Simpan Jadwal").click()
    await expect(
      screen.getByText("Ruangan sudah dipakai pada waktu itu."),
    ).toBeVisible()
  })

  test("FR-22 admin mengubah jadwal", async (fixtures) => {
    const { screen } = fixtures
    const data = {
      room: `E2E-FR-${uniqueSuffix()}`,
      start: "06:00",
      end: "07:00",
      tanggal: dateAfter(60),
    }
    const updatedRoom = `${data.room}-U`

    await createSchedule(fixtures, data)
    await screen.getByLabel(SEARCH_LABEL).fill(data.room)
    await expect(screen.getByText(data.room)).toBeVisible()

    await screen.getByRole("button", "Ubah").click()
    const drawer = screen.getByRole("dialog", "Ubah Jadwal")
    await drawer.getByLabel("Jam mulai").fill("09:00")
    await drawer.getByLabel("Jam selesai").fill("10:00")
    await drawer.getByLabel("Ruangan").fill(updatedRoom)
    await drawer.getByRole("button", "Simpan Jadwal").click()

    await expect(screen.getByText("Perubahan Disimpan")).toBeVisible()
    await screen.getByLabel(SEARCH_LABEL).fill(updatedRoom)
    await expect(screen.getByText("09:00 – 10:00")).toBeVisible()
  })

  test("FR-23 admin membatalkan jadwal sehingga hilang dari mahasiswa", async (
    fixtures,
  ) => {
    const { app, screen, browser } = fixtures
    const data = {
      room: `E2E-FR-${uniqueSuffix()}`,
      start: "06:00",
      end: "07:00",
      tanggal: dateAfter(60),
    }

    await createSchedule(fixtures, data)
    await screen.getByLabel(SEARCH_LABEL).fill(data.room)

    await screen.getByRole("button", "Batalkan").click()
    await screen
      .getByRole("dialog", "Batalkan Jadwal?")
      .getByRole("button", "Batalkan Jadwal")
      .click()
    await expect(screen.getByText("Jadwal Dibatalkan")).toBeVisible()

    const card = screen.getByRole("article").filter({ hasText: data.room })
    await expect(card.getByText("Dibatalkan")).toBeVisible()

    await app.open("/dashboard")
    await logout(fixtures)
    await loginMahasiswa(fixtures)
    await app.open(`/dashboard/schedule?date=${data.tanggal}&month=${data.tanggal.slice(0, 7)}&q=${data.room}`)
    await expect(browser).toHaveURL(/\/dashboard\/schedule/)
    await expect(screen.getByText(data.room)).toBeHidden()
  })
})

describe("FR-4 dan FR-5 mahasiswa melihat materi", () => {
  beforeEach(async (fixtures) => {
    await loginMahasiswa(fixtures)
    await fixtures.app.open("/dashboard/materials")
  })

  test("FR-4 mahasiswa melihat daftar materi kurikulum", async ({ screen }) => {
    await expect(
      screen.getByRole("heading", "Materi Pembelajaran"),
    ).toBeVisible()
    await expect(
      screen.getByRole("button").filter({ hasText: SEED_TITLE }),
    ).toBeVisible()
    await expect(screen.getByRole("button", "Tambah Materi")).toBeHidden()
  })

  test("FR-5 mahasiswa melihat detail materi", async ({ screen }) => {
    const card = screen.getByRole("button").filter({ hasText: SEED_TITLE })
    await card.click()

    const drawer = screen.getByRole("dialog", SEED_TITLE)
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole("link", "Buka materi")).toBeVisible()
    await expect(drawer.getByRole("button", "Ubah")).toBeHidden()
    await expect(drawer.getByRole("button", "Hapus")).toBeHidden()
  })

  test("FR-5 materi di luar kurikulum tidak dapat dilihat", async ({
    browser,
    screen,
    app,
  }) => {
    const { db } = await import("@/db")
    const { dosen, kurikulum, mataKuliah, materi, programStudi } = await import(
      "@/db/schema"
    )
    const suffix = uniqueSuffix()
    const title = `E2E FR Luar ${suffix}`
    let studyProgramId = 0
    let courseId = 0
    let curriculumId = 0
    let materialId = 0

    try {
      const [lecturer] = await db.select({ id: dosen.id }).from(dosen).limit(1)
      const [studyProgram] = await db
        .insert(programStudi)
        .values({ nama: `E2E FR Prodi ${suffix}` })
        .returning({ id: programStudi.id })
      studyProgramId = studyProgram.id

      const [course] = await db
        .insert(mataKuliah)
        .values({
          kodeMataKuliah: `EFR${suffix.toUpperCase()}`,
          namaMataKuliah: `E2E FR Luar ${suffix}`,
          sks: 3,
          idDosen: lecturer.id,
        })
        .returning({ id: mataKuliah.id })
      courseId = course.id

      const [curriculum] = await db
        .insert(kurikulum)
        .values({
          idProgramStudi: studyProgramId,
          idMataKuliah: courseId,
          tahunKurikulum: "2024/2025",
          semester: 1,
        })
        .returning({ id: kurikulum.id })
      curriculumId = curriculum.id

      const [material] = await db
        .insert(materi)
        .values({
          judul: title,
          fileUrl: "https://example.com/e2e-fr-luar.pdf",
          idMataKuliah: courseId,
        })
        .returning({ id: materi.id })
      materialId = material.id

      await app.open("/dashboard/materials")
      await expect(screen.getByRole("button").filter({ hasText: title })).toBeHidden()

      const status = await browser.evaluate(async (url: string) => {
        const response = await fetch(url)
        return response.status
      }, `/api/materials/${materialId}/file`)
      expect(status).toBe(404)
    } finally {
      if (materialId) await db.delete(materi).where(eq(materi.id, materialId))
      if (curriculumId) {
        await db.delete(kurikulum).where(eq(kurikulum.id, curriculumId))
      }
      if (courseId) {
        await db.delete(mataKuliah).where(eq(mataKuliah.id, courseId))
      }
      if (studyProgramId) {
        await db.delete(programStudi).where(eq(programStudi.id, studyProgramId))
      }
    }
  })
})

describe("FR-9 sampai FR-13 dosen mengelola materi", () => {
  beforeEach(async (fixtures) => {
    await loginDosen(fixtures)
    await fixtures.app.open("/dashboard/materials")
    await expect(
      fixtures.screen.getByRole("heading", "Materi Pembelajaran"),
    ).toBeVisible()
  })

  test("FR-9 dosen melihat daftar materi", async ({ screen }) => {
    await expect(
      screen.getByRole("button").filter({ hasText: SEED_TITLE }),
    ).toBeVisible()
    await expect(screen.getByRole("button", "Tambah Materi").first()).toBeVisible()
  })

  test("FR-10 dosen melihat detail materi", async ({ screen }) => {
    const card = screen.getByRole("button").filter({ hasText: SEED_TITLE })
    await card.click()

    const drawer = screen.getByRole("dialog", SEED_TITLE)
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole("link", "Buka materi")).toBeVisible()
  })

  test("FR-11 dosen menambah materi lewat URL", async ({ screen }) => {
    const data = makeMaterial()

    await screen.getByRole("button", "Tambah Materi").first().click()
    const drawer = screen.getByRole("dialog", "Tambah Materi")
    await expect(
      drawer.getByText(`${SEED_COURSE_CODE} · ${SEED_COURSE}`),
    ).toBeVisible()
    await drawer.getByLabel("Judul materi").fill(data.title)
    await drawer.getByLabel("Deskripsi").fill("Materi dibuat oleh E2E FR.")
    await drawer.getByLabel("URL materi").fill(data.url)
    await drawer.getByRole("button", "Tambah Materi").click()

    await expect(screen.getByText("Materi Ditambahkan")).toBeVisible()
    await screen.getByLabel("Cari materi").fill(data.title)
    await expect(
      screen.getByRole("button").filter({ hasText: data.title }),
    ).toBeVisible()
  })

  test("FR-11 dosen menambah materi lewat upload PDF", async ({ browser, screen }) => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return

    const data = makeMaterial()
    const filePath = `${process.env.TEMP}\\e2e-fr-materi.pdf`
    const { writeFile } = await import("node:fs/promises")
    await writeFile(filePath, "%PDF-1.4\n% E2E FR material\n")

    await screen.getByRole("button", "Tambah Materi").first().click()
    const drawer = screen.getByRole("dialog", "Tambah Materi")
    await drawer.getByLabel("Judul materi").fill(data.title)
    await drawer.getByLabel("File materi").setInputFiles(filePath)
    await drawer.getByRole("button", "Tambah Materi").click()
    await expect(screen.getByText("Materi Ditambahkan")).toBeVisible()

    await screen.getByLabel("Cari materi").fill(data.title)
    const card = screen.getByRole("button").filter({ hasText: data.title })
    await expect(card).toBeVisible()
    await card.click()

    const fileLink = screen
      .getByRole("dialog", data.title)
      .getByRole("link", "Buka materi")
    await expect(fileLink).toHaveAttribute("href", /^\/api\/materials\/\d+\/file$/)

    const href = await fileLink.getAttribute("href")
    expect(href).toBeTruthy()

    const file = await browser.evaluate(
      async (url: string) => {
        const response = await fetch(url)
        return {
          status: response.status,
          contentType: response.headers.get("content-type"),
        }
      },
      href ?? "",
    )
    expect(file.status).toBe(200)
    expect(file.contentType).toContain("application/pdf")
  })

  test("FR-12 dosen mengubah materi", async ({ screen }) => {
    const data = makeMaterial()

    await screen.getByRole("button", "Tambah Materi").first().click()
    const createDrawer = screen.getByRole("dialog", "Tambah Materi")
    await createDrawer.getByLabel("Judul materi").fill(data.title)
    await createDrawer.getByLabel("URL materi").fill(data.url)
    await createDrawer.getByRole("button", "Tambah Materi").click()
    await screen.getByLabel("Cari materi").fill(data.title)

    const card = screen.getByRole("button").filter({ hasText: data.title })
    await card.click()
    await screen.getByRole("dialog", data.title).getByRole("button", "Ubah").click()

    const updateDrawer = screen.getByRole("dialog", "Ubah Materi")
    await updateDrawer.getByLabel("Judul materi").fill(data.updatedTitle)
    await updateDrawer.getByRole("button", "Simpan Perubahan").click()

    await expect(screen.getByText("Materi Diperbarui")).toBeVisible()
    await screen.getByLabel("Cari materi").fill(data.updatedTitle)
    await expect(
      screen.getByRole("button").filter({ hasText: data.updatedTitle }),
    ).toBeVisible()
  })

  test("FR-13 dosen menghapus materi", async ({ screen }) => {
    const data = makeMaterial()

    await screen.getByRole("button", "Tambah Materi").first().click()
    const createDrawer = screen.getByRole("dialog", "Tambah Materi")
    await createDrawer.getByLabel("Judul materi").fill(data.title)
    await createDrawer.getByLabel("URL materi").fill(data.url)
    await createDrawer.getByRole("button", "Tambah Materi").click()
    await screen.getByLabel("Cari materi").fill(data.title)

    const card = screen.getByRole("button").filter({ hasText: data.title })
    await card.click()
    await screen.getByRole("dialog", data.title).getByRole("button", "Hapus").click()
    await screen
      .getByRole("dialog", "Hapus Materi?")
      .getByRole("button", "Hapus")
      .click()

    await expect(screen.getByText("Materi Dihapus")).toBeVisible()
    await expect(
      screen.getByRole("button").filter({ hasText: data.title }),
    ).toBeHidden()
  })
})

describe("FR-16 sampai FR-19 admin mengelola pengguna", () => {
  beforeEach(async (fixtures) => {
    await loginAdmin(fixtures)
    await fixtures.app.open("/dashboard/users")
    await expect(
      fixtures.screen.getByRole("heading", "Kelola Pengguna"),
    ).toBeVisible()
  })

  test("FR-16 admin melihat daftar pengguna", async ({ screen }) => {
    await expect(screen.getByRole("table")).toBeVisible()
    await screen.getByLabel("Cari pengguna").fill("Dimas Firmansyah")
    await expect(screen.getByText(SEED_LECTURER_NAME)).toBeVisible()
    await screen.getByLabel("Cari pengguna").fill("Fajar Fathurrahman")
    await expect(screen.getByText(SEED_STUDENT_NAME)).toBeVisible()
  })

  test("FR-17 admin menambahkan pengguna", async ({ screen }) => {
    const user = makeDosen()

    await createDosen(screen, user)
    await expect(screen.getByText("Pengguna Ditambahkan")).toBeVisible()

    await screen.getByLabel("Cari pengguna").fill(user.code)
    await expect(screen.getByText(user.name)).toBeVisible()
  })

  test("FR-18 admin mengubah data pengguna", async ({ screen }) => {
    const user = makeDosen()
    const updatedName = `${user.name} Updated`

    await createDosen(screen, user)
    await screen.getByLabel("Cari pengguna").fill(user.code)

    await screen
      .getByRole("row")
      .filter({ hasText: user.name })
      .getByRole("button", "Ubah")
      .click()
    const drawer = screen.getByRole("dialog", "Ubah Pengguna")
    await drawer.getByLabel("Nama Lengkap").fill(updatedName)
    await drawer.getByRole("button", "Simpan Perubahan").click()

    await expect(screen.getByText("Perubahan Disimpan")).toBeVisible()
    await expect(screen.getByText(updatedName)).toBeVisible()
    await expect(screen.getByText(user.name)).toBeHidden()
  })

  test("FR-19 admin menonaktifkan pengguna", async ({ screen }) => {
    const user = makeDosen()

    await createDosen(screen, user)
    await screen.getByLabel("Cari pengguna").fill(user.code)

    const row = screen.getByRole("row").filter({ hasText: user.name })
    await row.getByRole("button", "Nonaktifkan").click()
    await screen
      .getByRole("dialog", "Nonaktifkan Pengguna?")
      .getByRole("button", "Nonaktifkan")
      .click()

    await expect(screen.getByText("Pengguna Dinonaktifkan")).toBeVisible()
    await expect(row).toContainText("Nonaktif")
    await expect(row.getByRole("button", "Nonaktifkan")).toBeHidden()
  })
})
