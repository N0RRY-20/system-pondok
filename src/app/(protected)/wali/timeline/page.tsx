import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { santri } from "@/db/schema/schema";
import { eq } from "drizzle-orm";
import { getPoinLogBySantri } from "@/actions/kesantrian";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, Award, AlertTriangle } from "lucide-react";

export default async function TimelinePoinPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  // Get santri linked to this wali
  const santriData = await db
    .select()
    .from(santri)
    .where(eq(santri.idWaliSantri, session.user.id))
    .limit(1);

  if (santriData.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Timeline Poin</h1>
          <p className="text-muted-foreground">
            Riwayat perkembangan poin anak Anda
          </p>
        </div>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              Tidak ada santri yang terhubung dengan akun Anda. Silakan hubungi
              admin untuk menghubungkan akun dengan data santri.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const anak = santriData[0];
  const poinLog = await getPoinLogBySantri(anak.id);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Timeline Poin</h1>
        <p className="text-muted-foreground">
          Riwayat perkembangan poin {anak.namaLengkap}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informasi Santri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Nama</p>
              <p className="font-medium">{anak.namaLengkap}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">NIS</p>
              <p className="font-medium">{anak.nis}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Poin Saat Ini</p>
              <p className="text-2xl font-bold">
                {anak.poinKesantrianCurrent < 50 ? (
                  <span className="text-red-500">
                    {anak.poinKesantrianCurrent}
                  </span>
                ) : (
                  <span className="text-green-500">
                    {anak.poinKesantrianCurrent}
                  </span>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Poin</CardTitle>
          <CardDescription>
            Daftar aktivitas yang mempengaruhi poin kesantrian
          </CardDescription>
        </CardHeader>
        <CardContent>
          {poinLog.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              Belum ada riwayat poin
            </p>
          ) : (
            <div className="space-y-4">
              {poinLog.map((log) => (
                <div
                  key={log.id}
                  className={`flex items-start gap-4 p-4 rounded-lg border ${
                    log.poinMaster.jenis === "prestasi"
                      ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/20"
                      : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/20"
                  }`}
                >
                  <div
                    className={`rounded-full p-2 ${
                      log.poinMaster.jenis === "prestasi"
                        ? "bg-green-100 text-green-600 dark:bg-green-900"
                        : "bg-red-100 text-red-600 dark:bg-red-900"
                    }`}
                  >
                    {log.poinMaster.jenis === "prestasi" ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{log.poinMaster.nama}</p>
                      <div className="flex items-center gap-1">
                        {log.poinMaster.jenis === "prestasi" ? (
                          <ArrowUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <ArrowDown className="h-4 w-4 text-red-500" />
                        )}
                        <span
                          className={`font-semibold ${
                            log.poinMaster.jenis === "prestasi"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {log.poinMaster.bobotPoin > 0 ? "+" : ""}
                          {log.poinMaster.bobotPoin}
                        </span>
                      </div>
                    </div>
                    {log.keterangan && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {log.keterangan}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>{formatDate(log.timestamp)}</span>
                      <span>
                        Poin: {log.poinSebelum} → {log.poinSesudah}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {log.poinMaster.kategori}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
