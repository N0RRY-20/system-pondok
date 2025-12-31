// Daftar Role sesuai PRD
export const ROLES = {
  SUPER_ADMIN: "super_admin",
  GURU_MAPEL: "guru_mapel",
  MUSYRIF: "musyrif",
  TIM_KEAMANAN: "tim_keamanan",
  KEPALA_KEAMANAN: "kepala_keamanan",
  WALI_SANTRI: "wali_santri",
} as const;

export type RoleType = (typeof ROLES)[keyof typeof ROLES];

// Menu akses per role sesuai PRD
export const ROLE_MENUS: Record<RoleType, string[]> = {
  [ROLES.SUPER_ADMIN]: [
    "dashboard",
    "master-data",
    "users",
    "santri",
    "kelas",
    "asrama",
    "mapel",
    "tahun-ajaran",
    "poin-master",
    "akademik",
    "kesantrian",
    "sidang",
    "settings",
  ],
  [ROLES.GURU_MAPEL]: ["dashboard", "input-nilai", "input-adab", "absensi"],
  [ROLES.MUSYRIF]: ["dashboard", "input-prestasi", "santri-asrama"],
  [ROLES.TIM_KEAMANAN]: ["dashboard", "lapor-pelanggaran"],
  [ROLES.KEPALA_KEAMANAN]: ["dashboard", "sidang"],
  [ROLES.WALI_SANTRI]: ["dashboard", "timeline-poin", "rapor", "grafik"],
};

// Label menu dalam Bahasa Indonesia
export const MENU_LABELS: Record<string, string> = {
  dashboard: "Beranda",
  "master-data": "Data Master",
  users: "Pengguna",
  santri: "Data Santri",
  kelas: "Kelas",
  asrama: "Asrama",
  mapel: "Mata Pelajaran",
  "tahun-ajaran": "Tahun Ajaran",
  "poin-master": "Daftar Poin",
  akademik: "Akademik",
  kesantrian: "Kesantrian",
  sidang: "Dashboard Sidang",
  settings: "Pengaturan",
  "input-nilai": "Input Nilai",
  "input-adab": "Input Adab",
  absensi: "Absensi",
  "input-prestasi": "Input Prestasi",
  "santri-asrama": "Santri Asrama",
  "lapor-pelanggaran": "Lapor Pelanggaran",
  "timeline-poin": "Timeline Poin",
  rapor: "Rapor Digital",
  grafik: "Grafik Perkembangan",
};

// Role labels dalam Bahasa Indonesia
export const ROLE_LABELS: Record<RoleType, string> = {
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.GURU_MAPEL]: "Guru Mapel",
  [ROLES.MUSYRIF]: "Musyrif",
  [ROLES.TIM_KEAMANAN]: "Tim Keamanan",
  [ROLES.KEPALA_KEAMANAN]: "Kepala Keamanan",
  [ROLES.WALI_SANTRI]: "Wali Santri",
};

// Check if role has access to menu
export function hasAccess(role: RoleType, menu: string): boolean {
  return ROLE_MENUS[role]?.includes(menu) ?? false;
}
