"use server";

import { db } from "@/db";
import { santri, sidang, academicYears } from "@/db/schema/schema";
import { eq, and, or, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// Get active academic year
async function getActiveAcademicYear() {
  const [year] = await db
    .select()
    .from(academicYears)
    .where(eq(academicYears.status, "aktif"))
    .limit(1);
  return year;
}

// Get sidang list (for kepala keamanan)
export async function getSidangList(
  status?: "menunggu_sidang" | "dalam_pembinaan" | "selesai"
) {
  const activeYear = await getActiveAcademicYear();
  if (!activeYear) {
    return [];
  }

  const whereClause = eq(sidang.academicYearId, activeYear.id);

  if (status) {
    const data = await db
      .select({
        id: sidang.id,
        status: sidang.status,
        tanggalSidang: sidang.tanggalSidang,
        catatanKeputusan: sidang.catatanKeputusan,
        aksi: sidang.aksi,
        poinResetKe: sidang.poinResetKe,
        durasiSkorsingHari: sidang.durasiSkorsingHari,
        createdAt: sidang.createdAt,
        santri: {
          id: santri.id,
          nis: santri.nis,
          namaLengkap: santri.namaLengkap,
          poinKesantrianCurrent: santri.poinKesantrianCurrent,
          status: santri.status,
        },
      })
      .from(sidang)
      .innerJoin(santri, eq(sidang.idSantri, santri.id))
      .where(and(whereClause, eq(sidang.status, status)))
      .orderBy(desc(sidang.createdAt));
    return data;
  }

  const data = await db
    .select({
      id: sidang.id,
      status: sidang.status,
      tanggalSidang: sidang.tanggalSidang,
      catatanKeputusan: sidang.catatanKeputusan,
      aksi: sidang.aksi,
      poinResetKe: sidang.poinResetKe,
      durasiSkorsingHari: sidang.durasiSkorsingHari,
      createdAt: sidang.createdAt,
      santri: {
        id: santri.id,
        nis: santri.nis,
        namaLengkap: santri.namaLengkap,
        poinKesantrianCurrent: santri.poinKesantrianCurrent,
        status: santri.status,
      },
    })
    .from(sidang)
    .innerJoin(santri, eq(sidang.idSantri, santri.id))
    .where(whereClause)
    .orderBy(desc(sidang.createdAt));

  return data;
}

// Get pending sidang (menunggu_sidang & dalam_pembinaan)
export async function getPendingSidang() {
  const activeYear = await getActiveAcademicYear();
  if (!activeYear) {
    return [];
  }

  const data = await db
    .select({
      id: sidang.id,
      status: sidang.status,
      tanggalSidang: sidang.tanggalSidang,
      catatanKeputusan: sidang.catatanKeputusan,
      createdAt: sidang.createdAt,
      santri: {
        id: santri.id,
        nis: santri.nis,
        namaLengkap: santri.namaLengkap,
        poinKesantrianCurrent: santri.poinKesantrianCurrent,
      },
    })
    .from(sidang)
    .innerJoin(santri, eq(sidang.idSantri, santri.id))
    .where(
      and(
        eq(sidang.academicYearId, activeYear.id),
        or(
          eq(sidang.status, "menunggu_sidang"),
          eq(sidang.status, "dalam_pembinaan")
        )
      )
    )
    .orderBy(desc(sidang.createdAt));

  return data;
}

// Update sidang status
export async function updateSidangStatus(data: {
  sidangId: string;
  idKepalaKeamanan: string;
  status: "dalam_pembinaan" | "selesai";
  tanggalSidang?: string;
  catatanKeputusan?: string;
  aksi?: "reset_poin" | "skorsing" | "do";
  poinResetKe?: number;
  durasiSkorsingHari?: number;
}) {
  // Get sidang data
  const [sidangData] = await db
    .select()
    .from(sidang)
    .where(eq(sidang.id, data.sidangId))
    .limit(1);

  if (!sidangData) {
    throw new Error("Sidang tidak ditemukan");
  }

  // Update sidang
  await db
    .update(sidang)
    .set({
      idKepalaKeamanan: data.idKepalaKeamanan,
      status: data.status,
      tanggalSidang: data.tanggalSidang,
      catatanKeputusan: data.catatanKeputusan,
      aksi: data.aksi,
      poinResetKe: data.poinResetKe,
      durasiSkorsingHari: data.durasiSkorsingHari,
    })
    .where(eq(sidang.id, data.sidangId));

  // Execute action if status is selesai
  if (data.status === "selesai" && data.aksi) {
    switch (data.aksi) {
      case "reset_poin":
        if (data.poinResetKe !== undefined) {
          await db
            .update(santri)
            .set({
              poinKesantrianCurrent: data.poinResetKe,
              status: "aktif",
            })
            .where(eq(santri.id, sidangData.idSantri));
        }
        break;
      case "skorsing":
        await db
          .update(santri)
          .set({ status: "skorsing" })
          .where(eq(santri.id, sidangData.idSantri));
        break;
      case "do":
        await db
          .update(santri)
          .set({ status: "do" })
          .where(eq(santri.id, sidangData.idSantri));
        break;
    }
  }

  revalidatePath("/");
  return { success: true };
}
