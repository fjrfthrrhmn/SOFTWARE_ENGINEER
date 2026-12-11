import { and, asc, count, desc, eq } from "drizzle-orm"
import { db } from "@/db"
import { kurikulum, mataKuliah, materi } from "@/db/schema"
import type { MaterialCourseOption, MaterialListItem } from "./types"

const materialSelect = {
  id: materi.id,
  judul: materi.judul,
  deskripsi: materi.deskripsi,
  fileUrl: materi.fileUrl,
  mataKuliahId: mataKuliah.id,
  kodeMataKuliah: mataKuliah.kodeMataKuliah,
  namaMataKuliah: mataKuliah.namaMataKuliah,
  createdAt: materi.createdAt,
  updatedAt: materi.updatedAt,
}

export async function listMaterialsForLecturer(
  idDosen: number,
): Promise<MaterialListItem[]> {
  return db
    .select(materialSelect)
    .from(materi)
    .innerJoin(mataKuliah, eq(mataKuliah.id, materi.idMataKuliah))
    .where(eq(mataKuliah.idDosen, idDosen))
    .orderBy(desc(materi.updatedAt))
}

export async function listCoursesForLecturer(
  idDosen: number,
): Promise<MaterialCourseOption[]> {
  return db
    .select({
      id: mataKuliah.id,
      kodeMataKuliah: mataKuliah.kodeMataKuliah,
      namaMataKuliah: mataKuliah.namaMataKuliah,
    })
    .from(mataKuliah)
    .where(eq(mataKuliah.idDosen, idDosen))
    .orderBy(asc(mataKuliah.kodeMataKuliah))
}

export async function listMaterialsForStudent(
  idProgramStudi: number,
): Promise<MaterialListItem[]> {
  return db
    .selectDistinct(materialSelect)
    .from(materi)
    .innerJoin(mataKuliah, eq(mataKuliah.id, materi.idMataKuliah))
    .innerJoin(kurikulum, eq(kurikulum.idMataKuliah, mataKuliah.id))
    .where(eq(kurikulum.idProgramStudi, idProgramStudi))
    .orderBy(desc(materi.updatedAt))
}

export async function listCoursesForStudent(
  idProgramStudi: number,
): Promise<MaterialCourseOption[]> {
  return db
    .selectDistinct({
      id: mataKuliah.id,
      kodeMataKuliah: mataKuliah.kodeMataKuliah,
      namaMataKuliah: mataKuliah.namaMataKuliah,
    })
    .from(mataKuliah)
    .innerJoin(kurikulum, eq(kurikulum.idMataKuliah, mataKuliah.id))
    .where(eq(kurikulum.idProgramStudi, idProgramStudi))
    .orderBy(asc(mataKuliah.kodeMataKuliah))
}

export async function findMaterialForStudent(
  id: number,
  idProgramStudi: number,
): Promise<MaterialListItem | null> {
  const [row] = await db
    .select(materialSelect)
    .from(materi)
    .innerJoin(mataKuliah, eq(mataKuliah.id, materi.idMataKuliah))
    .innerJoin(kurikulum, eq(kurikulum.idMataKuliah, mataKuliah.id))
    .where(
      and(eq(materi.id, id), eq(kurikulum.idProgramStudi, idProgramStudi)),
    )
    .limit(1)

  return row ?? null
}

export async function findMaterialForLecturer(
  id: number,
  idDosen: number,
): Promise<MaterialListItem | null> {
  const [row] = await db
    .select(materialSelect)
    .from(materi)
    .innerJoin(mataKuliah, eq(mataKuliah.id, materi.idMataKuliah))
    .where(and(eq(materi.id, id), eq(mataKuliah.idDosen, idDosen)))
    .limit(1)

  return row ?? null
}

export async function findCourseForLecturer(
  id: number,
  idDosen: number,
): Promise<MaterialCourseOption | null> {
  const [row] = await db
    .select({
      id: mataKuliah.id,
      kodeMataKuliah: mataKuliah.kodeMataKuliah,
      namaMataKuliah: mataKuliah.namaMataKuliah,
    })
    .from(mataKuliah)
    .where(and(eq(mataKuliah.id, id), eq(mataKuliah.idDosen, idDosen)))
    .limit(1)

  return row ?? null
}

export async function countMaterials(): Promise<number> {
  const [row] = await db.select({ total: count() }).from(materi)

  return Number(row.total)
}

export async function insertMaterial(values: {
  judul: string
  deskripsi: string | null
  fileUrl: string
  idMataKuliah: number
}): Promise<void> {
  await db.insert(materi).values(values)
}

export async function updateMaterial(
  id: number,
  values: {
    judul: string
    deskripsi: string | null
    fileUrl: string
  },
): Promise<void> {
  await db
    .update(materi)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(materi.id, id))
}

export async function deleteMaterial(id: number): Promise<void> {
  await db.delete(materi).where(eq(materi.id, id))
}
