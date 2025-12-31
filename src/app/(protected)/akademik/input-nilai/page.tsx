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
import { Save } from "lucide-react";
import { toast } from "sonner";
import {
  getAllKelasAjar,
  getSantriByKelas,
  getNilaiByKelasAjar,
  upsertNilai,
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

type NilaiForm = {
  [santriId: string]: {
    nilaiUh: string;
    nilaiUts: string;
    nilaiUas: string;
    nilaiTugas: string;
  };
};

export default function InputNilaiPage() {
  const [kelasAjarList, setKelasAjarList] = useState<KelasAjar[]>([]);
  const [selectedKelasAjar, setSelectedKelasAjar] = useState<string>("");
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [nilaiForm, setNilaiForm] = useState<NilaiForm>({});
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

      const formData: NilaiForm = {};
      santri.forEach((s) => {
        const existing = existingNilai.find((n) => n.idSantri === s.id);
        formData[s.id] = {
          nilaiUh: existing?.nilaiUh?.toString() || "",
          nilaiUts: existing?.nilaiUts?.toString() || "",
          nilaiUas: existing?.nilaiUas?.toString() || "",
          nilaiTugas: existing?.nilaiTugas?.toString() || "",
        };
      });
      setNilaiForm(formData);
    } catch (error) {
      toast.error("Gagal memuat data santri");
    } finally {
      setIsLoading(false);
    }
  }

  function handleNilaiChange(
    santriId: string,
    field: keyof NilaiForm[string],
    value: string
  ) {
    setNilaiForm((prev) => ({
      ...prev,
      [santriId]: {
        ...prev[santriId],
        [field]: value,
      },
    }));
  }

  async function handleSave() {
    if (!selectedKelasAjar || !academicYearId) {
      toast.error("Pilih kelas dan mata pelajaran terlebih dahulu");
      return;
    }

    setIsSaving(true);
    try {
      for (const santriId of Object.keys(nilaiForm)) {
        const nilai = nilaiForm[santriId];
        await upsertNilai({
          idSantri: santriId,
          idKelasAjar: selectedKelasAjar,
          academicYearId,
          nilaiUh: nilai.nilaiUh ? parseFloat(nilai.nilaiUh) : null,
          nilaiUts: nilai.nilaiUts ? parseFloat(nilai.nilaiUts) : null,
          nilaiUas: nilai.nilaiUas ? parseFloat(nilai.nilaiUas) : null,
          nilaiTugas: nilai.nilaiTugas ? parseFloat(nilai.nilaiTugas) : null,
        });
      }
      toast.success("Nilai berhasil disimpan");
    } catch (error) {
      toast.error("Gagal menyimpan nilai");
    } finally {
      setIsSaving(false);
    }
  }

  const selectedKelas = kelasAjarList.find((k) => k.id === selectedKelasAjar);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Input Nilai</h1>
        <p className="text-muted-foreground">
          Input nilai UH, UTS, UAS, dan Tugas per mata pelajaran
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pilih Kelas dan Mata Pelajaran</CardTitle>
          <CardDescription>
            Pilih kelas ajar untuk menginput nilai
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
              <CardTitle>Daftar Nilai Santri</CardTitle>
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
                    <TableHead className="w-24">UH</TableHead>
                    <TableHead className="w-24">UTS</TableHead>
                    <TableHead className="w-24">UAS</TableHead>
                    <TableHead className="w-24">Tugas</TableHead>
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
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={nilaiForm[santri.id]?.nilaiUh || ""}
                          onChange={(e) =>
                            handleNilaiChange(santri.id, "nilaiUh", e.target.value)
                          }
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={nilaiForm[santri.id]?.nilaiUts || ""}
                          onChange={(e) =>
                            handleNilaiChange(santri.id, "nilaiUts", e.target.value)
                          }
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={nilaiForm[santri.id]?.nilaiUas || ""}
                          onChange={(e) =>
                            handleNilaiChange(santri.id, "nilaiUas", e.target.value)
                          }
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={nilaiForm[santri.id]?.nilaiTugas || ""}
                          onChange={(e) =>
                            handleNilaiChange(santri.id, "nilaiTugas", e.target.value)
                          }
                          className="w-20"
                        />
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
