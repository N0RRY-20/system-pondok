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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  getClassesList,
  getAcademicYears,
  createClass,
  updateClass,
  deleteClass,
} from "@/actions/master-data";

type Kelas = {
  id: string;
  name: string;
  level: number;
  academicYearId: string;
  idWaliKelas: string | null;
};

type TahunAjaran = {
  id: string;
  name: string;
  status: "aktif" | "non_aktif";
};

export default function KelasPage() {
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [tahunAjaranList, setTahunAjaranList] = useState<TahunAjaran[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    level: "7",
    academicYearId: "",
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [kelas, tahunAjaran] = await Promise.all([
        getClassesList(),
        getAcademicYears(),
      ]);
      setKelasList(kelas);
      setTahunAjaranList(tahunAjaran);
      if (tahunAjaran.length > 0 && !formData.academicYearId) {
        const aktif = tahunAjaran.find((t) => t.status === "aktif");
        setFormData((prev) => ({
          ...prev,
          academicYearId: aktif?.id || tahunAjaran[0].id,
        }));
      }
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!formData.name || !formData.academicYearId) {
      toast.error("Nama kelas dan tahun ajaran wajib diisi");
      return;
    }

    try {
      if (editingKelas) {
        await updateClass(editingKelas.id, {
          name: formData.name,
          level: parseInt(formData.level),
        });
        toast.success("Kelas berhasil diperbarui");
      } else {
        await createClass({
          name: formData.name,
          level: parseInt(formData.level),
          academicYearId: formData.academicYearId,
        });
        toast.success("Kelas berhasil ditambahkan");
      }
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch {
      toast.error("Gagal menyimpan kelas");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus kelas ini?")) return;
    try {
      await deleteClass(id);
      toast.success("Kelas berhasil dihapus");
      loadData();
    } catch {
      toast.error("Gagal menghapus kelas");
    }
  }

  function resetForm() {
    setFormData({
      name: "",
      level: "7",
      academicYearId:
        tahunAjaranList.find((t) => t.status === "aktif")?.id || "",
    });
    setEditingKelas(null);
  }

  function openEditDialog(kelas: Kelas) {
    setEditingKelas(kelas);
    setFormData({
      name: kelas.name,
      level: kelas.level.toString(),
      academicYearId: kelas.academicYearId,
    });
    setIsDialogOpen(true);
  }

  const getTahunAjaranName = (id: string) => {
    return tahunAjaranList.find((t) => t.id === id)?.name || "-";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Data Kelas</h1>
          <p className="text-muted-foreground">
            Kelola data kelas di pondok pesantren
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Kelas
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingKelas ? "Edit Kelas" : "Tambah Kelas"}
              </DialogTitle>
              <DialogDescription>
                {editingKelas ? "Perbarui data kelas" : "Tambahkan kelas baru"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nama Kelas</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: 7A, 8B"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="level">Tingkat</Label>
                <Select
                  value={formData.level}
                  onValueChange={(value) =>
                    setFormData({ ...formData, level: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tingkat" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Kelas 7</SelectItem>
                    <SelectItem value="8">Kelas 8</SelectItem>
                    <SelectItem value="9">Kelas 9</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {!editingKelas && (
                <div className="grid gap-2">
                  <Label htmlFor="tahunAjaran">Tahun Ajaran</Label>
                  <Select
                    value={formData.academicYearId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, academicYearId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih tahun ajaran" />
                    </SelectTrigger>
                    <SelectContent>
                      {tahunAjaranList.map((ta) => (
                        <SelectItem key={ta.id} value={ta.id}>
                          {ta.name} {ta.status === "aktif" && "(Aktif)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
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
          <CardTitle>Daftar Kelas</CardTitle>
          <CardDescription>
            Total {kelasList.length} kelas terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kelas</TableHead>
                <TableHead>Tingkat</TableHead>
                <TableHead>Tahun Ajaran</TableHead>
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
              ) : kelasList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Belum ada data kelas
                  </TableCell>
                </TableRow>
              ) : (
                kelasList.map((kelas) => (
                  <TableRow key={kelas.id}>
                    <TableCell className="font-medium">{kelas.name}</TableCell>
                    <TableCell>Kelas {kelas.level}</TableCell>
                    <TableCell>
                      {getTahunAjaranName(kelas.academicYearId)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(kelas)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(kelas.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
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
