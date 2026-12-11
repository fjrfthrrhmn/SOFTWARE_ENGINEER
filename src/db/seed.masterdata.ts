import { hashSync } from "bcryptjs";
import { config } from "dotenv";
import { and, count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import {
  admin,
  dosen,
  jadwalKuliah,
  kurikulum,
  mahasiswa,
  mataKuliah,
  materi,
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
  { kodeDosen: "D007", nama: "Dimas Firmansyah, S.Kom., M.Cs", email: "dimas.firmansyah@lecturer.studentconnect.local" },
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
  { nim: "26010003", nama: "Arita Kya Nadindra Brahim", email: "arita.brahim@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010004", nama: "Ayangga Shantosca Dasopang", email: "ayangga.dasopang@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010005", nama: "Benedictus Mikael Kapo", email: "benedictus.kapo@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010006", nama: "Budi Imam Prasetyo", email: "budi.prasetyo@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010007", nama: "Christiano Darren Iskandar", email: "christiano.iskandar@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010008", nama: "Dhandy Amir Faisal", email: "dhandy.faisal@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010009", nama: "Fadhlul Aziz Furqan", email: "fadhlul.furqan@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010010", nama: "Fajar Fathurrahman Ramdhani", email: "fajar.ramdhani@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010011", nama: "Hardian Suryadijaya", email: "hardian.suryadijaya@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010012", nama: "Ihsan Nashrul Afifi", email: "ihsan.afifi@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010013", nama: "Isad Firdaus", email: "isad.firdaus@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010014", nama: "M Azmi", email: "m.azmi@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010015", nama: "Muhammad Rafi", email: "muhammad.rafi@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010016", nama: "Ramzy Arkann", email: "ramzy.arkann@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010017", nama: "Rasyad Atha Zahran", email: "rasyad.zahran@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
  { nim: "26010018", nama: "Shamas Khalis Marfudo", email: "shamas.marfudo@student.studentconnect.local", angkatan: 2026, prodi: "Computer Science" },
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

const TIME_SLOTS = [
  { mulai: "08:00:00", selesai: "09:30:00" },
  { mulai: "09:40:00", selesai: "11:10:00" },
  { mulai: "11:20:00", selesai: "12:50:00" },
  { mulai: "13:30:00", selesai: "15:00:00" },
  { mulai: "15:10:00", selesai: "16:40:00" },
  { mulai: "16:50:00", selesai: "18:20:00" },
] as const;

const ROOM_PREFIX: Record<Program, string> = {
  "Computer Science": "B2",
  "Information Systems": "B3",
  Psychology: "A1",
  Management: "A2",
  Accounting: "A3",
};

const WEEKS = 4;

const MATERIALS: Record<string, { judul: string; deskripsi: string }[]> = {
  CS101: [
    { judul: "Pengenalan Ilmu Komputer & Sejarah Komputasi", deskripsi: "Ruang lingkup ilmu komputer dan tonggak sejarah perkembangan komputasi." },
    { judul: "Representasi Data, Bilangan Biner, dan Logika Digital", deskripsi: "Cara data direpresentasikan dalam biner serta dasar gerbang logika digital." },
    { judul: "Arsitektur Komputer & Sistem Operasi Dasar", deskripsi: "Komponen perangkat keras dan peran sistem operasi dalam menjalankan program." },
  ],
  CS102: [
    { judul: "Variabel, Tipe Data, dan Operator", deskripsi: "Dasar penyimpanan nilai dan operasi aritmetika serta logika dalam pemrograman." },
    { judul: "Percabangan, Perulangan, dan Fungsi", deskripsi: "Alur kontrol program dan pemecahan masalah menjadi fungsi yang dapat digunakan ulang." },
    { judul: "Array, String, dan Studi Kasus Program", deskripsi: "Pengolahan kumpulan data dan penerapannya pada program sederhana." },
  ],
  CS103: [
    { judul: "Logika Proposisi dan Predikat", deskripsi: "Dasar penalaran formal dengan proposisi, kuantor, dan tabel kebenaran." },
    { judul: "Himpunan, Relasi, dan Fungsi", deskripsi: "Konsep himpunan, relasi, dan fungsi sebagai fondasi matematika diskrit." },
    { judul: "Kombinatorika dan Graf", deskripsi: "Teknik menghitung dan pemodelan masalah dengan teori graf." },
  ],
  CS201: [
    { judul: "Linked List dan Kompleksitas Algoritma", deskripsi: "Struktur data dinamis serta analisis kompleksitas waktu dan ruang." },
    { judul: "Stack, Queue, dan Rekursi", deskripsi: "Struktur data linear dan penerapan rekursi dalam penyelesaian masalah." },
    { judul: "Tree, Binary Search Tree, dan Hashing", deskripsi: "Struktur pohon untuk pencarian efisien dan teknik hashing." },
  ],
  CS202: [
    { judul: "Model Relasional dan Normalisasi", deskripsi: "Perancangan basis data relasional dan normalisasi hingga 3NF." },
    { judul: "SQL: Query, Join, dan Subquery", deskripsi: "Penulisan query SQL untuk pengambilan dan penggabungan data." },
    { judul: "Transaksi, Indeks, dan Perancangan Basis Data", deskripsi: "Kontrol transaksi, optimasi indeks, dan perancangan basis data terpadu." },
  ],
  CS203: [
    { judul: "HTML, CSS, dan Layout Responsif", deskripsi: "Struktur halaman web dan tata letak responsif dengan CSS." },
    { judul: "JavaScript dan DOM", deskripsi: "Manipulasi dokumen dan interaksi dinamis di sisi klien." },
    { judul: "Framework Backend dan REST API", deskripsi: "Membangun layanan backend dan API REST yang terstruktur." },
  ],
  IS101: [
    { judul: "Konsep Sistem Informasi dalam Organisasi", deskripsi: "Peran sistem informasi dalam mendukung proses dan strategi organisasi." },
    { judul: "Komponen SI: Manusia, Proses, dan Teknologi", deskripsi: "Interaksi manusia, proses bisnis, dan teknologi dalam sistem informasi." },
    { judul: "Studi Kasus Transformasi Digital", deskripsi: "Pembelajaran dari organisasi yang bertransformasi secara digital." },
  ],
  IS102: [
    { judul: "Pemodelan Proses Bisnis (BPMN)", deskripsi: "Notasi dan teknik memodelkan proses bisnis dengan BPMN." },
    { judul: "Analisis dan Perbaikan Proses", deskripsi: "Identifikasi inefisiensi dan perbaikan proses bisnis." },
    { judul: "Otomasi Proses dan Evaluasi Kinerja", deskripsi: "Otomasi proses serta pengukuran kinerja dengan metrik proses." },
  ],
  IS103: [
    { judul: "Enterprise Resource Planning (ERP)", deskripsi: "Konsep dan manfaat ERP dalam integrasi proses perusahaan." },
    { judul: "Modul ERP: Keuangan, SDM, dan Rantai Pasok", deskripsi: "Modul utama ERP dan keterkaitannya antar fungsi bisnis." },
    { judul: "Implementasi dan Migrasi Sistem Enterprise", deskripsi: "Tahapan implementasi dan migrasi sistem enterprise." },
  ],
  IS201: [
    { judul: "Siklus Hidup Pengembangan Sistem (SDLC)", deskripsi: "Tahapan SDLC dan model pengembangan perangkat lunak." },
    { judul: "Analisis Kebutuhan dan Use Case", deskripsi: "Elicitasi kebutuhan dan pemodelan use case." },
    { judul: "Perancangan Arsitektur dan UML", deskripsi: "Perancangan arsitektur sistem menggunakan diagram UML." },
  ],
  IS202: [
    { judul: "Manajemen Lingkup dan Jadwal Proyek", deskripsi: "Perencanaan lingkup dan penjadwalan proyek teknologi informasi." },
    { judul: "Manajemen Risiko dan Stakeholder", deskripsi: "Identifikasi risiko dan pengelolaan pemangku kepentingan." },
    { judul: "Metodologi Agile dan Scrum", deskripsi: "Penerapan Agile dan Scrum dalam pengelolaan proyek." },
  ],
  IS203: [
    { judul: "Tata Kelola Data dan Kualitas Data", deskripsi: "Prinsip tata kelola dan pengelolaan kualitas data organisasi." },
    { judul: "Gudang Data dan Business Intelligence", deskripsi: "Perancangan data warehouse dan pemanfaatan business intelligence." },
    { judul: "Keamanan dan Privasi Data", deskripsi: "Aspek keamanan dan perlindungan privasi data." },
  ],
  PSY101: [
    { judul: "Sejarah dan Ruang Lingkup Psikologi", deskripsi: "Perkembangan psikologi dan cabang-cabang keilmuannya." },
    { judul: "Persepsi, Belajar, dan Memori", deskripsi: "Proses kognitif dasar dalam menerima dan mengolah informasi." },
    { judul: "Motivasi, Emosi, dan Kepribadian", deskripsi: "Faktor pendorong perilaku serta peran emosi dan kepribadian." },
  ],
  PSY102: [
    { judul: "Perkembangan Masa Bayi dan Anak", deskripsi: "Tahapan perkembangan fisik dan kognitif pada masa awal." },
    { judul: "Perkembangan Remaja dan Dewasa", deskripsi: "Perubahan psikologis pada masa remaja hingga dewasa." },
    { judul: "Faktor Genetik dan Lingkungan", deskripsi: "Interaksi faktor bawaan dan lingkungan dalam perkembangan." },
  ],
  PSY103: [
    { judul: "Kognisi Sosial dan Atribusi", deskripsi: "Cara individu mempersepsi dan menjelaskan perilaku orang lain." },
    { judul: "Pengaruh Sosial dan Konformitas", deskripsi: "Bentuk pengaruh sosial dan perilaku konformitas kelompok." },
    { judul: "Sikap, Prasangka, dan Perilaku Prososial", deskripsi: "Pembentukan sikap, prasangka, dan perilaku menolong." },
  ],
  PSY201: [
    { judul: "Perhatian dan Pemrosesan Informasi", deskripsi: "Mekanisme perhatian dan alur pemrosesan informasi kognitif." },
    { judul: "Bahasa dan Pengambilan Keputusan", deskripsi: "Peran bahasa serta proses pengambilan keputusan manusia." },
    { judul: "Neuropsikologi Kognitif", deskripsi: "Dasar neurologis dari fungsi-fungsi kognitif." },
  ],
  PSY202: [
    { judul: "Merancang Penelitian Psikologi", deskripsi: "Perumusan masalah dan desain penelitian psikologi." },
    { judul: "Metode Kuantitatif dan Statistik Dasar", deskripsi: "Metode kuantitatif dan analisis statistik dasar penelitian." },
    { judul: "Metode Kualitatif dan Etika Penelitian", deskripsi: "Pendekatan kualitatif dan etika dalam penelitian psikologi." },
  ],
  PSY203: [
    { judul: "Teori Kepribadian Trait", deskripsi: "Pendekatan trait dan model kepribadian yang utama." },
    { judul: "Teori Psikodinamik dan Humanistik", deskripsi: "Perspektif psikodinamik dan humanistik tentang kepribadian." },
    { judul: "Asesmen Kepribadian", deskripsi: "Metode dan instrumen asesmen kepribadian." },
  ],
  MGT101: [
    { judul: "Fungsi Manajemen: Planning, Organizing, Leading, Controlling", deskripsi: "Empat fungsi dasar manajemen dan penerapannya." },
    { judul: "Struktur dan Budaya Organisasi", deskripsi: "Rancangan struktur organisasi dan pembentukan budaya kerja." },
    { judul: "Pengambilan Keputusan Manajerial", deskripsi: "Proses dan teknik pengambilan keputusan dalam manajemen." },
  ],
  MGT102: [
    { judul: "Fungsi Linear dan Aplikasi Bisnis", deskripsi: "Penerapan fungsi linear pada permasalahan bisnis." },
    { judul: "Bunga, Anuitas, dan Nilai Waktu Uang", deskripsi: "Konsep bunga majemuk, anuitas, dan nilai waktu uang." },
    { judul: "Optimasi dan Kalkulus Terapan", deskripsi: "Teknik optimasi dan kalkulus untuk keputusan bisnis." },
  ],
  MGT103: [
    { judul: "Permintaan, Penawaran, dan Keseimbangan Pasar", deskripsi: "Hukum permintaan-penawaran dan pembentukan harga pasar." },
    { judul: "Elastisitas dan Teori Perilaku Konsumen", deskripsi: "Elastisitas permintaan dan perilaku konsumen dalam ekonomi mikro." },
    { judul: "Struktur Pasar dan Teori Produksi", deskripsi: "Bentuk struktur pasar serta fungsi dan biaya produksi." },
  ],
  MGT201: [
    { judul: "Segmentasi, Targeting, dan Positioning", deskripsi: "Strategi STP dalam pemasaran produk dan jasa." },
    { judul: "Bauran Pemasaran (4P)", deskripsi: "Penyusunan bauran pemasaran produk, harga, distribusi, dan promosi." },
    { judul: "Riset Pemasaran dan Perilaku Konsumen", deskripsi: "Riset pasar dan pemahaman perilaku konsumen." },
  ],
  MGT202: [
    { judul: "Analisis Laporan Keuangan", deskripsi: "Teknik membaca dan menganalisis laporan keuangan perusahaan." },
    { judul: "Manajemen Modal Kerja", deskripsi: "Pengelolaan modal kerja dan likuiditas perusahaan." },
    { judul: "Keputusan Investasi dan Struktur Modal", deskripsi: "Penilaian investasi dan penentuan struktur modal optimal." },
  ],
  MGT203: [
    { judul: "Motivasi dan Kepuasan Kerja", deskripsi: "Teori motivasi dan faktor kepuasan kerja karyawan." },
    { judul: "Dinamika Kelompok dan Kepemimpinan", deskripsi: "Proses kelompok dan gaya kepemimpinan dalam organisasi." },
    { judul: "Budaya dan Perubahan Organisasi", deskripsi: "Pengelolaan budaya dan perubahan di organisasi." },
  ],
  ACC101: [
    { judul: "Persamaan Dasar Akuntansi", deskripsi: "Hubungan aset, liabilitas, dan ekuitas dalam persamaan akuntansi." },
    { judul: "Siklus Akuntansi dan Jurnal", deskripsi: "Tahapan siklus akuntansi dari jurnal hingga neraca saldo." },
    { judul: "Laporan Keuangan Dasar", deskripsi: "Penyusunan laporan laba rugi, neraca, dan arus kas dasar." },
  ],
  ACC102: [
    { judul: "Akuntansi Aset dan Liabilitas", deskripsi: "Pencatatan dan penilaian aset serta liabilitas perusahaan." },
    { judul: "Pendapatan, Beban, dan Ekuitas", deskripsi: "Pengakuan pendapatan dan beban serta perubahan ekuitas." },
    { judul: "Penyusunan Laporan Keuangan", deskripsi: "Penyusunan laporan keuangan secara lengkap dan konsisten." },
  ],
  ACC103: [
    { judul: "Dasar Hukum Bisnis dan Perjanjian", deskripsi: "Prinsip hukum bisnis dan perancangan perjanjian yang sah." },
    { judul: "Bentuk Badan Usaha", deskripsi: "Jenis badan usaha dan implikasi hukumnya." },
    { judul: "Hukum Ketenagakerjaan dan Perlindungan Konsumen", deskripsi: "Aspek hukum ketenagakerjaan dan perlindungan konsumen." },
  ],
  ACC201: [
    { judul: "Klasifikasi dan Perilaku Biaya", deskripsi: "Klasifikasi biaya dan pola perilakunya terhadap aktivitas." },
    { judul: "Anggaran dan Pengendalian Biaya", deskripsi: "Penyusunan anggaran dan pengendalian biaya operasional." },
    { judul: "Analisis Biaya-Volume-Laba", deskripsi: "Analisis CVP untuk perencanaan laba dan pengambilan keputusan." },
  ],
  ACC202: [
    { judul: "Dasar Perpajakan Indonesia", deskripsi: "Sistem dan prinsip dasar perpajakan di Indonesia." },
    { judul: "PPh dan PPN", deskripsi: "Perhitungan Pajak Penghasilan dan Pajak Pertambahan Nilai." },
    { judul: "Perencanaan Pajak dan Kepatuhan", deskripsi: "Strategi perencanaan pajak yang sah dan kepatuhan pelaporan." },
  ],
  ACC203: [
    { judul: "Standar Audit dan Etika Profesi", deskripsi: "Standar auditing dan kode etik akuntan publik." },
    { judul: "Perencanaan dan Pengumpulan Bukti Audit", deskripsi: "Perencanaan audit dan teknik pengumpulan bukti yang cukup." },
    { judul: "Laporan Auditor dan Pengendalian Internal", deskripsi: "Penyusunan laporan auditor dan evaluasi pengendalian internal." },
  ],
};

function hashPassword(password: string) {
  return hashSync(password, 10);
}

function dateKey(base: Date, addDays: number) {
  const date = new Date(base);
  date.setDate(date.getDate() + addDays);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin123";
  const lecturerPassword = process.env.SEED_DOSEN_DEFAULT_PASSWORD ?? "dosen123";
  const studentPassword = process.env.SEED_MAHASISWA_DEFAULT_PASSWORD ?? "mahasiswa123";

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

  const courseRows = await db
    .select({ id: mataKuliah.id, kode: mataKuliah.kodeMataKuliah })
    .from(mataKuliah);
  const courseId = new Map(courseRows.map((c) => [c.kode, c.id]));

  const kurikulumRows = await db
    .select({ id: kurikulum.id, kode: mataKuliah.kodeMataKuliah })
    .from(kurikulum)
    .innerJoin(mataKuliah, eq(mataKuliah.id, kurikulum.idMataKuliah))
    .where(eq(kurikulum.tahunKurikulum, TAHUN));
  const kurikulumId = new Map(kurikulumRows.map((k) => [k.kode, k.id]));

  const [jadwalExisting] = await db.select({ total: count() }).from(jadwalKuliah);
  if (Number(jadwalExisting.total) === 0) {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() + (((1 - monday.getDay() + 7) % 7) || 7));

    const scheduleValues: (typeof jadwalKuliah.$inferInsert)[] = [];
    let scheduleIndex = 0;
    for (let week = 0; week < WEEKS; week++) {
      COURSES.forEach((c, idx) => {
        const idKurikulum = kurikulumId.get(c.kode);
        if (!idKurikulum) throw new Error(`Kurikulum tidak ditemukan: ${c.kode}`);
        const dayIndex = idx % 5;
        const slot = Math.floor(idx / 5);
        const jam = TIME_SLOTS[slot];
        scheduleValues.push({
          tanggal: dateKey(monday, week * 7 + dayIndex),
          jamMulai: jam.mulai,
          jamSelesai: jam.selesai,
          ruangan: `${ROOM_PREFIX[c.prodi]}${String(slot + 1).padStart(2, "0")}`,
          status: scheduleIndex > 0 && scheduleIndex % 31 === 0 ? "dibatalkan" : "aktif",
          idKurikulum,
        });
        scheduleIndex++;
      });
    }
    await db.insert(jadwalKuliah).values(scheduleValues);
    console.log(`Jadwal dibuat: ${scheduleValues.length} (${WEEKS} minggu)`);
  } else {
    console.log(`Jadwal dilewati: sudah ada ${jadwalExisting.total} baris.`);
  }

  const materialValues: (typeof materi.$inferInsert)[] = [];
  for (const c of COURSES) {
    const idMataKuliah = courseId.get(c.kode);
    if (!idMataKuliah) throw new Error(`Mata kuliah tidak ditemukan: ${c.kode}`);
    (MATERIALS[c.kode] ?? []).forEach((m, i) => {
      materialValues.push({
        judul: m.judul,
        deskripsi: m.deskripsi,
        fileUrl: `https://example.com/materi/${c.kode.toLowerCase()}-${i + 1}.pdf`,
        idMataKuliah,
      });
    });
  }
  const existingMaterialRows = await db.select({ judul: materi.judul }).from(materi);
  const existingTitles = new Set(existingMaterialRows.map((m) => m.judul));
  const newMaterials = materialValues.filter((m) => !existingTitles.has(m.judul!));
  if (newMaterials.length > 0) {
    await db.insert(materi).values(newMaterials);
  }
  console.log(`Materi baru: ${newMaterials.length} (daftar: ${materialValues.length})`);

  console.log("Seed masterdata selesai.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
