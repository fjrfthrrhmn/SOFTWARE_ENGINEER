import { execSync } from "node:child_process";
import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { admin, pengguna } from "./schema";
import { hashSync } from "bcryptjs";

config({ path: ".env.local" });

function hashPassword(password: string) {
  return hashSync(password, 10);
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL wajib diisi di .env.local.");
  }

  if (process.argv[2] !== "--confirm") {
    throw new Error(
      "Reset database akan menghapus semua data. Jalankan: npm run db:reset -- --confirm",
    );
  }

  const db = drizzle(databaseUrl);

  await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE`);
  await db.execute(sql`DROP SCHEMA IF EXISTS public CASCADE`);
  await db.execute(sql`CREATE SCHEMA public`);

  console.log("Skema database dihapus. Menjalankan migrasi dan seed...");

  execSync("npm run db:migrate", { stdio: "inherit" });
  // execSync("npm run db:seed", { stdio: "inherit" });

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL wajib diisi di .env.local.");
  }

  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error(
      "SEED_ADMIN_EMAIL dan SEED_ADMIN_PASSWORD wajib diisi (password min. 8 karakter).",
    );
  }

  const [existing] = await db
    .select({ id: pengguna.id })
    .from(pengguna)
    .limit(1);

  if (existing) {
    console.log("Seed dilewati: data pengguna sudah ada.");
    return;
  }

  const [adminUser] = await db
    .insert(pengguna)
    .values({
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: "admin",
    })
    .returning({ id: pengguna.id });

  await db.insert(admin).values({
    nama: "Administrator",
    idPengguna: adminUser.id,
  });

  console.log("Superadmin Ditambahkan!.");
  console.log("Reset database selesai.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
