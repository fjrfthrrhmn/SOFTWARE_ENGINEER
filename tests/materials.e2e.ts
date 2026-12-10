import type { Browser, WebApp } from "@e2e-dev/web"
import { config } from "dotenv"
import { beforeEach, describe, test } from "@e2e-dev/web"
import { expect } from "e2e"
import type { Screen } from "e2e"
import { like } from "drizzle-orm"

config({ path: ".env.local" })

type Fixtures = { browser: Browser; app: WebApp; screen: Screen }

const seedTitle = "Pengantar Rekayasa Perangkat Lunak"
const seedCourse = "Rekayasa Perangkat Lunak"

function makeMaterial() {
  const suffix = `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`

  return {
    title: `E2E Materi ${suffix}`,
    updatedTitle: `E2E Materi ${suffix} Revisi`,
    url: "https://example.com/e2e-materi.pdf",
  }
}

async function loginDosen({ app, screen, browser }: Fixtures) {
  await app.open("/login")
  await screen.getByLabel("Email").fill("budi.santoso@studentconnect.local")
  await screen.getByLabel("Kata Sandi").fill("dosen12345")
  await screen.getByRole("button", "Masuk").click()
  await expect(browser).toHaveURL("/onboarding")
}

async function loginMahasiswa({ app, screen, browser }: Fixtures) {
  await app.open("/login")
  await screen.getByLabel("Email").fill("dhandy.amir@studentconnect.local")
  await screen.getByLabel("Kata Sandi").fill("mahasiswa12345")
  await screen.getByRole("button", "Masuk").click()
  await expect(browser).toHaveURL("/onboarding")
}

async function clearMaterials() {
  const { db } = await import("@/db")
  const { materi } = await import("@/db/schema")
  await db.delete(materi).where(like(materi.judul, "E2E Materi %"))
}

describe("dashboard materi dosen", () => {
  beforeEach(async (fixtures) => {
    await clearMaterials()
    await loginDosen(fixtures)
    await fixtures.app.open("/dashboard/materials")
    await expect(
      fixtures.screen.getByRole("heading", "Materi Pembelajaran"),
    ).toBeVisible()
  })

  test("shows seeded material and its detail", async ({ screen }) => {
    const card = screen.getByRole("button").filter({ hasText: seedTitle })
    await expect(card).toBeVisible()
    await card.click()

    const drawer = screen.getByRole("dialog", seedTitle)
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole("link", "Buka materi")).toBeVisible()
  })

  test("creates, updates, and deletes material with a URL", async ({
    screen,
  }) => {
    const data = makeMaterial()

    await screen.getByRole("button", "Tambah Materi").first().click()
    const createDrawer = screen.getByRole("dialog", "Tambah Materi")
    await expect(
      createDrawer.getByText("COMP6047 · Rekayasa Perangkat Lunak"),
    ).toBeVisible()
    await expect(
      createDrawer.getByRole("combobox", "Mata kuliah"),
    ).toBeHidden()
    await createDrawer.getByLabel("Judul materi").fill(data.title)
    await createDrawer.getByLabel("Deskripsi").fill("Materi dibuat oleh E2E.")
    await createDrawer.getByLabel("URL materi").fill(data.url)
    await createDrawer.getByRole("button", "Tambah Materi").click()
    await expect(screen.getByText("Materi Ditambahkan")).toBeVisible()

    await screen.getByLabel("Cari materi").fill(data.title)
    const created = screen.getByRole("button").filter({ hasText: data.title })
    await expect(created).toBeVisible()

    await created.click()
    await screen.getByRole("dialog", data.title).getByRole("button", "Ubah").click()

    const updateDrawer = screen.getByRole("dialog", "Ubah Materi")
    await expect(
      updateDrawer.getByText("COMP6047 · Rekayasa Perangkat Lunak"),
    ).toBeVisible()
    await expect(
      updateDrawer.getByRole("combobox", "Mata kuliah"),
    ).toBeHidden()
    await updateDrawer.getByLabel("Judul materi").fill(data.updatedTitle)
    await updateDrawer.getByRole("button", "Simpan Perubahan").click()
    await expect(screen.getByText("Materi Diperbarui")).toBeVisible()

    await screen.getByLabel("Cari materi").fill(data.updatedTitle)
    const updated = screen.getByRole("button").filter({
      hasText: data.updatedTitle,
    })
    await expect(updated).toBeVisible()

    await updated.click()
    await screen.getByRole("dialog", data.updatedTitle).getByRole("button", "Hapus").click()
    const confirm = screen.getByRole("dialog", "Hapus Materi?")
    await confirm.getByRole("button", "Hapus").click()
    await expect(screen.getByText("Materi Dihapus")).toBeVisible()
    await expect(
      screen.getByRole("button").filter({ hasText: data.updatedTitle }),
    ).toBeHidden()

    await clearMaterials()
  })

  test("uploads a small PDF file when Blob is configured", async ({
    browser,
    screen,
  }) => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return

    const data = makeMaterial()
    const filePath = `${process.env.TEMP}\\e2e-materi.pdf`
    const { writeFile } = await import("node:fs/promises")
    await writeFile(filePath, "%PDF-1.4\n% E2E material\n")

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
    await expect(fileLink).toHaveAttribute(
      "href",
      /^\/api\/materials\/\d+\/file$/,
    )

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

    await clearMaterials()
  })
})

test("mahasiswa sees curriculum materials read-only", async (fixtures) => {
  const { app, screen, browser } = fixtures
  await loginMahasiswa(fixtures)

  await app.open("/dashboard/materials")
  await expect(browser).toHaveURL("/dashboard/materials")
  await expect(screen.getByRole("heading", "Materi Pembelajaran")).toBeVisible()
  await expect(screen.getByRole("button", "Tambah Materi")).toBeHidden()

  const card = screen.getByRole("button").filter({ hasText: seedTitle })
  await expect(card).toBeVisible()
  await card.click()

  const drawer = screen.getByRole("dialog", seedTitle)
  await expect(drawer).toBeVisible()
  await expect(drawer.getByRole("link", "Buka materi")).toBeVisible()
  await expect(drawer.getByRole("button", "Ubah")).toBeHidden()
  await expect(drawer.getByRole("button", "Hapus")).toBeHidden()
})

test("mahasiswa opens a course from the dashboard shelf", async (fixtures) => {
  const { app, screen, browser } = fixtures
  await loginMahasiswa(fixtures)

  await app.open("/dashboard")
  await expect(
    screen.getByRole("heading", "Rak materi kuliahmu"),
  ).toBeVisible()

  await screen.getByRole("link", `Buka materi ${seedCourse}`).click()
  await expect(browser).toHaveURL(/\/dashboard\/materials\?course=\d+/)
  await expect(
    screen.getByRole("combobox", "Filter mata kuliah"),
  ).toContainText("COMP6047")
  await expect(
    screen.getByRole("button").filter({ hasText: seedTitle }),
  ).toBeVisible()
})

test("mahasiswa cannot see or open materials outside their curriculum", async (
  fixtures,
) => {
  const { app, screen, browser } = fixtures
  const { db } = await import("@/db")
  const { dosen, kurikulum, mataKuliah, materi, programStudi } = await import(
    "@/db/schema"
  )
  const { eq } = await import("drizzle-orm")

  const suffix = `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`
  const title = `E2E Materi Luar ${suffix}`
  let materialId = 0
  let curriculumId = 0
  let courseId = 0
  let studyProgramId = 0

  try {
    const [lecturer] = await db.select({ id: dosen.id }).from(dosen).limit(1)
    const [studyProgram] = await db
      .insert(programStudi)
      .values({ nama: `E2E Prodi ${suffix}` })
      .returning({ id: programStudi.id })
    studyProgramId = studyProgram.id

    const [course] = await db
      .insert(mataKuliah)
      .values({
        kodeMataKuliah: `E2E${suffix.toUpperCase()}`,
        namaMataKuliah: `E2E Luar ${suffix}`,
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
        fileUrl: "https://example.com/e2e-luar.pdf",
        idMataKuliah: courseId,
      })
      .returning({ id: materi.id })
    materialId = material.id

    await loginMahasiswa(fixtures)
    await app.open("/dashboard/materials")
    await expect(
      screen.getByRole("button").filter({ hasText: title }),
    ).toBeHidden()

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
