"use server";

import { db } from "@/db";
import {
  santri,
  poinLog,
  poinMaster,
  sidang,
  academicYears,
  settings,
} from "@/db/schema/schema";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createPoinWarningNotification } from "./notifications";

// Get active academic year
async function getActiveAcademicYear() {
  const [year] = await db
    .select()
    .from(academicYears)
    .where(eq(academicYears.status, "aktif"))
    .limit(1);
  return year;
}

// Get threshold settings
async function getThresholdSettings() {
  const settingsData = await db.select().from(settings);
  const thresholdPeringatan =
    settingsData.find((s) => s.key === "threshold_peringatan_1")?.value || "50";
  const thresholdMerah =
    settingsData.find((s) => s.key === "threshold_status_merah")?.value || "0";
  return {
    peringatan: parseInt(thresholdPeringatan),
    merah: parseInt(thresholdMerah),
  };
}

// Input poin (pelanggaran atau prestasi)
export async function inputPoin(data: {
  idSantri: string;
  idPetugas: string;
  idPoinMaster: string;
  keterangan?: string;
  buktiFoto?: string;
}) {
  const activeYear = await getActiveAcademicYear();
  if (!activeYear) {
    throw new Error("Tidak ada tahun ajaran aktif");
  }

  // Get santri data
  const [santriData] = await db
    .select()
    .from(santri)
    .where(eq(santri.id, data.idSantri))
    .limit(1);

  if (!santriData) {
    throw new Error("Santri tidak ditemukan");
  }

  // Get poin master data
  const [poinMasterData] = await db
    .select()
    .from(poinMaster)
    .where(eq(poinMaster.id, data.idPoinMaster))
    .limit(1);

  if (!poinMasterData) {
    throw new Error("Jenis poin tidak ditemukan");
  }

  const poinSebelum = santriData.poinKesantrianCurrent;
  const poinSesudah = Math.max(0, poinSebelum + poinMasterData.bobotPoin);

  // Create poin log
  const logId = `poin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await db.insert(poinLog).values({
    id: logId,
    idSantri: data.idSantri,
    idPetugas: data.idPetugas,
    idPoinMaster: data.idPoinMaster,
    academicYearId: activeYear.id,
    poinSebelum,
    poinSesudah,
    keterangan: data.keterangan,
    buktiFoto: data.buktiFoto,
  });

  // Update santri poin
  await db
    .update(santri)
    .set({ poinKesantrianCurrent: poinSesudah })
    .where(eq(santri.id, data.idSantri));

  // Check thresholds and create notifications/sidang
  const thresholds = await getThresholdSettings();

  // Send notification to wali santri if threshold reached
  if (santriData.idWaliSantri) {
    if (poinSesudah <= thresholds.merah && poinSebelum > thresholds.merah) {
      // Poin mencapai 0 atau di bawah - buat sidang
      await createPoinWarningNotification(
        santriData.idWaliSantri,
        santriData.namaLengkap,
        poinSesudah
      );

      // Auto create sidang
      const sidangId = `sidang_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      await db.insert(sidang).values({
        id: sidangId,
        idSantri: data.idSantri,
        academicYearId: activeYear.id,
        status: "menunggu_sidang",
      });
    } else if (
      poinSesudah <= thresholds.peringatan &&
      poinSebelum > thresholds.peringatan
    ) {
      // Poin di bawah threshold peringatan
      await createPoinWarningNotification(
        santriData.idWaliSantri,
        santriData.namaLengkap,
        poinSesudah
      );
    }
  }

  revalidatePath("/");
  return { success: true, poinSesudah };
}

// Get poin log for santri (timeline)
export async function getPoinLogBySantri(idSantri: string) {
  const logs = await db
    .select({
      id: poinLog.id,
      poinSebelum: poinLog.poinSebelum,
      poinSesudah: poinLog.poinSesudah,
      keterangan: poinLog.keterangan,
      timestamp: poinLog.timestamp,
      poinMaster: {
        nama: poinMaster.nama,
        jenis: poinMaster.jenis,
        bobotPoin: poinMaster.bobotPoin,
        kategori: poinMaster.kategori,
      },
    })
    .from(poinLog)
    .innerJoin(poinMaster, eq(poinLog.idPoinMaster, poinMaster.id))
    .where(eq(poinLog.idSantri, idSantri))
    .orderBy(desc(poinLog.timestamp));

  return logs;
}

// Get all santri with their current poin
export async function getAllSantriWithPoin() {
  const santriList = await db
    .select()
    .from(santri)
    .where(eq(santri.status, "aktif"))
    .orderBy(santri.namaLengkap);

  return santriList;
}

// Get poin master list
export async function getPoinMasterList(jenis?: "pelanggaran" | "prestasi") {
  const query = db.select().from(poinMaster);
  if (jenis) {
    const data = await query.where(eq(poinMaster.jenis, jenis));
    return data;
  }
  return query;
}
