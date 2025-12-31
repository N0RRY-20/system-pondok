import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  date,
  real,
  boolean,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { academicYears, mapel, classes } from "./master-schema";
import { santri } from "./santri-schema";

// ========================================
// TABEL 11: kelas_ajar (Guru-Mapel-Kelas)
// ========================================

export const kelasAjar = pgTable(
  "kelas_ajar",
  {
    id: text("id").primaryKey(),
    idGuru: text("id_guru")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    idMapel: text("id_mapel")
      .notNull()
      .references(() => mapel.id, { onDelete: "cascade" }),
    idClass: text("id_class")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("kelas_ajar_guru_idx").on(table.idGuru),
    index("kelas_ajar_mapel_idx").on(table.idMapel),
    index("kelas_ajar_class_idx").on(table.idClass),
    index("kelas_ajar_year_idx").on(table.academicYearId),
  ]
);

// ========================================
// TABEL 12: nilai_akademik
// ========================================

export const nilaiAkademik = pgTable(
  "nilai_akademik",
  {
    id: text("id").primaryKey(),
    idSantri: text("id_santri")
      .notNull()
      .references(() => santri.id, { onDelete: "cascade" }),
    idKelasAjar: text("id_kelas_ajar")
      .notNull()
      .references(() => kelasAjar.id, { onDelete: "cascade" }),
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    nilaiUh: real("nilai_uh"), // Ulangan Harian
    nilaiUts: real("nilai_uts"), // UTS
    nilaiUas: real("nilai_uas"), // UAS
    nilaiTugas: real("nilai_tugas"), // Tugas
    nilaiAdabMapel: real("nilai_adab_mapel").default(100).notNull(),
    nilaiAkhir: real("nilai_akhir"), // computed
    catatanGuru: text("catatan_guru"),
    isLocked: boolean("is_locked").default(false).notNull(),
    deletedAt: timestamp("deleted_at"), // soft delete
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("nilai_akademik_santri_idx").on(table.idSantri),
    index("nilai_akademik_kelas_ajar_idx").on(table.idKelasAjar),
    index("nilai_akademik_year_idx").on(table.academicYearId),
  ]
);

// ========================================
// TABEL 13: absensi_mapel
// ========================================

export const statusAbsensiEnum = pgEnum("status_absensi", [
  "hadir",
  "izin",
  "sakit",
  "alpha",
]);

export const absensiMapel = pgTable(
  "absensi_mapel",
  {
    id: text("id").primaryKey(),
    idSantri: text("id_santri")
      .notNull()
      .references(() => santri.id, { onDelete: "cascade" }),
    idKelasAjar: text("id_kelas_ajar")
      .notNull()
      .references(() => kelasAjar.id, { onDelete: "cascade" }),
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    tanggal: date("tanggal").notNull(),
    pertemuanKe: integer("pertemuan_ke").notNull(),
    status: statusAbsensiEnum("status").notNull(),
    keterangan: text("keterangan"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("absensi_mapel_santri_idx").on(table.idSantri),
    index("absensi_mapel_kelas_ajar_idx").on(table.idKelasAjar),
    index("absensi_mapel_tanggal_idx").on(table.tanggal),
  ]
);

// ========================================
// RELATIONS
// ========================================

export const kelasAjarRelations = relations(kelasAjar, ({ one, many }) => ({
  guru: one(user, {
    fields: [kelasAjar.idGuru],
    references: [user.id],
  }),
  mapel: one(mapel, {
    fields: [kelasAjar.idMapel],
    references: [mapel.id],
  }),
  class: one(classes, {
    fields: [kelasAjar.idClass],
    references: [classes.id],
  }),
  academicYear: one(academicYears, {
    fields: [kelasAjar.academicYearId],
    references: [academicYears.id],
  }),
  nilaiAkademik: many(nilaiAkademik),
  absensiMapel: many(absensiMapel),
}));

export const nilaiAkademikRelations = relations(nilaiAkademik, ({ one }) => ({
  santri: one(santri, {
    fields: [nilaiAkademik.idSantri],
    references: [santri.id],
  }),
  kelasAjar: one(kelasAjar, {
    fields: [nilaiAkademik.idKelasAjar],
    references: [kelasAjar.id],
  }),
  academicYear: one(academicYears, {
    fields: [nilaiAkademik.academicYearId],
    references: [academicYears.id],
  }),
}));

export const absensiMapelRelations = relations(absensiMapel, ({ one }) => ({
  santri: one(santri, {
    fields: [absensiMapel.idSantri],
    references: [santri.id],
  }),
  kelasAjar: one(kelasAjar, {
    fields: [absensiMapel.idKelasAjar],
    references: [kelasAjar.id],
  }),
  academicYear: one(academicYears, {
    fields: [absensiMapel.academicYearId],
    references: [academicYears.id],
  }),
}));
