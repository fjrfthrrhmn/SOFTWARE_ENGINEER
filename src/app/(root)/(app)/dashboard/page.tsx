import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { AdminDashboard } from "@/modules/dashboard/admin/admin-dashboard";
import { LecturerDashboard } from "@/modules/dashboard/lecturer/lecturer-dashboard";
import { StudentDashboard } from "@/modules/dashboard/student/student-dashboard";
import {
  countMaterials,
  listCoursesForLecturer,
  listCoursesForStudent,
  listMaterialsForLecturer,
  listMaterialsForStudent,
} from "@/modules/materials/repository";
import { toDateKey } from "@/modules/schedules/filter-schedules";
import {
  countActiveSchedules,
  listCurriculumOptions,
  listSchedules,
} from "@/modules/schedules/repository";
import { countUsersByRole, getUserProfile, listStudyPrograms } from "@/modules/users/repository";

export const metadata: Metadata = {
  title: "StudentConnect | Dashboard",
};

export const instant = false;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function DashboardPage() {
  const session = await requireRole(["mahasiswa", "dosen", "admin"]);
  const user = await getUserProfile(session.userId);

  await delay(1000);

  if (!user) redirect("/login");

  if (user.role === "admin") {
    const [counts, studyPrograms, curriculumOptions, materi, jadwalAktif] =
      await Promise.all([
        countUsersByRole(),
        listStudyPrograms(),
        listCurriculumOptions(),
        countMaterials(),
        countActiveSchedules(),
      ]);

    return (
      <AdminDashboard
        user={user}
        counts={counts}
        dataCounts={{
          prodi: studyPrograms.length,
          materi,
          jadwalAktif,
        }}
        studyPrograms={studyPrograms}
        curriculumOptions={curriculumOptions}
        selectedDate={toDateKey(new Date())}
      />
    );
  }

  if (user.role === "dosen") {
    if (!user.profile) {
      return <LecturerDashboard user={user} schedules={[]} materials={[]} courses={[]} />;
    }

    const [schedules, materials, courses] = await Promise.all([
      listSchedules({ role: "dosen", idDosen: user.profile.id }),
      listMaterialsForLecturer(user.profile.id),
      listCoursesForLecturer(user.profile.id),
    ]);

    return <LecturerDashboard user={user} schedules={schedules} materials={materials} courses={courses} />;
  }

  if (user.role === "mahasiswa") {
    if (!user.profile) {
      return (
        <StudentDashboard
          user={user}
          schedules={[]}
          materials={[]}
          courses={[]}
        />
      );
    }

    const [schedules, materials, courses] = await Promise.all([
      listSchedules({
        role: "mahasiswa",
        idProgramStudi: user.profile.idProgramStudi,
      }),
      listMaterialsForStudent(user.profile.idProgramStudi),
      listCoursesForStudent(user.profile.idProgramStudi),
    ]);

    return (
      <StudentDashboard
        user={user}
        schedules={schedules}
        materials={materials}
        courses={courses}
      />
    );
  }

  return null;
}
