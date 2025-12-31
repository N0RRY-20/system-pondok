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
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import {
  getAcademicYears,
  createAcademicYear,
  setActiveAcademicYear,
} from "@/actions/master-data";

type TahunAjaran = {
  id: string;
  name: string;
  status: "aktif" | "non_aktif";
  startDate: Date | null;
  endDate: Date | null;
};

export default function TahunAjaranPage() {
  const [tahunAjaranList, setTahunAjaranList] = useState<TahunAjaran[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const data = await getAcademicYears();
      setTahunAjaranList(data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!formData.name || !formData.startDate || !formData.endDate) {
      toast.error("Semua field wajib diisi");
      return;
    }

    try {
      await createAcademicYear({
        name: formData.name,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
      });
      toast.success("Tahun ajaran berhasil ditambahkan");
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch {
      toast.error("Gagal menyimpan tahun ajaran");
    }
  }

  async function handleSetActive(id: string) {
    try {
      await setActiveAcademicYear(id);
      toast.success("Tahun ajaran berhasil diaktifkan");
      loadData();
    } catch {
      toast.error("Gagal mengaktifkan tahun ajaran");
    }
  }

  function resetForm() {
    setFormData({ name: "", startDate: "", endDate: "" });
  }

  function formatDate(date: Date | null) {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tahun Ajaran</h1>
          <p className="text-muted-foreground">Kelola tahun ajaran akademik</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Tahun Ajaran
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Tahun Ajaran</DialogTitle>
              <DialogDescription>Tambahkan tahun ajaran baru</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nama Tahun Ajaran</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: 2024/2025"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="startDate">Tanggal Mulai</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">Tanggal Selesai</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmit}>Simpan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Tahun Ajaran</CardTitle>
          <CardDescription>
            Total {tahunAjaranList.length} tahun ajaran terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tahun Ajaran</TableHead>
                <TableHead>Periode</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Memuat data...
                  </TableCell>
                </TableRow>
              ) : tahunAjaranList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Belum ada data tahun ajaran
                  </TableCell>
                </TableRow>
              ) : (
                tahunAjaranList.map((ta) => (
                  <TableRow key={ta.id}>
                    <TableCell className="font-medium">{ta.name}</TableCell>
                    <TableCell>
                      {formatDate(ta.startDate)} - {formatDate(ta.endDate)}
                    </TableCell>
                    <TableCell>
                      {ta.status === "aktif" ? (
                        <Badge variant="default">Aktif</Badge>
                      ) : (
                        <Badge variant="secondary">Non-Aktif</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {ta.status !== "aktif" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSetActive(ta.id)}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Aktifkan
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
