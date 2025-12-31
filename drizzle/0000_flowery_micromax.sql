CREATE TYPE "public"."jenis_poin" AS ENUM('pelanggaran', 'prestasi');--> statement-breakpoint
CREATE TYPE "public"."kategori_poin" AS ENUM('ringan', 'sedang', 'berat');--> statement-breakpoint
CREATE TYPE "public"."status_tahun_ajaran" AS ENUM('aktif', 'non_aktif');--> statement-breakpoint
CREATE TYPE "public"."jenis_kelamin" AS ENUM('laki_laki', 'perempuan');--> statement-breakpoint
CREATE TYPE "public"."status_santri" AS ENUM('aktif', 'skorsing', 'do', 'lulus');--> statement-breakpoint
CREATE TYPE "public"."status_absensi" AS ENUM('hadir', 'izin', 'sakit', 'alpha');--> statement-breakpoint
CREATE TYPE "public"."aksi_sidang" AS ENUM('reset_poin', 'skorsing', 'do');--> statement-breakpoint
CREATE TYPE "public"."status_sidang" AS ENUM('menunggu_sidang', 'dalam_pembinaan', 'selesai');--> statement-breakpoint
CREATE TYPE "public"."notification_type" AS ENUM('info', 'warning', 'danger');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "role_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "user_role" (
	"user_id" text NOT NULL,
	"role_id" text NOT NULL,
	"assigned_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_role_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "academic_years" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"status" "status_tahun_ajaran" DEFAULT 'non_aktif' NOT NULL,
	"start_date" timestamp,
	"end_date" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asrama" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"id_musyrif" text,
	"capacity" integer DEFAULT 20,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "classes" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"level" integer NOT NULL,
	"academic_year_id" text NOT NULL,
	"id_wali_kelas" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mapel" (
	"id" text PRIMARY KEY NOT NULL,
	"nama_mapel" text NOT NULL,
	"kkm" integer DEFAULT 75 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "poin_master" (
	"id" text PRIMARY KEY NOT NULL,
	"jenis" "jenis_poin" NOT NULL,
	"nama" text NOT NULL,
	"bobot_poin" integer NOT NULL,
	"kategori" "kategori_poin" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"value" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "settings_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "santri" (
	"id" text PRIMARY KEY NOT NULL,
	"nis" text NOT NULL,
	"nama_lengkap" text NOT NULL,
	"jenis_kelamin" "jenis_kelamin" NOT NULL,
	"tanggal_lahir" date,
	"alamat" text,
	"foto" text,
	"id_asrama" text,
	"id_wali_santri" text,
	"poin_kesantrian_current" integer DEFAULT 100 NOT NULL,
	"status" "status_santri" DEFAULT 'aktif' NOT NULL,
	"deleted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "santri_nis_unique" UNIQUE("nis")
);
--> statement-breakpoint
CREATE TABLE "santri_class" (
	"id" text PRIMARY KEY NOT NULL,
	"id_santri" text NOT NULL,
	"id_class" text NOT NULL,
	"academic_year_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "santri_class_unique" UNIQUE("id_santri","academic_year_id")
);
--> statement-breakpoint
CREATE TABLE "absensi_mapel" (
	"id" text PRIMARY KEY NOT NULL,
	"id_santri" text NOT NULL,
	"id_kelas_ajar" text NOT NULL,
	"academic_year_id" text NOT NULL,
	"tanggal" date NOT NULL,
	"pertemuan_ke" integer NOT NULL,
	"status" "status_absensi" NOT NULL,
	"keterangan" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kelas_ajar" (
	"id" text PRIMARY KEY NOT NULL,
	"id_guru" text NOT NULL,
	"id_mapel" text NOT NULL,
	"id_class" text NOT NULL,
	"academic_year_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "nilai_akademik" (
	"id" text PRIMARY KEY NOT NULL,
	"id_santri" text NOT NULL,
	"id_kelas_ajar" text NOT NULL,
	"academic_year_id" text NOT NULL,
	"nilai_uh" real,
	"nilai_uts" real,
	"nilai_uas" real,
	"nilai_tugas" real,
	"nilai_adab_mapel" real DEFAULT 100 NOT NULL,
	"nilai_akhir" real,
	"catatan_guru" text,
	"is_locked" boolean DEFAULT false NOT NULL,
	"deleted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "poin_log" (
	"id" text PRIMARY KEY NOT NULL,
	"id_santri" text NOT NULL,
	"id_petugas" text NOT NULL,
	"id_poin_master" text NOT NULL,
	"academic_year_id" text NOT NULL,
	"poin_sebelum" integer NOT NULL,
	"poin_sesudah" integer NOT NULL,
	"keterangan" text,
	"bukti_foto" text,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sidang" (
	"id" text PRIMARY KEY NOT NULL,
	"id_santri" text NOT NULL,
	"id_kepala_keamanan" text,
	"academic_year_id" text NOT NULL,
	"status" "status_sidang" DEFAULT 'menunggu_sidang' NOT NULL,
	"tanggal_sidang" date,
	"catatan_keputusan" text,
	"aksi" "aksi_sidang",
	"poin_reset_ke" integer,
	"durasi_skorsing_hari" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"type" "notification_type" DEFAULT 'info' NOT NULL,
	"reference_type" text,
	"reference_id" text,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_role_id_role_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."role"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asrama" ADD CONSTRAINT "asrama_id_musyrif_user_id_fk" FOREIGN KEY ("id_musyrif") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_id_wali_kelas_user_id_fk" FOREIGN KEY ("id_wali_kelas") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "santri" ADD CONSTRAINT "santri_id_asrama_asrama_id_fk" FOREIGN KEY ("id_asrama") REFERENCES "public"."asrama"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "santri" ADD CONSTRAINT "santri_id_wali_santri_user_id_fk" FOREIGN KEY ("id_wali_santri") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "santri_class" ADD CONSTRAINT "santri_class_id_santri_santri_id_fk" FOREIGN KEY ("id_santri") REFERENCES "public"."santri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "santri_class" ADD CONSTRAINT "santri_class_id_class_classes_id_fk" FOREIGN KEY ("id_class") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "santri_class" ADD CONSTRAINT "santri_class_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "absensi_mapel" ADD CONSTRAINT "absensi_mapel_id_santri_santri_id_fk" FOREIGN KEY ("id_santri") REFERENCES "public"."santri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "absensi_mapel" ADD CONSTRAINT "absensi_mapel_id_kelas_ajar_kelas_ajar_id_fk" FOREIGN KEY ("id_kelas_ajar") REFERENCES "public"."kelas_ajar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "absensi_mapel" ADD CONSTRAINT "absensi_mapel_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kelas_ajar" ADD CONSTRAINT "kelas_ajar_id_guru_user_id_fk" FOREIGN KEY ("id_guru") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kelas_ajar" ADD CONSTRAINT "kelas_ajar_id_mapel_mapel_id_fk" FOREIGN KEY ("id_mapel") REFERENCES "public"."mapel"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kelas_ajar" ADD CONSTRAINT "kelas_ajar_id_class_classes_id_fk" FOREIGN KEY ("id_class") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kelas_ajar" ADD CONSTRAINT "kelas_ajar_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nilai_akademik" ADD CONSTRAINT "nilai_akademik_id_santri_santri_id_fk" FOREIGN KEY ("id_santri") REFERENCES "public"."santri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nilai_akademik" ADD CONSTRAINT "nilai_akademik_id_kelas_ajar_kelas_ajar_id_fk" FOREIGN KEY ("id_kelas_ajar") REFERENCES "public"."kelas_ajar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nilai_akademik" ADD CONSTRAINT "nilai_akademik_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poin_log" ADD CONSTRAINT "poin_log_id_santri_santri_id_fk" FOREIGN KEY ("id_santri") REFERENCES "public"."santri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poin_log" ADD CONSTRAINT "poin_log_id_petugas_user_id_fk" FOREIGN KEY ("id_petugas") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poin_log" ADD CONSTRAINT "poin_log_id_poin_master_poin_master_id_fk" FOREIGN KEY ("id_poin_master") REFERENCES "public"."poin_master"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poin_log" ADD CONSTRAINT "poin_log_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sidang" ADD CONSTRAINT "sidang_id_santri_santri_id_fk" FOREIGN KEY ("id_santri") REFERENCES "public"."santri"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sidang" ADD CONSTRAINT "sidang_id_kepala_keamanan_user_id_fk" FOREIGN KEY ("id_kepala_keamanan") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sidang" ADD CONSTRAINT "sidang_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_role_userId_idx" ON "user_role" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_role_roleId_idx" ON "user_role" USING btree ("role_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "asrama_musyrif_idx" ON "asrama" USING btree ("id_musyrif");--> statement-breakpoint
CREATE INDEX "classes_academic_year_idx" ON "classes" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "classes_wali_kelas_idx" ON "classes" USING btree ("id_wali_kelas");--> statement-breakpoint
CREATE INDEX "santri_asrama_idx" ON "santri" USING btree ("id_asrama");--> statement-breakpoint
CREATE INDEX "santri_wali_idx" ON "santri" USING btree ("id_wali_santri");--> statement-breakpoint
CREATE INDEX "santri_status_idx" ON "santri" USING btree ("status");--> statement-breakpoint
CREATE INDEX "santri_class_santri_idx" ON "santri_class" USING btree ("id_santri");--> statement-breakpoint
CREATE INDEX "santri_class_class_idx" ON "santri_class" USING btree ("id_class");--> statement-breakpoint
CREATE INDEX "santri_class_year_idx" ON "santri_class" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "absensi_mapel_santri_idx" ON "absensi_mapel" USING btree ("id_santri");--> statement-breakpoint
CREATE INDEX "absensi_mapel_kelas_ajar_idx" ON "absensi_mapel" USING btree ("id_kelas_ajar");--> statement-breakpoint
CREATE INDEX "absensi_mapel_tanggal_idx" ON "absensi_mapel" USING btree ("tanggal");--> statement-breakpoint
CREATE INDEX "kelas_ajar_guru_idx" ON "kelas_ajar" USING btree ("id_guru");--> statement-breakpoint
CREATE INDEX "kelas_ajar_mapel_idx" ON "kelas_ajar" USING btree ("id_mapel");--> statement-breakpoint
CREATE INDEX "kelas_ajar_class_idx" ON "kelas_ajar" USING btree ("id_class");--> statement-breakpoint
CREATE INDEX "kelas_ajar_year_idx" ON "kelas_ajar" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "nilai_akademik_santri_idx" ON "nilai_akademik" USING btree ("id_santri");--> statement-breakpoint
CREATE INDEX "nilai_akademik_kelas_ajar_idx" ON "nilai_akademik" USING btree ("id_kelas_ajar");--> statement-breakpoint
CREATE INDEX "nilai_akademik_year_idx" ON "nilai_akademik" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "poin_log_santri_idx" ON "poin_log" USING btree ("id_santri");--> statement-breakpoint
CREATE INDEX "poin_log_petugas_idx" ON "poin_log" USING btree ("id_petugas");--> statement-breakpoint
CREATE INDEX "poin_log_year_idx" ON "poin_log" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "poin_log_timestamp_idx" ON "poin_log" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "sidang_santri_idx" ON "sidang" USING btree ("id_santri");--> statement-breakpoint
CREATE INDEX "sidang_kepala_keamanan_idx" ON "sidang" USING btree ("id_kepala_keamanan");--> statement-breakpoint
CREATE INDEX "sidang_year_idx" ON "sidang" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "sidang_status_idx" ON "sidang" USING btree ("status");--> statement-breakpoint
CREATE INDEX "notifications_user_idx" ON "notifications" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "notifications_is_read_idx" ON "notifications" USING btree ("is_read");--> statement-breakpoint
CREATE INDEX "notifications_created_at_idx" ON "notifications" USING btree ("created_at");