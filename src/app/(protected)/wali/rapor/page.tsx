"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { FileText, GraduationCap } from "lucide-react";
import { toast } from "sonner";

type NilaiRapor = {
  id: string;
  namaMapel: string;
  kkm: number;
  nilaiUh: number | null;
  nilaiUts: number | null;
  nilaiUas: number | null;
  nilaiTugas: number | null;
  nilaiAdabMapel: number;
  nilaiAkhir: number | null;
  catatanGuru: string | null;
};

export default function RaporPage() {
  const [nilaiList, setNilaiList] = useState<NilaiRapor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      // Simulasi data untuk demo
      // Pada implementasi sebenarnya, data diambil dari API berdasarkan santri yang terkait dengan wali
      const demoData: NilaiRapor[] = [
        {
          id: "1",
          namaMapel: "Matematika",
          kkm: 75,
          nilaiUh: 80,
          nilaiUts: 78,
          nilaiUas: 82,
          nilaiTugas: 85,
          nilaiAdabMapel: 90,
          nilaiAkhir: 81.25,
          catatanGuru: "Rajin dan tekun dalam belajar",
        },
        {
          id: "2",
          namaMapel: "Bahasa Indonesia",
          kkm: 75,
          nilaiUh: 85,
          nilaiUts: 80,
          nilaiUas: 88,
          nilaiTugas: 82,
          nilaiAdabMapel: 95,
          nilaiAkhir: 83.75,
          catatanGuru: "Sangat baik dalam berkomunikasi",
        },
        {
          id: "3",
          namaMapel: "Bahasa Arab",
          kkm: 70,
          nilaiUh: 75,
          nilaiUts: 72,
          nilaiUas: 78,
          nilaiTugas: 80,
          nilaiAdabMapel: 88,
          nilaiAkhir: 76.25,
          catatanGuru: "Perlu lebih rajin dalam hafalan",
        },
        {
          id: "4",
          namaMapel: "Fiqih",
          kkm: 75,
          nilaiUh: 88,
          nilaiUts: 85,
          nilaiUas: 90,
          nilaiTugas: 87,
          nilaiAdabMapel: 92,
          nilaiAkhir: 87.5,
          catatanGuru: "Pemahaman sangat baik",
        },
        {
          id: "5",
          namaMapel: "Tahfidz",
          kkm: 80,
          nilaiUh: 92,
          nilaiUts: 90,
          nilaiUas: 95,
          nilaiTugas: 93,
          nilaiAdabMapel: 98,
          nilaiAkhir: 92.5,
          catatanGuru: "Hafalan sangat lancar, pertahankan!",
        },
      ];
      setNilaiList(demoData);
    } catch (error) {
      toast.error("Gagal memuat data rapor");
    } finally {
      setIsLoading(false);
    }
  }

  const getNilaiBadge = (nilai: number | null, kkm: number) => {
    if (nilai === null) return <Badge variant="outline">-</Badge>;
    if (nilai >= kkm) {
      return <Badge variant="default">{nilai.toFixed(1)}</Badge>;
    }
    return <Badge variant="destructive">{nilai.toFixed(1)}</Badge>;
  };

  const getPredikat = (nilai: number | null) => {
    if (nilai === null) return "-";
    if (nilai >= 90) return "A";
    if (nilai >= 80) return "B";
    if (nilai >= 70) return "C";
    if (nilai >= 60) return "D";
    return "E";
  };

  const averageNilai =
    nilaiList.length > 0
      ? nilaiList.reduce((sum, n) => sum + (n.nilaiAkhir || 0), 0) /
        nilaiList.filter((n) => n.nilaiAkhir !== null).length
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <FileText className="h-8 w-8" />
        <div>
          <h1 className="text-2xl font-bold">Rapor Digital</h1>
          <p className="text-muted-foreground">
            Lihat rapor dan nilai akademik anak Anda
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Rata-rata Nilai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{averageNilai.toFixed(1)}</div>
            <p className="text-sm text-muted-foreground">
              Predikat: {getPredikat(averageNilai)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Jumlah Mata Pelajaran</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{nilaiList.length}</div>
            <p className="text-sm text-muted-foreground">mata pelajaran</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Tuntas KKM</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {
                nilaiList.filter(
                  (n) => n.nilaiAkhir !== null && n.nilaiAkhir >= n.kkm
                ).length
              }
              /{nilaiList.length}
            </div>
            <p className="text-sm text-muted-foreground">mata pelajaran</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Nilai per Mata Pelajaran</CardTitle>
          <CardDescription>
            Tahun Ajaran 2024/2025 - Semester Ganjil
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Memuat data...</div>
          ) : nilaiList.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Belum ada data nilai
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mata Pelajaran</TableHead>
                  <TableHead className="text-center">KKM</TableHead>
                  <TableHead className="text-center">UH</TableHead>
                  <TableHead className="text-center">UTS</TableHead>
                  <TableHead className="text-center">UAS</TableHead>
                  <TableHead className="text-center">Tugas</TableHead>
                  <TableHead className="text-center">Adab</TableHead>
                  <TableHead className="text-center">Nilai Akhir</TableHead>
                  <TableHead className="text-center">Predikat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nilaiList.map((nilai) => (
                  <TableRow key={nilai.id}>
                    <TableCell className="font-medium">
                      {nilai.namaMapel}
                    </TableCell>
                    <TableCell className="text-center">{nilai.kkm}</TableCell>
                    <TableCell className="text-center">
                      {nilai.nilaiUh?.toFixed(0) || "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      {nilai.nilaiUts?.toFixed(0) || "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      {nilai.nilaiUas?.toFixed(0) || "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      {nilai.nilaiTugas?.toFixed(0) || "-"}
                    </TableCell>
                    <TableCell className="text-center">
                      {nilai.nilaiAdabMapel}
                    </TableCell>
                    <TableCell className="text-center">
                      {getNilaiBadge(nilai.nilaiAkhir, nilai.kkm)}
                    </TableCell>
                    <TableCell className="text-center font-bold">
                      {getPredikat(nilai.nilaiAkhir)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Catatan Guru</CardTitle>
          <CardDescription>
            Catatan dan masukan dari guru mata pelajaran
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {nilaiList
              .filter((n) => n.catatanGuru)
              .map((nilai) => (
                <div
                  key={nilai.id}
                  className="border-l-4 border-primary pl-4 py-2"
                >
                  <p className="font-medium">{nilai.namaMapel}</p>
                  <p className="text-sm text-muted-foreground">
                    {nilai.catatanGuru}
                  </p>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
