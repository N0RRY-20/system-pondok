"use client";

import {
  Home,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  Calendar,
  Award,
  Settings,
  FileText,
  AlertTriangle,
  Shield,
  BarChart3,
  ClipboardList,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { ROLES, type RoleType, ROLE_LABELS } from "@/lib/roles";
import { LogoutButton } from "./logout-button";

interface AppSidebarProps {
  userRoles: string[];
  userName?: string;
  userEmail?: string;
}

type MenuItem = {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: RoleType[];
};

const menuItems: MenuItem[] = [
  {
    title: "Beranda",
    url: "/dashboard",
    icon: Home,
    roles: [
      ROLES.SUPER_ADMIN,
      ROLES.GURU_MAPEL,
      ROLES.MUSYRIF,
      ROLES.TIM_KEAMANAN,
      ROLES.KEPALA_KEAMANAN,
      ROLES.WALI_SANTRI,
    ],
  },
];

const masterDataItems: MenuItem[] = [
  {
    title: "Pengguna",
    url: "/admin/users",
    icon: Users,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    title: "Data Santri",
    url: "/admin/santri",
    icon: GraduationCap,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    title: "Kelas",
    url: "/admin/kelas",
    icon: Building2,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    title: "Asrama",
    url: "/admin/asrama",
    icon: Building2,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    title: "Mata Pelajaran",
    url: "/admin/mapel",
    icon: BookOpen,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    title: "Tahun Ajaran",
    url: "/admin/tahun-ajaran",
    icon: Calendar,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    title: "Daftar Poin",
    url: "/admin/poin-master",
    icon: Award,
    roles: [ROLES.SUPER_ADMIN],
  },
];

const akademikItems: MenuItem[] = [
  {
    title: "Input Nilai",
    url: "/akademik/input-nilai",
    icon: FileText,
    roles: [ROLES.SUPER_ADMIN, ROLES.GURU_MAPEL],
  },
  {
    title: "Input Adab",
    url: "/akademik/input-adab",
    icon: UserCheck,
    roles: [ROLES.SUPER_ADMIN, ROLES.GURU_MAPEL],
  },
  {
    title: "Absensi",
    url: "/akademik/absensi",
    icon: ClipboardList,
    roles: [ROLES.SUPER_ADMIN, ROLES.GURU_MAPEL],
  },
];

const kesantrianItems: MenuItem[] = [
  {
    title: "Input Prestasi",
    url: "/kesantrian/input-prestasi",
    icon: Award,
    roles: [ROLES.SUPER_ADMIN, ROLES.MUSYRIF],
  },
  {
    title: "Santri Asrama",
    url: "/kesantrian/santri-asrama",
    icon: Building2,
    roles: [ROLES.SUPER_ADMIN, ROLES.MUSYRIF],
  },
  {
    title: "Lapor Pelanggaran",
    url: "/kesantrian/lapor-pelanggaran",
    icon: AlertTriangle,
    roles: [ROLES.SUPER_ADMIN, ROLES.TIM_KEAMANAN],
  },
  {
    title: "Dashboard Sidang",
    url: "/kesantrian/sidang",
    icon: Shield,
    roles: [ROLES.SUPER_ADMIN, ROLES.KEPALA_KEAMANAN],
  },
];

const waliSantriItems: MenuItem[] = [
  {
    title: "Timeline Poin",
    url: "/wali/timeline",
    icon: ClipboardList,
    roles: [ROLES.WALI_SANTRI],
  },
  {
    title: "Rapor Digital",
    url: "/wali/rapor",
    icon: FileText,
    roles: [ROLES.WALI_SANTRI],
  },
  {
    title: "Grafik Perkembangan",
    url: "/wali/grafik",
    icon: BarChart3,
    roles: [ROLES.WALI_SANTRI],
  },
];

const settingsItems: MenuItem[] = [
  {
    title: "Pengaturan",
    url: "/admin/settings",
    icon: Settings,
    roles: [ROLES.SUPER_ADMIN],
  },
];

function filterMenuByRole(items: MenuItem[], userRoles: string[]) {
  return items.filter((item) =>
    item.roles.some((role) => userRoles.includes(role))
  );
}

export function AppSidebar({ userRoles, userName }: AppSidebarProps) {
  const pathname = usePathname();

  const filteredMenu = filterMenuByRole(menuItems, userRoles);
  const filteredMasterData = filterMenuByRole(masterDataItems, userRoles);
  const filteredAkademik = filterMenuByRole(akademikItems, userRoles);
  const filteredKesantrian = filterMenuByRole(kesantrianItems, userRoles);
  const filteredWaliSantri = filterMenuByRole(waliSantriItems, userRoles);
  const filteredSettings = filterMenuByRole(settingsItems, userRoles);

  const roleLabel =
    ROLE_LABELS[userRoles[0] as RoleType] || userRoles[0] || "User";

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex flex-col">
          <span className="text-lg font-bold">SIM-SANTRI</span>
          <span className="text-xs text-muted-foreground">
            Sistem Informasi Monitoring Santri
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {/* Menu Utama */}
        {filteredMenu.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredMenu.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Master Data */}
        {filteredMasterData.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Data Master</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredMasterData.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Akademik */}
        {filteredAkademik.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Akademik</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredAkademik.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Kesantrian */}
        {filteredKesantrian.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Kesantrian</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredKesantrian.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Wali Santri */}
        {filteredWaliSantri.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Monitoring Anak</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredWaliSantri.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Settings */}
        {filteredSettings.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Sistem</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredSettings.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col">
            <span className="text-sm font-medium">{userName || "User"}</span>
            <span className="text-xs text-muted-foreground">{roleLabel}</span>
          </div>
          <LogoutButton />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
