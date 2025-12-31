import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  integer,
  date,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { academicYears, poinMaster } from "./master-schema";
import { santri } from "./santri-schema";

// ========================================
// TABEL 14: poin_log (Riwayat Poin Santri)
// ========================================

export const poinLog = pgTable(
  "poin_log",
  {
    id: text("id").primaryKey(),
    idSantri: text("id_santri")
      .notNull()
      .references(() => santri.id, { onDelete: "cascade" }),
    idPetugas: text("id_petugas")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    idPoinMaster: text("id_poin_master")
      .notNull()
      .references(() => poinMaster.id, { onDelete: "cascade" }),
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    poinSebelum: integer("poin_sebelum").notNull(),
    poinSesudah: integer("poin_sesudah").notNull(),
    keterangan: text("keterangan"),
    buktiFoto: text("bukti_foto"),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("poin_log_santri_idx").on(table.idSantri),
    index("poin_log_petugas_idx").on(table.idPetugas),
    index("poin_log_year_idx").on(table.academicYearId),
    index("poin_log_timestamp_idx").on(table.timestamp),
  ]
);

// ========================================
// TABEL 15: sidang (Manajemen Kasus)
// ========================================

export const statusSidangEnum = pgEnum("status_sidang", [
  "menunggu_sidang",
  "dalam_pembinaan",
  "selesai",
]);

export const aksiSidangEnum = pgEnum("aksi_sidang", [
  "reset_poin",
  "skorsing",
  "do",
]);

export const sidang = pgTable(
  "sidang",
  {
    id: text("id").primaryKey(),
    idSantri: text("id_santri")
      .notNull()
      .references(() => santri.id, { onDelete: "cascade" }),
    idKepalaKeamanan: text("id_kepala_keamanan").references(() => user.id, {
      onDelete: "set null",
    }),
    academicYearId: text("academic_year_id")
      .notNull()
      .references(() => academicYears.id, { onDelete: "cascade" }),
    status: statusSidangEnum("status").default("menunggu_sidang").notNull(),
    tanggalSidang: date("tanggal_sidang"),
    catatanKeputusan: text("catatan_keputusan"),
    aksi: aksiSidangEnum("aksi"),
    poinResetKe: integer("poin_reset_ke"),
    durasiSkorsingHari: integer("durasi_skorsing_hari"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("sidang_santri_idx").on(table.idSantri),
    index("sidang_kepala_keamanan_idx").on(table.idKepalaKeamanan),
    index("sidang_year_idx").on(table.academicYearId),
    index("sidang_status_idx").on(table.status),
  ]
);

// ========================================
// RELATIONS
// ========================================

export const poinLogRelations = relations(poinLog, ({ one }) => ({
  santri: one(santri, {
    fields: [poinLog.idSantri],
    references: [santri.id],
  }),
  petugas: one(user, {
    fields: [poinLog.idPetugas],
    references: [user.id],
  }),
  poinMaster: one(poinMaster, {
    fields: [poinLog.idPoinMaster],
    references: [poinMaster.id],
  }),
  academicYear: one(academicYears, {
    fields: [poinLog.academicYearId],
    references: [academicYears.id],
  }),
}));

export const sidangRelations = relations(sidang, ({ one }) => ({
  santri: one(santri, {
    fields: [sidang.idSantri],
    references: [santri.id],
  }),
  kepalaKeamanan: one(user, {
    fields: [sidang.idKepalaKeamanan],
    references: [user.id],
  }),
  academicYear: one(academicYears, {
    fields: [sidang.academicYearId],
    references: [academicYears.id],
  }),
}));
