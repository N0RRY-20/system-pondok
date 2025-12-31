import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

// ========================================
// ENUMS
// ========================================

export const statusTahunAjaranEnum = pgEnum("status_tahun_ajaran", [
  "aktif",
  "non_aktif",
]);

// ========================================
// TABEL 4: academic_years (Tahun Ajaran)
// ========================================

export const academicYears = pgTable("academic_years", {
  id: text("id").primaryKey(),
  name: text("name").notNull(), // misal: "2024/2025"
  status: statusTahunAjaranEnum("status").default("non_aktif").notNull(),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// ========================================
// TABEL 5: asrama (Asrama/Kamar)
// ========================================

export const asrama = pgTable(
  "asrama",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    idMusyrif: text("id_musyrif").references(() => user.id, {
      onDelete: "set null",
    }),
    capacity: integer("capacity").default(20),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("asrama_musyrif_idx").on(table.idMusyrif)]
);

// ========================================
// TABEL 6: classes (Kelas)
// ========================================

export const classes = pgTable(
  "classes",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(), // misal: "7A", "8B"
    level: integer("level").notNull(), // 7, 8, 9
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    idWaliKelas: text("id_wali_kelas").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("classes_academic_year_idx").on(table.academicYearId),
    index("classes_wali_kelas_idx").on(table.idWaliKelas),
  ]
);

// ========================================
// TABEL 7: mapel (Mata Pelajaran)
// ========================================

export const mapel = pgTable("mapel", {
  id: text("id").primaryKey(),
  namaMapel: text("nama_mapel").notNull(),
  kkm: integer("kkm").default(75).notNull(), // Kriteria Ketuntasan Minimal
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// ========================================
// TABEL 8: poin_master (Daftar Pelanggaran/Prestasi)
// ========================================

export const jenisPoinEnum = pgEnum("jenis_poin", ["pelanggaran", "prestasi"]);

export const kategoriPoinEnum = pgEnum("kategori_poin", [
  "ringan",
  "sedang",
  "berat",
]);

export const poinMaster = pgTable("poin_master", {
  id: text("id").primaryKey(),
  jenis: jenisPoinEnum("jenis").notNull(),
  nama: text("nama").notNull(),
  bobotPoin: integer("bobot_poin").notNull(), // negatif untuk pelanggaran, positif untuk prestasi
  kategori: kategoriPoinEnum("kategori").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// ========================================
// TABEL 17: settings (Konfigurasi Sistem)
// ========================================

export const settings = pgTable("settings", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// ========================================
// RELATIONS
// ========================================

export const asramaRelations = relations(asrama, ({ one }) => ({
  musyrif: one(user, {
    fields: [asrama.idMusyrif],
    references: [user.id],
  }),
}));

export const classesRelations = relations(classes, ({ one }) => ({
  academicYear: one(academicYears, {
    fields: [classes.academicYearId],
    references: [academicYears.id],
  }),
  waliKelas: one(user, {
    fields: [classes.idWaliKelas],
    references: [user.id],
  }),
}));
