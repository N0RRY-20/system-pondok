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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Save } from "lucide-react";
import { toast } from "sonner";
import {
  getAllKelasAjar,
  getSantriByKelas,
  getNilaiByKelasAjar,
  updateNilaiAdab,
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

type AdabForm = {
  [santriId: string]: number;
};

export default function InputAdabPage() {
  const [kelasAjarList, setKelasAjarList] = useState<KelasAjar[]>([]);
  const [selectedKelasAjar, setSelectedKelasAjar] = useState<string>("");
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [adabForm, setAdabForm] = useState<AdabForm>({});
  const [academicYearId, setAcademicYearId] = useState<string>("");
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
    } catch (error) {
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
      const [santri, existingNilai] = await Promise.all([
        getSantriByKelas(kelas.idClass),
        getNilaiByKelasAjar(id),
      ]);
      setSantriList(santri);

      const formData: AdabForm = {};
      santri.forEach((s) => {
        const existing = existingNilai.find((n) => n.idSantri === s.id);
        formData[s.id] = existing?.nilaiAdabMapel || 100;
      });
      setAdabForm(formData);
    } catch (error) {
      toast.error("Gagal memuat data santri");
    } finally {
      setIsLoading(false);
    }
  }

  function handleAdabChange(santriId: string, value: number[]) {
    setAdabForm((prev) => ({
      ...prev,
      [santriId]: value[0],
    }));
  }

  async function handleSave() {
    if (!selectedKelasAjar || !academicYearId) {
      toast.error("Pilih kelas dan mata pelajaran terlebih dahulu");
      return;
    }

    setIsSaving(true);
    try {
      for (const santriId of Object.keys(adabForm)) {
        await updateNilaiAdab(
          santriId,
          selectedKelasAjar,
          academicYearId,
          adabForm[santriId]
        );
      }
      toast.success("Nilai adab berhasil disimpan");
    } catch (error) {
      toast.error("Gagal menyimpan nilai adab");
    } finally {
      setIsSaving(false);
    }
  }

  const getAdabBadge = (nilai: number) => {
    if (nilai >= 90) return <Badge variant="default">Sangat Baik</Badge>;
    if (nilai >= 75) return <Badge className="bg-blue-500">Baik</Badge>;
    if (nilai >= 60) return <Badge className="bg-yellow-500">Cukup</Badge>;
    return <Badge variant="destructive">Kurang</Badge>;
  };

  const selectedKelas = kelasAjarList.find((k) => k.id === selectedKelasAjar);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Input Nilai Adab</h1>
        <p className="text-muted-foreground">
          Input nilai adab santri per mata pelajaran
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pilih Kelas dan Mata Pelajaran</CardTitle>
          <CardDescription>
            Pilih kelas ajar untuk menginput nilai adab
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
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
            {selectedKelas && (
              <div className="text-sm text-muted-foreground">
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
              <CardTitle>Daftar Nilai Adab Santri</CardTitle>
              <CardDescription>
                Total {santriList.length} santri dalam kelas ini
              </CardDescription>
            </div>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Menyimpan..." : "Simpan Nilai"}
            </Button>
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
                    <TableHead className="w-64">Nilai Adab</TableHead>
                    <TableHead className="w-24">Nilai</TableHead>
                    <TableHead>Predikat</TableHead>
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
                        <Slider
                          value={[adabForm[santri.id] || 100]}
                          onValueChange={(value) =>
                            handleAdabChange(santri.id, value)
                          }
                          min={0}
                          max={100}
                          step={5}
                          className="w-48"
                        />
                      </TableCell>
                      <TableCell className="font-bold">
                        {adabForm[santri.id] || 100}
                      </TableCell>
                      <TableCell>
                        {getAdabBadge(adabForm[santri.id] || 100)}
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
