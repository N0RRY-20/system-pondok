"use server";

import { db } from "@/db";
import {
  kelasAjar,
  nilaiAkademik,
  absensiMapel,
  academicYears,
  mapel,
  classes,
  santri,
  santriClass,
  user,
} from "@/db/schema/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ========================================
// KELAS AJAR (Guru-Mapel-Kelas)
// ========================================

export async function getKelasAjarByGuru(
  idGuru: string,
  academicYearId?: string
) {
  const activeYear = academicYearId
    ? { id: academicYearId }
    : await db
        .select()
        .from(academicYears)
        .where(eq(academicYears.status, "aktif"))
        .limit(1)
        .then((r) => r[0]);

  if (!activeYear) return [];

  const data = await db
    .select({
      id: kelasAjar.id,
      idGuru: kelasAjar.idGuru,
      idMapel: kelasAjar.idMapel,
      idClass: kelasAjar.idClass,
      academicYearId: kelasAjar.academicYearId,
      namaMapel: mapel.namaMapel,
      namaKelas: classes.name,
      level: classes.level,
    })
    .from(kelasAjar)
    .innerJoin(mapel, eq(kelasAjar.idMapel, mapel.id))
    .innerJoin(classes, eq(kelasAjar.idClass, classes.id))
    .where(
      and(
        eq(kelasAjar.idGuru, idGuru),
        eq(kelasAjar.academicYearId, activeYear.id)
      )
    )
    .orderBy(asc(classes.level), asc(classes.name));

  return data;
}

export async function getAllKelasAjar(academicYearId?: string) {
  const activeYear = academicYearId
    ? { id: academicYearId }
    : await db
        .select()
        .from(academicYears)
        .where(eq(academicYears.status, "aktif"))
        .limit(1)
        .then((r) => r[0]);

  if (!activeYear) return [];

  const data = await db
    .select({
      id: kelasAjar.id,
      idGuru: kelasAjar.idGuru,
      idMapel: kelasAjar.idMapel,
      idClass: kelasAjar.idClass,
      academicYearId: kelasAjar.academicYearId,
      namaMapel: mapel.namaMapel,
      namaKelas: classes.name,
      level: classes.level,
      namaGuru: user.name,
    })
    .from(kelasAjar)
    .innerJoin(mapel, eq(kelasAjar.idMapel, mapel.id))
    .innerJoin(classes, eq(kelasAjar.idClass, classes.id))
    .innerJoin(user, eq(kelasAjar.idGuru, user.id))
    .where(eq(kelasAjar.academicYearId, activeYear.id))
    .orderBy(asc(classes.level), asc(classes.name));

  return data;
}

// ========================================
// SANTRI PER KELAS
// ========================================

export async function getSantriByKelas(
  idClass: string,
  academicYearId?: string
) {
  const activeYear = academicYearId
    ? { id: academicYearId }
    : await db
        .select()
        .from(academicYears)
        .where(eq(academicYears.status, "aktif"))
        .limit(1)
        .then((r) => r[0]);

  if (!activeYear) return [];

  const data = await db
    .select({
      id: santri.id,
      nis: santri.nis,
      namaLengkap: santri.namaLengkap,
      jenisKelamin: santri.jenisKelamin,
    })
    .from(santriClass)
    .innerJoin(santri, eq(santriClass.idSantri, santri.id))
    .where(
      and(
        eq(santriClass.idClass, idClass),
        eq(santriClass.academicYearId, activeYear.id),
        eq(santri.status, "aktif")
      )
    )
    .orderBy(asc(santri.namaLengkap));

  return data;
}

// ========================================
// NILAI AKADEMIK
// ========================================

export async function getNilaiByKelasAjar(idKelasAjar: string) {
  const data = await db
    .select({
      id: nilaiAkademik.id,
      idSantri: nilaiAkademik.idSantri,
      idKelasAjar: nilaiAkademik.idKelasAjar,
      nilaiUh: nilaiAkademik.nilaiUh,
      nilaiUts: nilaiAkademik.nilaiUts,
      nilaiUas: nilaiAkademik.nilaiUas,
      nilaiTugas: nilaiAkademik.nilaiTugas,
      nilaiAdabMapel: nilaiAkademik.nilaiAdabMapel,
      nilaiAkhir: nilaiAkademik.nilaiAkhir,
      catatanGuru: nilaiAkademik.catatanGuru,
      isLocked: nilaiAkademik.isLocked,
      namaLengkap: santri.namaLengkap,
      nis: santri.nis,
    })
    .from(nilaiAkademik)
    .innerJoin(santri, eq(nilaiAkademik.idSantri, santri.id))
    .where(eq(nilaiAkademik.idKelasAjar, idKelasAjar))
    .orderBy(asc(santri.namaLengkap));

  return data;
}

export async function upsertNilai(data: {
  idSantri: string;
  idKelasAjar: string;
  academicYearId: string;
  nilaiUh?: number | null;
  nilaiUts?: number | null;
  nilaiUas?: number | null;
  nilaiTugas?: number | null;
  catatanGuru?: string;
}) {
  const existing = await db
    .select()
    .from(nilaiAkademik)
    .where(
      and(
        eq(nilaiAkademik.idSantri, data.idSantri),
        eq(nilaiAkademik.idKelasAjar, data.idKelasAjar)
      )
    )
    .limit(1);

  const nilaiAkhir = calculateNilaiAkhir(
    data.nilaiUh,
    data.nilaiUts,
    data.nilaiUas,
    data.nilaiTugas
  );

  if (existing.length > 0) {
    await db
      .update(nilaiAkademik)
      .set({
        nilaiUh: data.nilaiUh,
        nilaiUts: data.nilaiUts,
        nilaiUas: data.nilaiUas,
        nilaiTugas: data.nilaiTugas,
        nilaiAkhir,
        catatanGuru: data.catatanGuru,
      })
      .where(eq(nilaiAkademik.id, existing[0].id));
  } else {
    const id = `nilai_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.insert(nilaiAkademik).values({
      id,
      idSantri: data.idSantri,
      idKelasAjar: data.idKelasAjar,
      academicYearId: data.academicYearId,
      nilaiUh: data.nilaiUh,
      nilaiUts: data.nilaiUts,
      nilaiUas: data.nilaiUas,
      nilaiTugas: data.nilaiTugas,
      nilaiAkhir,
      catatanGuru: data.catatanGuru,
    });
  }

  revalidatePath("/");
  return { success: true };
}

function calculateNilaiAkhir(
  uh?: number | null,
  uts?: number | null,
  uas?: number | null,
  tugas?: number | null
): number | null {
  const values = [uh, uts, uas, tugas].filter(
    (v) => v !== null && v !== undefined
  ) as number[];
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

// ========================================
// NILAI ADAB
// ========================================

export async function updateNilaiAdab(
  idSantri: string,
  idKelasAjar: string,
  academicYearId: string,
  nilaiAdab: number
) {
  const existing = await db
    .select()
    .from(nilaiAkademik)
    .where(
      and(
        eq(nilaiAkademik.idSantri, idSantri),
        eq(nilaiAkademik.idKelasAjar, idKelasAjar)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(nilaiAkademik)
      .set({ nilaiAdabMapel: nilaiAdab })
      .where(eq(nilaiAkademik.id, existing[0].id));
  } else {
    const id = `nilai_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.insert(nilaiAkademik).values({
      id,
      idSantri,
      idKelasAjar,
      academicYearId,
      nilaiAdabMapel: nilaiAdab,
    });
  }

  revalidatePath("/");
  return { success: true };
}

// ========================================
// ABSENSI MAPEL
// ========================================

export async function getAbsensiByKelasAjar(
  idKelasAjar: string,
  _tanggal?: string
) {
  const query = db
    .select({
      id: absensiMapel.id,
      idSantri: absensiMapel.idSantri,
      idKelasAjar: absensiMapel.idKelasAjar,
      tanggal: absensiMapel.tanggal,
      pertemuanKe: absensiMapel.pertemuanKe,
      status: absensiMapel.status,
      keterangan: absensiMapel.keterangan,
      namaLengkap: santri.namaLengkap,
      nis: santri.nis,
    })
    .from(absensiMapel)
    .innerJoin(santri, eq(absensiMapel.idSantri, santri.id))
    .where(eq(absensiMapel.idKelasAjar, idKelasAjar))
    .orderBy(desc(absensiMapel.tanggal), asc(santri.namaLengkap));

  return query;
}

export async function createAbsensi(data: {
  idSantri: string;
  idKelasAjar: string;
  academicYearId: string;
  tanggal: string;
  pertemuanKe: number;
  status: "hadir" | "izin" | "sakit" | "alpha";
  keterangan?: string;
}) {
  const id = `absen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await db.insert(absensiMapel).values({
    id,
    idSantri: data.idSantri,
    idKelasAjar: data.idKelasAjar,
    academicYearId: data.academicYearId,
    tanggal: data.tanggal,
    pertemuanKe: data.pertemuanKe,
    status: data.status,
    keterangan: data.keterangan,
  });

  revalidatePath("/");
  return { id };
}

export async function updateAbsensi(
  id: string,
  data: {
    status?: "hadir" | "izin" | "sakit" | "alpha";
    keterangan?: string;
  }
) {
  await db.update(absensiMapel).set(data).where(eq(absensiMapel.id, id));
  revalidatePath("/");
  return { success: true };
}

export async function bulkCreateAbsensi(
  items: Array<{
    idSantri: string;
    idKelasAjar: string;
    academicYearId: string;
    tanggal: string;
    pertemuanKe: number;
    status: "hadir" | "izin" | "sakit" | "alpha";
    keterangan?: string;
  }>
) {
  const values = items.map((item) => ({
    id: `absen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...item,
  }));

  await db.insert(absensiMapel).values(values);
  revalidatePath("/");
  return { success: true };
}

// ========================================
// RAPOR DATA
// ========================================

export async function getRaporBySantri(
  idSantri: string,
  academicYearId?: string
) {
  const activeYear = academicYearId
    ? { id: academicYearId }
    : await db
        .select()
        .from(academicYears)
        .where(eq(academicYears.status, "aktif"))
        .limit(1)
        .then((r) => r[0]);

  if (!activeYear) return [];

  const data = await db
    .select({
      id: nilaiAkademik.id,
      namaMapel: mapel.namaMapel,
      kkm: mapel.kkm,
      nilaiUh: nilaiAkademik.nilaiUh,
      nilaiUts: nilaiAkademik.nilaiUts,
      nilaiUas: nilaiAkademik.nilaiUas,
      nilaiTugas: nilaiAkademik.nilaiTugas,
      nilaiAdabMapel: nilaiAkademik.nilaiAdabMapel,
      nilaiAkhir: nilaiAkademik.nilaiAkhir,
      catatanGuru: nilaiAkademik.catatanGuru,
    })
    .from(nilaiAkademik)
    .innerJoin(kelasAjar, eq(nilaiAkademik.idKelasAjar, kelasAjar.id))
    .innerJoin(mapel, eq(kelasAjar.idMapel, mapel.id))
    .where(
      and(
        eq(nilaiAkademik.idSantri, idSantri),
        eq(nilaiAkademik.academicYearId, activeYear.id)
      )
    )
    .orderBy(asc(mapel.namaMapel));

  return data;
}
