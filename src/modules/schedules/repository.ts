import { and, asc, count, eq, gt, lt, ne, sql } from "drizzle-orm"
import { db } from "@/db"
import {
  dosen,
  jadwalKuliah,
  kurikulum,
  mataKuliah,
  programStudi,
} from "@/db/schema"
import type {
  CurriculumOption,
  ScheduleActor,
  ScheduleListItem,
  ScheduleStatus,
  StudyProgramOption,
} from "./types"

type ScheduleRecord = {
  jamMulai: string
  jamSelesai: string
  ruangan: string
}

type ScheduleWriteValues = ScheduleRecord & {
  tanggal: string
  status: ScheduleStatus
  idKurikulum: number
}

type ScheduleRow = ScheduleListItem

const scheduleSelect = {
  id: jadwalKuliah.id,
  tanggal: jadwalKuliah.tanggal,
  jamMulai: jadwalKuliah.jamMulai,
  jamSelesai: jadwalKuliah.jamSelesai,
  ruangan: jadwalKuliah.ruangan,
  status: jadwalKuliah.status,
  kurikulumId: kurikulum.id,
  tahunKurikulum: kurikulum.tahunKurikulum,
  programStudiId: programStudi.id,
  programStudiNama: programStudi.nama,
  mataKuliahId: mataKuliah.id,
  kodeMataKuliah: mataKuliah.kodeMataKuliah,
  namaMataKuliah: mataKuliah.namaMataKuliah,
  sks: mataKuliah.sks,
  dosenId: dosen.id,
  dosenNama: dosen.nama,
}

function mapSchedule(row: ScheduleRow): ScheduleListItem {
  return {
    ...row,
    jamMulai: row.jamMulai.slice(0, 5),
    jamSelesai: row.jamSelesai.slice(0, 5),
  }
}

export async function listSchedules(
  actor: ScheduleActor,
): Promise<ScheduleListItem[]> {
  const conditions = []

  if (actor.role === "mahasiswa") {
    conditions.push(eq(jadwalKuliah.status, "aktif"))
    conditions.push(
      actor.idProgramStudi
        ? eq(kurikulum.idProgramStudi, actor.idProgramStudi)
        : sql`false`,
    )
  }

  if (actor.role === "dosen") {
    conditions.push(eq(jadwalKuliah.status, "aktif"))
    conditions.push(
      actor.idDosen ? eq(mataKuliah.idDosen, actor.idDosen) : sql`false`,
    )
  }

  const rows = await db
    .select(scheduleSelect)
    .from(jadwalKuliah)
    .innerJoin(kurikulum, eq(kurikulum.id, jadwalKuliah.idKurikulum))
    .innerJoin(mataKuliah, eq(mataKuliah.id, kurikulum.idMataKuliah))
    .innerJoin(programStudi, eq(programStudi.id, kurikulum.idProgramStudi))
    .innerJoin(dosen, eq(dosen.id, mataKuliah.idDosen))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(jadwalKuliah.tanggal), asc(jadwalKuliah.jamMulai))

  return rows.map(mapSchedule)
}

export async function countActiveSchedules(): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(jadwalKuliah)
    .where(eq(jadwalKuliah.status, "aktif"))

  return Number(row.total)
}

export async function listCurriculumOptions(): Promise<CurriculumOption[]> {
  const rows = await db
    .select({
      id: kurikulum.id,
      kodeMataKuliah: mataKuliah.kodeMataKuliah,
      namaMataKuliah: mataKuliah.namaMataKuliah,
      sks: mataKuliah.sks,
      tahunKurikulum: kurikulum.tahunKurikulum,
      semester: kurikulum.semester,
      programStudiId: programStudi.id,
      programStudiNama: programStudi.nama,
      dosenId: dosen.id,
      dosenNama: dosen.nama,
    })
    .from(kurikulum)
    .innerJoin(mataKuliah, eq(mataKuliah.id, kurikulum.idMataKuliah))
    .innerJoin(programStudi, eq(programStudi.id, kurikulum.idProgramStudi))
    .innerJoin(dosen, eq(dosen.id, mataKuliah.idDosen))
    .orderBy(
      asc(mataKuliah.kodeMataKuliah),
      asc(kurikulum.tahunKurikulum),
      asc(kurikulum.semester),
    )

  return rows
}

export async function findCurriculumOption(
  id: number,
): Promise<CurriculumOption | null> {
  const [row] = await db
    .select({
      id: kurikulum.id,
      kodeMataKuliah: mataKuliah.kodeMataKuliah,
      namaMataKuliah: mataKuliah.namaMataKuliah,
      sks: mataKuliah.sks,
      tahunKurikulum: kurikulum.tahunKurikulum,
      semester: kurikulum.semester,
      programStudiId: programStudi.id,
      programStudiNama: programStudi.nama,
      dosenId: dosen.id,
      dosenNama: dosen.nama,
    })
    .from(kurikulum)
    .innerJoin(mataKuliah, eq(mataKuliah.id, kurikulum.idMataKuliah))
    .innerJoin(programStudi, eq(programStudi.id, kurikulum.idProgramStudi))
    .innerJoin(dosen, eq(dosen.id, mataKuliah.idDosen))
    .where(eq(kurikulum.id, id))
    .limit(1)

  return row ?? null
}

export async function listStudyPrograms(): Promise<StudyProgramOption[]> {
  return db
    .select({ id: programStudi.id, nama: programStudi.nama })
    .from(programStudi)
    .orderBy(asc(programStudi.nama))
}

export async function findScheduleById(
  id: number,
): Promise<ScheduleListItem | null> {
  const [row] = await db
    .select(scheduleSelect)
    .from(jadwalKuliah)
    .innerJoin(kurikulum, eq(kurikulum.id, jadwalKuliah.idKurikulum))
    .innerJoin(mataKuliah, eq(mataKuliah.id, kurikulum.idMataKuliah))
    .innerJoin(programStudi, eq(programStudi.id, kurikulum.idProgramStudi))
    .innerJoin(dosen, eq(dosen.id, mataKuliah.idDosen))
    .where(eq(jadwalKuliah.id, id))
    .limit(1)

  return row ? mapSchedule(row) : null
}

export async function findOverlappingSchedules(
  input: ScheduleRecord & { tanggal: string },
  excludeId?: number,
): Promise<ScheduleListItem[]> {
  const conditions = [
    eq(jadwalKuliah.status, "aktif"),
    eq(jadwalKuliah.tanggal, input.tanggal),
    lt(jadwalKuliah.jamMulai, input.jamSelesai),
    gt(jadwalKuliah.jamSelesai, input.jamMulai),
  ]

  if (excludeId) conditions.push(ne(jadwalKuliah.id, excludeId))

  const rows = await db
    .select(scheduleSelect)
    .from(jadwalKuliah)
    .innerJoin(kurikulum, eq(kurikulum.id, jadwalKuliah.idKurikulum))
    .innerJoin(mataKuliah, eq(mataKuliah.id, kurikulum.idMataKuliah))
    .innerJoin(programStudi, eq(programStudi.id, kurikulum.idProgramStudi))
    .innerJoin(dosen, eq(dosen.id, mataKuliah.idDosen))
    .where(and(...conditions))

  return rows.map(mapSchedule)
}

export async function insertSchedule(
  values: Omit<ScheduleWriteValues, "status">,
): Promise<number> {
  const [row] = await db
    .insert(jadwalKuliah)
    .values({
      tanggal: values.tanggal,
      jamMulai: values.jamMulai,
      jamSelesai: values.jamSelesai,
      ruangan: values.ruangan,
      status: "aktif",
      idKurikulum: values.idKurikulum,
    })
    .returning({ id: jadwalKuliah.id })

  return row.id
}

export async function updateSchedule(
  id: number,
  values: ScheduleWriteValues,
): Promise<void> {
  await db
    .update(jadwalKuliah)
    .set({
      tanggal: values.tanggal,
      jamMulai: values.jamMulai,
      jamSelesai: values.jamSelesai,
      ruangan: values.ruangan,
      status: values.status,
      idKurikulum: values.idKurikulum,
      updatedAt: new Date(),
    })
    .where(eq(jadwalKuliah.id, id))
}

export async function cancelSchedule(id: number): Promise<void> {
  await db
    .update(jadwalKuliah)
    .set({ status: "dibatalkan", updatedAt: new Date() })
    .where(eq(jadwalKuliah.id, id))
}
