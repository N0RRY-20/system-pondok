import "dotenv/config";
import { db } from "../src/db";
import {
  user,
  role,
  userRole,
  academicYears,
  asrama,
  mapel,
  poinMaster,
  settings,
} from "../src/db/schema/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Starting seed SIM-SANTRI...\n");

  // ========================================
  // 1. Create 6 Roles sesuai PRD
  // ========================================
  console.log("Creating roles...");
  const roles = [
    {
      id: "role_super_admin",
      name: "super_admin",
      description:
        "Manajemen data master (User, Santri, Mapel, Tahun Ajaran, Settings)",
    },
    {
      id: "role_guru_mapel",
      name: "guru_mapel",
      description: "Menginput nilai ujian & nilai adab spesifik di kelasnya",
    },
    {
      id: "role_musyrif",
      name: "musyrif",
      description:
        "Menginput aktivitas asrama, prestasi harian, & kebersihan (+poin)",
    },
    {
      id: "role_tim_keamanan",
      name: "tim_keamanan",
      description: "Petugas lapangan. Input pelanggaran tata tertib (-poin)",
    },
    {
      id: "role_kepala_keamanan",
      name: "kepala_keamanan",
      description:
        "Pembuat keputusan. Menangani santri yang poinnya habis/kritis (Sidang)",
    },
    {
      id: "role_wali_santri",
      name: "wali_santri",
      description:
        "View Only. Melihat rapor, grafik poin, dan menerima notifikasi",
    },
  ];

  for (const r of roles) {
    await db.insert(role).values(r).onConflictDoNothing();
  }
  console.log("✅ 6 Roles created");

  // ========================================
  // 2. Create Demo Users for All Roles
  // ========================================
  console.log("\nAssigning roles to demo users...");

  // Daftar demo users yang akan di-assign role
  const demoUsers = [
    {
      email: "admin@simsantri.com",
      roleId: "role_super_admin",
      roleName: "Super Admin",
    },
    {
      email: "guru@simsantri.com",
      roleId: "role_guru_mapel",
      roleName: "Guru Mapel",
    },
    {
      email: "musyrif@simsantri.com",
      roleId: "role_musyrif",
      roleName: "Musyrif",
    },
    {
      email: "keamanan@simsantri.com",
      roleId: "role_tim_keamanan",
      roleName: "Tim Keamanan",
    },
    {
      email: "kepala.keamanan@simsantri.com",
      roleId: "role_kepala_keamanan",
      roleName: "Kepala Keamanan",
    },
    {
      email: "wali@simsantri.com",
      roleId: "role_wali_santri",
      roleName: "Wali Santri",
    },
  ];

  const assignedUsers: string[] = [];
  const missingUsers: string[] = [];

  for (const demoUser of demoUsers) {
    const existingUser = await db
      .select()
      .from(user)
      .where(eq(user.email, demoUser.email))
      .limit(1);

    if (existingUser.length === 0) {
      missingUsers.push(`${demoUser.email} (${demoUser.roleName})`);
    } else {
      await db
        .insert(userRole)
        .values({
          userId: existingUser[0].id,
          roleId: demoUser.roleId,
        })
        .onConflictDoNothing();
      assignedUsers.push(`${demoUser.email} → ${demoUser.roleName}`);
    }
  }

  if (assignedUsers.length > 0) {
    console.log("✅ Roles assigned:");
    assignedUsers.forEach((u) => console.log(`   - ${u}`));
  }

  if (missingUsers.length > 0) {
    console.log("\n⚠️  Users belum terdaftar (Register dulu via /signup):");
    missingUsers.forEach((u) => console.log(`   - ${u}`));
  }

  // ========================================
  // 3. Create Tahun Ajaran Aktif
  // ========================================
  console.log("\nCreating tahun ajaran...");
  await db
    .insert(academicYears)
    .values({
      id: "ta_2024_2025",
      name: "2024/2025",
      status: "aktif",
      startDate: new Date("2024-07-15"),
      endDate: new Date("2025-06-30"),
    })
    .onConflictDoNothing();
  console.log("✅ Tahun Ajaran 2024/2025 created");

  // ========================================
  // 4. Create 3 Asrama
  // ========================================
  console.log("\nCreating asrama...");
  const asramaData = [
    { id: "asrama_1", name: "Asrama Al-Fatih", capacity: 30 },
    { id: "asrama_2", name: "Asrama An-Nur", capacity: 25 },
    { id: "asrama_3", name: "Asrama Al-Hikmah", capacity: 28 },
  ];
  for (const a of asramaData) {
    await db.insert(asrama).values(a).onConflictDoNothing();
  }
  console.log("✅ 3 Asrama created");

  // ========================================
  // 5. Create 5 Mapel
  // ========================================
  console.log("\nCreating mapel...");
  const mapelData = [
    { id: "mapel_1", namaMapel: "Matematika", kkm: 75 },
    { id: "mapel_2", namaMapel: "Bahasa Indonesia", kkm: 75 },
    { id: "mapel_3", namaMapel: "Bahasa Arab", kkm: 70 },
    { id: "mapel_4", namaMapel: "Fiqih", kkm: 75 },
    { id: "mapel_5", namaMapel: "Tahfidz Al-Quran", kkm: 80 },
  ];
  for (const m of mapelData) {
    await db.insert(mapel).values(m).onConflictDoNothing();
  }
  console.log("✅ 5 Mapel created");

  // ========================================
  // 6. Create 10 Poin Master (5 Pelanggaran, 5 Prestasi)
  // ========================================
  console.log("\nCreating poin master...");
  const poinMasterData = [
    // Pelanggaran (bobot negatif)
    {
      id: "poin_1",
      jenis: "pelanggaran" as const,
      nama: "Terlambat masuk kelas",
      bobotPoin: -5,
      kategori: "ringan" as const,
    },
    {
      id: "poin_2",
      jenis: "pelanggaran" as const,
      nama: "Tidak sholat berjamaah",
      bobotPoin: -10,
      kategori: "sedang" as const,
    },
    {
      id: "poin_3",
      jenis: "pelanggaran" as const,
      nama: "Berkelahi dengan teman",
      bobotPoin: -25,
      kategori: "berat" as const,
    },
    {
      id: "poin_4",
      jenis: "pelanggaran" as const,
      nama: "Merokok",
      bobotPoin: -50,
      kategori: "berat" as const,
    },
    {
      id: "poin_5",
      jenis: "pelanggaran" as const,
      nama: "Keluar pondok tanpa izin",
      bobotPoin: -30,
      kategori: "berat" as const,
    },
    // Prestasi (bobot positif)
    {
      id: "poin_6",
      jenis: "prestasi" as const,
      nama: "Sholat tepat waktu 1 minggu",
      bobotPoin: 5,
      kategori: "ringan" as const,
    },
    {
      id: "poin_7",
      jenis: "prestasi" as const,
      nama: "Juara kelas",
      bobotPoin: 15,
      kategori: "sedang" as const,
    },
    {
      id: "poin_8",
      jenis: "prestasi" as const,
      nama: "Hafal 1 juz Al-Quran",
      bobotPoin: 20,
      kategori: "berat" as const,
    },
    {
      id: "poin_9",
      jenis: "prestasi" as const,
      nama: "Menjaga kebersihan asrama",
      bobotPoin: 5,
      kategori: "ringan" as const,
    },
    {
      id: "poin_10",
      jenis: "prestasi" as const,
      nama: "Membantu kegiatan pondok",
      bobotPoin: 10,
      kategori: "sedang" as const,
    },
  ];
  for (const p of poinMasterData) {
    await db.insert(poinMaster).values(p).onConflictDoNothing();
  }
  console.log("✅ 10 Poin Master created (5 pelanggaran, 5 prestasi)");

  // ========================================
  // 7. Create Default Settings
  // ========================================
  console.log("\nCreating default settings...");
  const settingsData = [
    {
      id: "set_1",
      key: "poin_awal_santri",
      value: "100",
      description: "Poin awal setiap santri di awal tahun ajaran",
    },
    {
      id: "set_2",
      key: "bobot_nilai_ujian",
      value: "80",
      description: "Bobot nilai ujian dalam persen",
    },
    {
      id: "set_3",
      key: "bobot_nilai_adab",
      value: "20",
      description: "Bobot nilai adab dalam persen",
    },
    {
      id: "set_4",
      key: "threshold_peringatan_1",
      value: "50",
      description: "Threshold poin untuk peringatan pertama",
    },
    {
      id: "set_5",
      key: "threshold_status_merah",
      value: "0",
      description: "Threshold poin untuk status merah (sidang)",
    },
  ];
  for (const s of settingsData) {
    await db.insert(settings).values(s).onConflictDoNothing();
  }
  console.log("✅ 5 Default Settings created");

  // ========================================
  // Summary
  // ========================================
  console.log("\n🎉 Seed completed!\n");
  console.log("📋 Summary:");
  console.log(
    "   - 6 Roles: super_admin, guru_mapel, musyrif, tim_keamanan, kepala_keamanan, wali_santri"
  );
  console.log("   - 1 Tahun Ajaran: 2024/2025 (Aktif)");
  console.log("   - 3 Asrama");
  console.log("   - 5 Mapel");
  console.log("   - 10 Poin Master (5 pelanggaran, 5 prestasi)");
  console.log("   - 5 Default Settings");
  console.log("\n📧 Demo Users (Register via /signup, lalu run seed lagi):");
  console.log("   - admin@simsantri.com → Super Admin");
  console.log("   - guru@simsantri.com → Guru Mapel");
  console.log("   - musyrif@simsantri.com → Musyrif");
  console.log("   - keamanan@simsantri.com → Tim Keamanan");
  console.log("   - kepala.keamanan@simsantri.com → Kepala Keamanan");
  console.log("   - wali@simsantri.com → Wali Santri");
  console.log("\n🔑 Password: Gunakan password apapun saat register");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });
