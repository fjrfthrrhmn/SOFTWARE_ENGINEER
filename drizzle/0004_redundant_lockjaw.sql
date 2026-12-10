ALTER TABLE "kurikulum" ADD COLUMN "semester" integer NOT NULL DEFAULT 1;
ALTER TABLE "kurikulum" ALTER COLUMN "semester" DROP DEFAULT;
