"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

type PoinHistory = {
  id: string;
  tanggal: string;
  jenis: "pelanggaran" | "prestasi";
  nama: string;
  bobotPoin: number;
  poinSebelum: number;
  poinSesudah: number;
};

export default function GrafikPage() {
  const [poinHistory, setPoinHistory] = useState<PoinHistory[]>([]);
  const [currentPoin, setCurrentPoin] = useState(100);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      // Simulasi data untuk demo
      const demoHistory: PoinHistory[] = [
        {
          id: "1",
          tanggal: "2024-12-20",
          jenis: "prestasi",
          nama: "Juara 2 Lomba Tahfidz",
          bobotPoin: 15,
          poinSebelum: 85,
          poinSesudah: 100,
        },
        {
          id: "2",
          tanggal: "2024-12-15",
          jenis: "pelanggaran",
          nama: "Terlambat sholat berjamaah",
          bobotPoin: -5,
          poinSebelum: 90,
          poinSesudah: 85,
        },
        {
          id: "3",
          tanggal: "2024-12-10",
          jenis: "prestasi",
          nama: "Membantu kegiatan pondok",
          bobotPoin: 5,
          poinSebelum: 85,
          poinSesudah: 90,
        },
        {
          id: "4",
          tanggal: "2024-12-05",
          jenis: "pelanggaran",
          nama: "Tidak piket kamar",
          bobotPoin: -5,
          poinSebelum: 90,
          poinSesudah: 85,
        },
        {
          id: "5",
          tanggal: "2024-11-28",
          jenis: "pelanggaran",
          nama: "Keluar asrama tanpa izin",
          bobotPoin: -10,
          poinSebelum: 100,
          poinSesudah: 90,
        },
      ];
      setPoinHistory(demoHistory);
      setCurrentPoin(demoHistory[0]?.poinSesudah || 100);
    } catch (error) {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  const totalPrestasi = poinHistory
    .filter((p) => p.jenis === "prestasi")
    .reduce((sum, p) => sum + p.bobotPoin, 0);

  const totalPelanggaran = Math.abs(
    poinHistory
      .filter((p) => p.jenis === "pelanggaran")
      .reduce((sum, p) => sum + p.bobotPoin, 0)
  );

  const jumlahPrestasi = poinHistory.filter((p) => p.jenis === "prestasi").length;
  const jumlahPelanggaran = poinHistory.filter(
    (p) => p.jenis === "pelanggaran"
  ).length;

  const getPoinStatus = (poin: number) => {
    if (poin >= 80) return { label: "Sangat Baik", color: "bg-green-500" };
    if (poin >= 60) return { label: "Baik", color: "bg-blue-500" };
    if (poin >= 40) return { label: "Cukup", color: "bg-yellow-500" };
    return { label: "Perlu Perhatian", color: "bg-red-500" };
  };

  const status = getPoinStatus(currentPoin);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Simple bar chart using divs
  const maxPoin = Math.max(...poinHistory.map((p) => p.poinSesudah), 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <BarChart3 className="h-8 w-8" />
        <div>
          <h1 className="text-2xl font-bold">Grafik Perkembangan Poin</h1>
          <p className="text-muted-foreground">
            Pantau perkembangan poin kesantrian anak Anda
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Poin Saat Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold">{currentPoin}</div>
              <Badge className={status.color}>{status.label}</Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Award className="h-4 w-4 text-green-500" />
              Total Prestasi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              +{totalPrestasi}
            </div>
            <p className="text-sm text-muted-foreground">
              {jumlahPrestasi} prestasi
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Total Pelanggaran
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              -{totalPelanggaran}
            </div>
            <p className="text-sm text-muted-foreground">
              {jumlahPelanggaran} pelanggaran
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Tren</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {totalPrestasi > totalPelanggaran ? (
                <>
                  <TrendingUp className="h-8 w-8 text-green-500" />
                  <span className="text-green-600 font-medium">Naik</span>
                </>
              ) : totalPrestasi < totalPelanggaran ? (
                <>
                  <TrendingDown className="h-8 w-8 text-red-500" />
                  <span className="text-red-600 font-medium">Turun</span>
                </>
              ) : (
                <>
                  <Minus className="h-8 w-8 text-yellow-500" />
                  <span className="text-yellow-600 font-medium">Stabil</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Grafik Perkembangan Poin</CardTitle>
          <CardDescription>Visualisasi perubahan poin dari waktu ke waktu</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Memuat data...</div>
          ) : poinHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Belum ada data riwayat poin
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-end gap-2 h-48">
                {[...poinHistory].reverse().map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <span className="text-xs font-medium">{item.poinSesudah}</span>
                    <div
                      className={`w-full rounded-t transition-all ${
                        item.jenis === "prestasi" ? "bg-green-500" : "bg-red-400"
                      }`}
                      style={{
                        height: `${(item.poinSesudah / maxPoin) * 100}%`,
                        minHeight: "20px",
                      }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.tanggal).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-green-500" />
                  <span>Setelah Prestasi</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-red-400" />
                  <span>Setelah Pelanggaran</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Poin</CardTitle>
          <CardDescription>Detail perubahan poin kesantrian</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Memuat data...</div>
          ) : poinHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Belum ada riwayat poin
            </div>
          ) : (
            <div className="space-y-4">
              {poinHistory.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    item.jenis === "prestasi"
                      ? "border-green-200 bg-green-50"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {item.jenis === "prestasi" ? (
                      <Award className="h-8 w-8 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-8 w-8 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium">{item.nama}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(item.tanggal)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-bold ${
                        item.bobotPoin > 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {item.bobotPoin > 0 ? "+" : ""}
                      {item.bobotPoin}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.poinSebelum} → {item.poinSesudah}
                    </p>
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
