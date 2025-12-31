import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  date,
  index,
  unique,
  pgEnum,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { asrama, academicYears, classes } from "./master-schema";

// ========================================
// ENUMS
// ========================================

export const jenisKelaminEnum = pgEnum("jenis_kelamin", [
  "laki_laki",
  "perempuan",
]);

export const statusSantriEnum = pgEnum("status_santri", [
  "aktif",
  "skorsing",
  "do",
  "lulus",
]);

// ========================================
// TABEL 9: santri
// ========================================

export const santri = pgTable(
  "santri",
  {
    id: text("id").primaryKey(),
    nis: text("nis").notNull().unique(),
    namaLengkap: text("nama_lengkap").notNull(),
    jenisKelamin: jenisKelaminEnum("jenis_kelamin").notNull(),
    tanggalLahir: date("tanggal_lahir"),
    alamat: text("alamat"),
    foto: text("foto"),
    idAsrama: text("id_asrama").references(() => asrama.id, {
      onDelete: "set null",
    }),
    idWaliSantri: text("id_wali_santri").references(() => user.id, {
      onDelete: "set null",
    }),
    poinKesantrianCurrent: integer("poin_kesantrian_current")
      .default(100)
      .notNull(),
    status: statusSantriEnum("status").default("aktif").notNull(),
    deletedAt: timestamp("deleted_at"), // soft delete
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("santri_asrama_idx").on(table.idAsrama),
    index("santri_wali_idx").on(table.idWaliSantri),
    index("santri_status_idx").on(table.status),
  ]
);

// ========================================
// TABEL 10: santri_class (Pivot Santri-Kelas)
// ========================================

export const santriClass = pgTable(
  "santri_class",
  {
    id: text("id").primaryKey(),
    idSantri: text("id_santri")
      .notNull()
      .references(() => santri.id, { onDelete: "cascade" }),
    idClass: text("id_class")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("santri_class_unique").on(table.idSantri, table.academicYearId),
    index("santri_class_santri_idx").on(table.idSantri),
    index("santri_class_class_idx").on(table.idClass),
    index("santri_class_year_idx").on(table.academicYearId),
  ]
);

// ========================================
// RELATIONS
// ========================================

export const santriRelations = relations(santri, ({ one, many }) => ({
  asrama: one(asrama, {
    fields: [santri.idAsrama],
    references: [asrama.id],
  }),
  waliSantri: one(user, {
    fields: [santri.idWaliSantri],
    references: [user.id],
  }),
  santriClasses: many(santriClass),
}));

export const santriClassRelations = relations(santriClass, ({ one }) => ({
  santri: one(santri, {
    fields: [santriClass.idSantri],
    references: [santri.id],
  }),
  class: one(classes, {
    fields: [santriClass.idClass],
    references: [classes.id],
  }),
  academicYear: one(academicYears, {
    fields: [santriClass.academicYearId],
    references: [academicYears.id],
  }),
}));
