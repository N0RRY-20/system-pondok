"use server";

import { db } from "@/db";
import {
  user,
  role,
  userRole,
  academicYears,
  asrama,
  classes,
  mapel,
  poinMaster,
  santri,
  santriClass,
  settings,
} from "@/db/schema/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ========================================
// USERS
// ========================================

export async function getUsers() {
  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt));
  return users;
}

export async function getUsersWithRoles() {
  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt));

  // Get roles for each user
  const usersWithRoles = await Promise.all(
    users.map(async (u) => {
      const roles = await db
        .select({ roleName: role.name })
        .from(userRole)
        .innerJoin(role, eq(userRole.roleId, role.id))
        .where(eq(userRole.userId, u.id));
      return { ...u, roles: roles.map((r) => r.roleName) };
    })
  );

  return usersWithRoles;
}

export async function assignRoleToUser(userId: string, roleName: string) {
  const [roleData] = await db
    .select()
    .from(role)
    .where(eq(role.name, roleName))
    .limit(1);

  if (!roleData) {
    throw new Error("Role tidak ditemukan");
  }

  await db
    .insert(userRole)
    .values({
      userId,
      roleId: roleData.id,
    })
    .onConflictDoNothing();

  revalidatePath("/");
  return { success: true };
}

export async function removeRoleFromUser(userId: string, roleName: string) {
  const [roleData] = await db
    .select()
    .from(role)
    .where(eq(role.name, roleName))
    .limit(1);

  if (!roleData) {
    throw new Error("Role tidak ditemukan");
  }

  await db
    .delete(userRole)
    .where(and(eq(userRole.userId, userId), eq(userRole.roleId, roleData.id)));

  revalidatePath("/");
  return { success: true };
}

// Get user roles
export async function getUserRoles(userId: string) {
  const roles = await db
    .select({ roleName: role.name })
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(eq(userRole.userId, userId));
  return roles.map((r) => r.roleName);
}

// ========================================
// TAHUN AJARAN
// ========================================

export async function getAcademicYears() {
  return db.select().from(academicYears).orderBy(desc(academicYears.startDate));
}

export async function getActiveAcademicYear() {
  const [year] = await db
    .select()
    .from(academicYears)
    .where(eq(academicYears.status, "aktif"))
    .limit(1);
  return year;
}

export async function createAcademicYear(data: {
  name: string;
  startDate: Date;
  endDate: Date;
  status?: "aktif" | "non_aktif";
}) {
  const id = `ta_${Date.now()}`;
  await db.insert(academicYears).values({
    id,
    name: data.name,
    startDate: data.startDate,
    endDate: data.endDate,
    status: data.status || "non_aktif",
  });
  revalidatePath("/");
  return { id };
}

export async function setActiveAcademicYear(id: string) {
  // Set all to non_aktif first
  await db.update(academicYears).set({ status: "non_aktif" });
  // Set selected to aktif
  await db
    .update(academicYears)
    .set({ status: "aktif" })
    .where(eq(academicYears.id, id));
  revalidatePath("/");
  return { success: true };
}

// ========================================
// ASRAMA
// ========================================

export async function getAsramaList() {
  return db.select().from(asrama).orderBy(asc(asrama.name));
}

export async function createAsrama(data: {
  name: string;
  capacity?: number;
  idMusyrif?: string;
}) {
  const id = `asrama_${Date.now()}`;
  await db.insert(asrama).values({
    id,
    name: data.name,
    capacity: data.capacity || 20,
    idMusyrif: data.idMusyrif,
  });
  revalidatePath("/");
  return { id };
}

export async function updateAsrama(
  id: string,
  data: { name?: string; capacity?: number; idMusyrif?: string | null }
) {
  await db.update(asrama).set(data).where(eq(asrama.id, id));
  revalidatePath("/");
  return { success: true };
}

export async function deleteAsrama(id: string) {
  await db.delete(asrama).where(eq(asrama.id, id));
  revalidatePath("/");
  return { success: true };
}

// ========================================
// KELAS
// ========================================

export async function getClassesList(academicYearId?: string) {
  if (academicYearId) {
    return db
      .select()
      .from(classes)
      .where(eq(classes.academicYearId, academicYearId))
      .orderBy(asc(classes.level), asc(classes.name));
  }
  return db.select().from(classes).orderBy(asc(classes.level), asc(classes.name));
}

export async function createClass(data: {
  name: string;
  level: number;
  academicYearId: string;
  idWaliKelas?: string;
}) {
  const id = `class_${Date.now()}`;
  await db.insert(classes).values({
    id,
    name: data.name,
    level: data.level,
    academicYearId: data.academicYearId,
    idWaliKelas: data.idWaliKelas,
  });
  revalidatePath("/");
  return { id };
}

export async function updateClass(
  id: string,
  data: { name?: string; level?: number; idWaliKelas?: string | null }
) {
  await db.update(classes).set(data).where(eq(classes.id, id));
  revalidatePath("/");
  return { success: true };
}

export async function deleteClass(id: string) {
  await db.delete(classes).where(eq(classes.id, id));
  revalidatePath("/");
  return { success: true };
}

// ========================================
// MAPEL
// ========================================

export async function getMapelList() {
  return db.select().from(mapel).orderBy(asc(mapel.namaMapel));
}

export async function createMapel(data: { namaMapel: string; kkm?: number }) {
  const id = `mapel_${Date.now()}`;
  await db.insert(mapel).values({
    id,
    namaMapel: data.namaMapel,
    kkm: data.kkm || 75,
  });
  revalidatePath("/");
  return { id };
}

export async function updateMapel(
  id: string,
  data: { namaMapel?: string; kkm?: number }
) {
  await db.update(mapel).set(data).where(eq(mapel.id, id));
  revalidatePath("/");
  return { success: true };
}

export async function deleteMapel(id: string) {
  await db.delete(mapel).where(eq(mapel.id, id));
  revalidatePath("/");
  return { success: true };
}

// ========================================
// POIN MASTER
// ========================================

export async function getPoinMasterList(jenis?: "pelanggaran" | "prestasi") {
  if (jenis) {
    return db
      .select()
      .from(poinMaster)
      .where(eq(poinMaster.jenis, jenis))
      .orderBy(asc(poinMaster.nama));
  }
  return db.select().from(poinMaster).orderBy(asc(poinMaster.nama));
}

export async function createPoinMaster(data: {
  jenis: "pelanggaran" | "prestasi";
  nama: string;
  bobotPoin: number;
  kategori: "ringan" | "sedang" | "berat";
}) {
  const id = `poin_${Date.now()}`;
  await db.insert(poinMaster).values({
    id,
    jenis: data.jenis,
    nama: data.nama,
    bobotPoin: data.bobotPoin,
    kategori: data.kategori,
  });
  revalidatePath("/");
  return { id };
}

export async function updatePoinMaster(
  id: string,
  data: {
    nama?: string;
    bobotPoin?: number;
    kategori?: "ringan" | "sedang" | "berat";
  }
) {
  await db.update(poinMaster).set(data).where(eq(poinMaster.id, id));
  revalidatePath("/");
  return { success: true };
}

export async function deletePoinMaster(id: string) {
  await db.delete(poinMaster).where(eq(poinMaster.id, id));
  revalidatePath("/");
  return { success: true };
}

// ========================================
// SANTRI
// ========================================

export async function getSantriList(status?: "aktif" | "skorsing" | "do" | "lulus") {
  if (status) {
    return db
      .select()
      .from(santri)
      .where(eq(santri.status, status))
      .orderBy(asc(santri.namaLengkap));
  }
  return db.select().from(santri).orderBy(asc(santri.namaLengkap));
}

export async function getSantriById(id: string) {
  const [data] = await db
    .select()
    .from(santri)
    .where(eq(santri.id, id))
    .limit(1);
  return data;
}

export async function createSantri(data: {
  nis: string;
  namaLengkap: string;
  jenisKelamin: "laki_laki" | "perempuan";
  tanggalLahir?: string;
  alamat?: string;
  foto?: string;
  idAsrama?: string;
  idWaliSantri?: string;
}) {
  const id = `santri_${Date.now()}`;
  await db.insert(santri).values({
    id,
    nis: data.nis,
    namaLengkap: data.namaLengkap,
    jenisKelamin: data.jenisKelamin,
    tanggalLahir: data.tanggalLahir,
    alamat: data.alamat,
    foto: data.foto,
    idAsrama: data.idAsrama,
    idWaliSantri: data.idWaliSantri,
    poinKesantrianCurrent: 100,
    status: "aktif",
  });
  revalidatePath("/");
  return { id };
}

export async function updateSantri(
  id: string,
  data: {
    nis?: string;
    namaLengkap?: string;
    jenisKelamin?: "laki_laki" | "perempuan";
    tanggalLahir?: string;
    alamat?: string;
    foto?: string;
    idAsrama?: string | null;
    idWaliSantri?: string | null;
    status?: "aktif" | "skorsing" | "do" | "lulus";
  }
) {
  await db.update(santri).set(data).where(eq(santri.id, id));
  revalidatePath("/");
  return { success: true };
}

export async function deleteSantri(id: string) {
  // Soft delete
  await db
    .update(santri)
    .set({ deletedAt: new Date() })
    .where(eq(santri.id, id));
  revalidatePath("/");
  return { success: true };
}

// Assign santri to class
export async function assignSantriToClass(data: {
  idSantri: string;
  idClass: string;
  academicYearId: string;
}) {
  const id = `sc_${Date.now()}`;
  await db
    .insert(santriClass)
    .values({
      id,
      idSantri: data.idSantri,
      idClass: data.idClass,
      academicYearId: data.academicYearId,
    })
    .onConflictDoNothing();
  revalidatePath("/");
  return { id };
}

// ========================================
// SETTINGS
// ========================================

export async function getSettings() {
  return db.select().from(settings).orderBy(asc(settings.key));
}

export async function updateSetting(key: string, value: string) {
  await db.update(settings).set({ value }).where(eq(settings.key, key));
  revalidatePath("/");
  return { success: true };
}

// ========================================
// ROLES
// ========================================

export async function getRoles() {
  return db.select().from(role).orderBy(asc(role.name));
}
