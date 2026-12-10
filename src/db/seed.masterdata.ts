import { hashSync } from "bcryptjs";
import { config } from "dotenv";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import {
  admin,
  dosen,
  kurikulum,
  mahasiswa,
  mataKuliah,
  pengguna,
  programStudi,
} from "./schema";

config({ path: ".env.local" });

const PROGRAMS = [
  "Computer Science",
  "Information Systems",
  "Psychology",
  "Management",
  "Accounting",
] as const;
type Program = (typeof PROGRAMS)[number];

type Lecturer = { kodeDosen: string; nama: string; email: string };
type Student = { nim: string; nama: string; email: string; angkatan: number; prodi: Program };
type Course = { kode: string; nama: string; sks: number; dosen: string; prodi: Program; tahun: string; semester: number };

const LECTURERS: Lecturer[] = [
  { kodeDosen: "D001", nama: "Dr. Andi Pratama, S.Kom., M.T.", email: "andi.pratama@lecturer.studentconnect.local" },
  { kodeDosen: "D002", nama: "Nadia Putri, S.Si., M.Kom.", email: "nadia.putri@lecturer.studentconnect.local" },
  { kodeDosen: "D003", nama: "Raka Wibowo, S.Psi., M.Psi.", email: "raka.wibowo@lecturer.studentconnect.local" },
  { kodeDosen: "D004", nama: "Dewi Lestari, S.E., M.M.", email: "dewi.lestari@lecturer.studentconnect.local" },
  { kodeDosen: "D005", nama: "Bimo Santoso, S.E., M.Ak.", email: "bimo.santoso@lecturer.studentconnect.local" },
  { kodeDosen: "D006", nama: "Sari Maharani, S.Kom., M.Sc.", email: "sari.maharani@lecturer.studentconnect.local" },
];

const STUDENTS: Student[] = [
  { nim: "26010001", nama: "Aditya Wijaya", email: "aditya.wijaya@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010002", nama: "Nabila Zahra", email: "nabila.zahra@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26020001", nama: "Bagas Saputra", email: "bagas.saputra@student.studentconnect.local", angkatan: 2026, prodi: "Information Systems" },
  { nim: "26020002", nama: "Citra Lestari", email: "citra.lestari@student.studentconnect.local", angkatan: 2026, prodi: "Information Systems" },
  { nim: "26030001", nama: "Dimas Prakoso", email: "dimas.prakoso@student.studentconnect.local", angkatan: 2026, prodi: "Psychology" },
  { nim: "26030002", nama: "Eka Puspita", email: "eka.puspita@student.studentconnect.local", angkatan: 2026, prodi: "Psychology" },
  { nim: "26040001", nama: "Fajar Hidayat", email: "fajar.hidayat@student.studentconnect.local", angkatan: 2026, prodi: "Management" },
  { nim: "26040002", nama: "Gita Anindya", email: "gita.anindya@student.studentconnect.local", angkatan: 2026, prodi: "Management" },
  { nim: "26050001", nama: "Hana Permata", email: "hana.permata@student.studentconnect.local", angkatan: 2026, prodi: "Accounting" },
  { nim: "26050002", nama: "Irfan Maulana", email: "irfan.maulana@student.studentconnect.local", angkatan: 2026, prodi: "Accounting" },
];

const TAHUN = "2026/2027";
const COURSES: Course[] = [
  { kode: "CS101", nama: "Introduction to Computer Science", sks: 3, dosen: "D001", prodi: "Computer Science", tahun: TAHUN, semester: 1 },
  { kode: "CS102", nama: "Programming Fundamentals", sks: 3, dosen: "D001", prodi: "Computer Science", tahun: TAHUN, semester: 1 },
  { kode: "CS103", nama: "Discrete Mathematics", sks: 3, dosen: "D002", prodi: "Computer Science", tahun: TAHUN, semester: 1 },
  { kode: "CS201", nama: "Data Structures", sks: 3, dosen: "D001", prodi: "Computer Science", tahun: TAHUN, semester: 2 },
  { kode: "CS202", nama: "Database Systems", sks: 3, dosen: "D002", prodi: "Computer Science", tahun: TAHUN, semester: 2 },
  { kode: "CS203", nama: "Web Programming", sks: 3, dosen: "D006", prodi: "Computer Science", tahun: TAHUN, semester: 2 },
  { kode: "IS101", nama: "Introduction to Information Systems", sks: 3, dosen: "D006", prodi: "Information Systems", tahun: TAHUN, semester: 1 },
  { kode: "IS102", nama: "Business Process Management", sks: 3, dosen: "D006", prodi: "Information Systems", tahun: TAHUN, semester: 1 },
  { kode: "IS103", nama: "Enterprise Systems", sks: 3, dosen: "D004", prodi: "Information Systems", tahun: TAHUN, semester: 1 },
  { kode: "IS201", nama: "Systems Analysis and Design", sks: 3, dosen: "D006", prodi: "Information Systems", tahun: TAHUN, semester: 2 },
  { kode: "IS202", nama: "IT Project Management", sks: 3, dosen: "D004", prodi: "Information Systems", tahun: TAHUN, semester: 2 },
  { kode: "IS203", nama: "Data Management", sks: 3, dosen: "D002", prodi: "Information Systems", tahun: TAHUN, semester: 2 },
  { kode: "PSY101", nama: "Introduction to Psychology", sks: 3, dosen: "D003", prodi: "Psychology", tahun: TAHUN, semester: 1 },
  { kode: "PSY102", nama: "Developmental Psychology", sks: 3, dosen: "D003", prodi: "Psychology", tahun: TAHUN, semester: 1 },
  { kode: "PSY103", nama: "Social Psychology", sks: 3, dosen: "D003", prodi: "Psychology", tahun: TAHUN, semester: 1 },
  { kode: "PSY201", nama: "Cognitive Psychology", sks: 3, dosen: "D003", prodi: "Psychology", tahun: TAHUN, semester: 2 },
  { kode: "PSY202", nama: "Research Methods in Psychology", sks: 3, dosen: "D003", prodi: "Psychology", tahun: TAHUN, semester: 2 },
  { kode: "PSY203", nama: "Personality Psychology", sks: 3, dosen: "D003", prodi: "Psychology", tahun: TAHUN, semester: 2 },
  { kode: "MGT101", nama: "Introduction to Management", sks: 3, dosen: "D004", prodi: "Management", tahun: TAHUN, semester: 1 },
  { kode: "MGT102", nama: "Business Mathematics", sks: 3, dosen: "D005", prodi: "Management", tahun: TAHUN, semester: 1 },
  { kode: "MGT103", nama: "Microeconomics", sks: 3, dosen: "D004", prodi: "Management", tahun: TAHUN, semester: 1 },
  { kode: "MGT201", nama: "Marketing Management", sks: 3, dosen: "D004", prodi: "Management", tahun: TAHUN, semester: 2 },
  { kode: "MGT202", nama: "Financial Management", sks: 3, dosen: "D005", prodi: "Management", tahun: TAHUN, semester: 2 },
  { kode: "MGT203", nama: "Organizational Behavior", sks: 3, dosen: "D004", prodi: "Management", tahun: TAHUN, semester: 2 },
  { kode: "ACC101", nama: "Introduction to Accounting", sks: 3, dosen: "D005", prodi: "Accounting", tahun: TAHUN, semester: 1 },
  { kode: "ACC102", nama: "Financial Accounting", sks: 3, dosen: "D005", prodi: "Accounting", tahun: TAHUN, semester: 1 },
  { kode: "ACC103", nama: "Business Law", sks: 3, dosen: "D004", prodi: "Accounting", tahun: TAHUN, semester: 1 },
  { kode: "ACC201", nama: "Management Accounting", sks: 3, dosen: "D005", prodi: "Accounting", tahun: TAHUN, semester: 2 },
  { kode: "ACC202", nama: "Taxation", sks: 3, dosen: "D005", prodi: "Accounting", tahun: TAHUN, semester: 2 },
  { kode: "ACC203", nama: "Auditing", sks: 3, dosen: "D005", prodi: "Accounting", tahun: TAHUN, semester: 2 },
];

function hashPassword(password: string) {
  return hashSync(password, 10);
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const lecturerPassword = process.env.SEED_DOSEN_DEFAULT_PASSWORD;
  const studentPassword = process.env.SEED_MAHASISWA_DEFAULT_PASSWORD;

  if (!databaseUrl) throw new Error("DATABASE_URL wajib diisi di .env.local.");
  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error("SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD wajib diisi (min. 8 karakter).");
  }
  if (LECTURERS.length > 0 && (!lecturerPassword || lecturerPassword.length < 8)) {
    throw new Error("SEED_DOSEN_DEFAULT_PASSWORD wajib diisi (min. 8 karakter) saat ada data dosen.");
  }
  if (STUDENTS.length > 0 && (!studentPassword || studentPassword.length < 8)) {
    throw new Error("SEED_MAHASISWA_DEFAULT_PASSWORD wajib diisi (min. 8 karakter) saat ada data mahasiswa.");
  }

  const db = drizzle(databaseUrl);

  const [existingAdmin] = await db
    .select({ id: pengguna.id })
    .from(pengguna)
    .where(and(eq(pengguna.email, adminEmail), eq(pengguna.role, "admin")))
    .limit(1);
  if (!existingAdmin) {
    const [user] = await db
      .insert(pengguna)
      .values({ email: adminEmail, passwordHash: hashPassword(adminPassword), role: "admin" })
      .returning({ id: pengguna.id });
    await db.insert(admin).values({ nama: "Administrator", idPengguna: user.id });
    console.log(`Admin dibuat: ${adminEmail}`);
  } else {
    console.log(`Admin sudah ada: ${adminEmail}`);
  }

  await db.insert(programStudi).values(PROGRAMS.map((nama) => ({ nama }))).onConflictDoNothing({ target: programStudi.nama });
  const prodiRows = await db.select({ id: programStudi.id, nama: programStudi.nama }).from(programStudi);
  const prodiId = new Map(prodiRows.map((p) => [p.nama, p.id]));
  console.log(`Program studi dipastikan: ${PROGRAMS.length}`);

  let createdLecturers = 0;
  for (const l of LECTURERS) {
    const [exists] = await db.select({ id: pengguna.id }).from(pengguna).where(eq(pengguna.email, l.email)).limit(1);
    if (exists) continue;
    const [user] = await db
      .insert(pengguna)
      .values({ email: l.email, passwordHash: hashPassword(lecturerPassword!), role: "dosen" })
      .returning({ id: pengguna.id });
    await db.insert(dosen).values({ kodeDosen: l.kodeDosen, nama: l.nama, idPengguna: user.id });
    createdLecturers++;
  }
  const dosenRows = await db.select({ id: dosen.id, kodeDosen: dosen.kodeDosen }).from(dosen);
  const dosenId = new Map(dosenRows.map((d) => [d.kodeDosen, d.id]));
  console.log(`Dosen baru: ${createdLecturers} (daftar: ${LECTURERS.length})`);

  let createdStudents = 0;
  for (const s of STUDENTS) {
    const [exists] = await db.select({ id: pengguna.id }).from(pengguna).where(eq(pengguna.email, s.email)).limit(1);
    if (exists) continue;
    const idProgramStudi = prodiId.get(s.prodi);
    if (!idProgramStudi) throw new Error(`Program studi tidak ditemukan: ${s.prodi}`);
    const [user] = await db
      .insert(pengguna)
      .values({ email: s.email, passwordHash: hashPassword(studentPassword!), role: "mahasiswa" })
      .returning({ id: pengguna.id });
    await db.insert(mahasiswa).values({ nim: s.nim, nama: s.nama, angkatan: s.angkatan, idPengguna: user.id, idProgramStudi });
    createdStudents++;
  }
  console.log(`Mahasiswa baru: ${createdStudents} (daftar: ${STUDENTS.length})`);

  let createdCourses = 0;
  for (const c of COURSES) {
    const [exists] = await db.select({ id: mataKuliah.id }).from(mataKuliah).where(eq(mataKuliah.kodeMataKuliah, c.kode)).limit(1);
    const idDosen = dosenId.get(c.dosen);
    if (!idDosen) throw new Error(`Dosen tidak ditemukan: ${c.dosen}`);
    let idMataKuliah = exists?.id;
    if (!idMataKuliah) {
      const [row] = await db
        .insert(mataKuliah)
        .values({ kodeMataKuliah: c.kode, namaMataKuliah: c.nama, sks: c.sks, idDosen })
        .returning({ id: mataKuliah.id });
      idMataKuliah = row.id;
      createdCourses++;
    }
    const idProgramStudi = prodiId.get(c.prodi);
    if (!idProgramStudi) throw new Error(`Program studi tidak ditemukan: ${c.prodi}`);
    await db
      .insert(kurikulum)
      .values({ idProgramStudi, idMataKuliah, tahunKurikulum: c.tahun, semester: c.semester })
      .onConflictDoNothing();
  }
  console.log(`Mata kuliah baru: ${createdCourses} (daftar: ${COURSES.length})`);

  console.log("Seed masterdata selesai. (tanpa jadwal/materi)");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
