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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Save, Calendar } from "lucide-react";
import { toast } from "sonner";
import {
  getAllKelasAjar,
  getSantriByKelas,
  bulkCreateAbsensi,
} from "@/actions/akademik";
import { getActiveAcademicYear } from "@/actions/master-data";

type KelasAjar = {
  id: string;
  idClass: string;
  namaMapel: string;
  namaKelas: string;
  level: number;
  namaGuru: string;
};

type Santri = {
  id: string;
  nis: string;
  namaLengkap: string;
};

type StatusAbsensi = "hadir" | "izin" | "sakit" | "alpha";

type AbsensiForm = {
  [santriId: string]: StatusAbsensi;
};

export default function AbsensiPage() {
  const [kelasAjarList, setKelasAjarList] = useState<KelasAjar[]>([]);
  const [selectedKelasAjar, setSelectedKelasAjar] = useState<string>("");
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [absensiForm, setAbsensiForm] = useState<AbsensiForm>({});
  const [academicYearId, setAcademicYearId] = useState<string>("");
  const [tanggal, setTanggal] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [pertemuanKe, setPertemuanKe] = useState("1");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setIsLoading(true);
    try {
      const [kelasAjar, activeYear] = await Promise.all([
        getAllKelasAjar(),
        getActiveAcademicYear(),
      ]);
      setKelasAjarList(kelasAjar);
      if (activeYear) {
        setAcademicYearId(activeYear.id);
      }
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSelectKelasAjar(id: string) {
    setSelectedKelasAjar(id);
    const kelas = kelasAjarList.find((k) => k.id === id);
    if (!kelas) return;

    setIsLoading(true);
    try {
      const santri = await getSantriByKelas(kelas.idClass);
      setSantriList(santri);

      const formData: AbsensiForm = {};
      santri.forEach((s) => {
        formData[s.id] = "hadir";
      });
      setAbsensiForm(formData);
    } catch {
      toast.error("Gagal memuat data santri");
    } finally {
      setIsLoading(false);
    }
  }

  function handleStatusChange(santriId: string, status: StatusAbsensi) {
    setAbsensiForm((prev) => ({
      ...prev,
      [santriId]: status,
    }));
  }

  function setAllStatus(status: StatusAbsensi) {
    const newForm: AbsensiForm = {};
    santriList.forEach((s) => {
      newForm[s.id] = status;
    });
    setAbsensiForm(newForm);
  }

  async function handleSave() {
    if (!selectedKelasAjar || !academicYearId || !tanggal) {
      toast.error("Lengkapi semua data terlebih dahulu");
      return;
    }

    setIsSaving(true);
    try {
      const items = Object.entries(absensiForm).map(([santriId, status]) => ({
        idSantri: santriId,
        idKelasAjar: selectedKelasAjar,
        academicYearId,
        tanggal,
        pertemuanKe: parseInt(pertemuanKe),
        status,
      }));

      await bulkCreateAbsensi(items);
      toast.success("Absensi berhasil disimpan");
    } catch {
      toast.error("Gagal menyimpan absensi");
    } finally {
      setIsSaving(false);
    }
  }

  const getStatusBadge = (status: StatusAbsensi) => {
    switch (status) {
      case "hadir":
        return <Badge variant="default">Hadir</Badge>;
      case "izin":
        return <Badge className="bg-blue-500">Izin</Badge>;
      case "sakit":
        return <Badge className="bg-yellow-500">Sakit</Badge>;
      case "alpha":
        return <Badge variant="destructive">Alpha</Badge>;
    }
  };

  const selectedKelas = kelasAjarList.find((k) => k.id === selectedKelasAjar);

  const statusCounts = {
    hadir: Object.values(absensiForm).filter((s) => s === "hadir").length,
    izin: Object.values(absensiForm).filter((s) => s === "izin").length,
    sakit: Object.values(absensiForm).filter((s) => s === "sakit").length,
    alpha: Object.values(absensiForm).filter((s) => s === "alpha").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Absensi Mata Pelajaran</h1>
        <p className="text-muted-foreground">
          Input absensi santri per pertemuan
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pengaturan Absensi</CardTitle>
          <CardDescription>Pilih kelas, tanggal, dan pertemuan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="grid gap-2">
              <Label>Kelas - Mata Pelajaran</Label>
              <Select
                value={selectedKelasAjar}
                onValueChange={handleSelectKelasAjar}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kelas dan mapel" />
                </SelectTrigger>
                <SelectContent>
                  {kelasAjarList.map((ka) => (
                    <SelectItem key={ka.id} value={ka.id}>
                      Kelas {ka.namaKelas} - {ka.namaMapel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Tanggal</Label>
              <Input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Pertemuan Ke-</Label>
              <Input
                type="number"
                min="1"
                value={pertemuanKe}
                onChange={(e) => setPertemuanKe(e.target.value)}
              />
            </div>
            {selectedKelas && (
              <div className="text-sm text-muted-foreground self-end">
                <p>Guru: {selectedKelas.namaGuru}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedKelasAjar && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Daftar Absensi</CardTitle>
              <CardDescription>
                Total {santriList.length} santri | Hadir: {statusCounts.hadir} |
                Izin: {statusCounts.izin} | Sakit: {statusCounts.sakit} | Alpha:{" "}
                {statusCounts.alpha}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAllStatus("hadir")}
              >
                Semua Hadir
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? "Menyimpan..." : "Simpan Absensi"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Memuat data...</div>
            ) : santriList.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Tidak ada santri di kelas ini
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>NIS</TableHead>
                    <TableHead>Nama Santri</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Pilih Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {santriList.map((santri) => (
                    <TableRow key={santri.id}>
                      <TableCell>{santri.nis}</TableCell>
                      <TableCell className="font-medium">
                        {santri.namaLengkap}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(absensiForm[santri.id] || "hadir")}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {(
                            [
                              "hadir",
                              "izin",
                              "sakit",
                              "alpha",
                            ] as StatusAbsensi[]
                          ).map((status) => (
                            <Button
                              key={status}
                              variant={
                                absensiForm[santri.id] === status
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              onClick={() =>
                                handleStatusChange(santri.id, status)
                              }
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Button>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
