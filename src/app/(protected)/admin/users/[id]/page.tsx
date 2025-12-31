"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ROLE_LABELS, ROLES, type RoleType } from "@/lib/roles";

const ALL_ROLES = [
  { id: ROLES.SUPER_ADMIN, name: "super_admin" },
  { id: ROLES.GURU_MAPEL, name: "guru_mapel" },
  { id: ROLES.MUSYRIF, name: "musyrif" },
  { id: ROLES.TIM_KEAMANAN, name: "tim_keamanan" },
  { id: ROLES.KEPALA_KEAMANAN, name: "kepala_keamanan" },
  { id: ROLES.WALI_SANTRI, name: "wali_santri" },
];

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    roles: string[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [params.id]);

  async function fetchUser() {
    try {
      const res = await fetch(`/api/users/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch {
      // Error fetching user
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRoleToggle(roleName: string, checked: boolean) {
    if (!user) return;

    setIsSaving(true);
    try {
      const endpoint = checked
        ? "/api/users/assign-role"
        : "/api/users/remove-role";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, roleName }),
      });

      if (res.ok) {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                roles: checked
                  ? [...prev.roles, roleName]
                  : prev.roles.filter((r) => r !== roleName),
              }
            : null
        );
        toast.success(
          checked ? "Role berhasil ditambahkan" : "Role berhasil dihapus"
        );
      } else {
        toast.error("Gagal mengubah role");
      }
    } catch {
      toast.error("Gagal mengubah role");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Memuat...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Pengguna tidak ditemukan</p>
        <Button asChild className="mt-4">
          <Link href="/admin/users">Kembali</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/users">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Detail Pengguna</h1>
          <p className="text-muted-foreground">
            Kelola role dan akses pengguna
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informasi Pengguna</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Nama</p>
              <p className="font-medium">{user.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manajemen Role</CardTitle>
          <CardDescription>
            Centang role yang ingin diberikan kepada pengguna ini
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {ALL_ROLES.map((role) => (
              <div
                key={role.id}
                className="flex items-center space-x-3 rounded-lg border p-4"
              >
                <Checkbox
                  id={role.id}
                  checked={user.roles.includes(role.name)}
                  onCheckedChange={(checked) =>
                    handleRoleToggle(role.name, checked as boolean)
                  }
                  disabled={isSaving}
                />
                <div className="flex-1">
                  <label
                    htmlFor={role.id}
                    className="font-medium cursor-pointer"
                  >
                    {ROLE_LABELS[role.name as RoleType] || role.name}
                  </label>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Role Aktif</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {user.roles.length === 0 ? (
              <p className="text-muted-foreground">Belum ada role</p>
            ) : (
              user.roles.map((role) => (
                <Badge key={role} variant="secondary">
                  {ROLE_LABELS[role as RoleType] || role}
                </Badge>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
