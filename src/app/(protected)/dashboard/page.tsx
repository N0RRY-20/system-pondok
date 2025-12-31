import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserRoles, getActiveAcademicYear } from "@/actions/master-data";
import { getSantriList } from "@/actions/master-data";
import { getPendingSidang } from "@/actions/sidang";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLE_LABELS, ROLES, type RoleType } from "@/lib/roles";
import {
  Users,
  GraduationCap,
  AlertTriangle,
  Award,
  Calendar,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userRoles = await getUserRoles(session.user.id);
  const activeYear = await getActiveAcademicYear();
  const santriList = await getSantriList("aktif");
  const pendingSidang = await getPendingSidang();

  const santriKritis = santriList.filter((s) => s.poinKesantrianCurrent < 50);

  const roleLabel =
    ROLE_LABELS[userRoles[0] as RoleType] || userRoles[0] || "User";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Selamat Datang, {session.user.name}!
        </h1>
        <p className="text-muted-foreground">
          Login sebagai: {roleLabel}
          {activeYear && ` | Tahun Ajaran: ${activeYear.name}`}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Santri</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{santriList.length}</div>
            <p className="text-xs text-muted-foreground">Santri aktif</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Santri Kritis</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {santriKritis.length}
            </div>
            <p className="text-xs text-muted-foreground">Poin di bawah 50</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Menunggu Sidang
            </CardTitle>
            <Users className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {pendingSidang.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Kasus perlu ditangani
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tahun Ajaran</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {activeYear?.name || "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              {activeYear?.status === "aktif" ? "Aktif" : "Tidak Aktif"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick info based on role */}
      {userRoles.includes(ROLES.SUPER_ADMIN) && (
        <Card>
          <CardHeader>
            <CardTitle>Informasi Admin</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Anda memiliki akses penuh ke semua fitur sistem. Gunakan menu di
              sidebar untuk mengelola data master, memantau santri, dan
              mengkonfigurasi sistem.
            </p>
          </CardContent>
        </Card>
      )}

      {userRoles.includes(ROLES.WALI_SANTRI) && (
        <Card>
          <CardHeader>
            <CardTitle>Monitoring Anak</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Gunakan menu &quot;Timeline Poin&quot; untuk melihat aktivitas
              poin anak Anda, atau &quot;Rapor Digital&quot; untuk melihat nilai
              akademik.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
