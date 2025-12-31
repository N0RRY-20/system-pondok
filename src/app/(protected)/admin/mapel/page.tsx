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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  getMapelList,
  createMapel,
  updateMapel,
  deleteMapel,
} from "@/actions/master-data";

type Mapel = {
  id: string;
  namaMapel: string;
  kkm: number;
};

export default function MapelPage() {
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMapel, setEditingMapel] = useState<Mapel | null>(null);
  const [formData, setFormData] = useState({
    namaMapel: "",
    kkm: "75",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const data = await getMapelList();
      setMapelList(data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!formData.namaMapel) {
      toast.error("Nama mata pelajaran wajib diisi");
      return;
    }

    try {
      if (editingMapel) {
        await updateMapel(editingMapel.id, {
          namaMapel: formData.namaMapel,
          kkm: parseInt(formData.kkm),
        });
        toast.success("Mata pelajaran berhasil diperbarui");
      } else {
        await createMapel({
          namaMapel: formData.namaMapel,
          kkm: parseInt(formData.kkm),
        });
        toast.success("Mata pelajaran berhasil ditambahkan");
      }
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch {
      toast.error("Gagal menyimpan mata pelajaran");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus mata pelajaran ini?")) return;
    try {
      await deleteMapel(id);
      toast.success("Mata pelajaran berhasil dihapus");
      loadData();
    } catch {
      toast.error("Gagal menghapus mata pelajaran");
    }
  }

  function resetForm() {
    setFormData({ namaMapel: "", kkm: "75" });
    setEditingMapel(null);
  }

  function openEditDialog(mapel: Mapel) {
    setEditingMapel(mapel);
    setFormData({
      namaMapel: mapel.namaMapel,
      kkm: mapel.kkm.toString(),
    });
    setIsDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mata Pelajaran</h1>
          <p className="text-muted-foreground">Kelola data mata pelajaran</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Mapel
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingMapel ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}
              </DialogTitle>
              <DialogDescription>
                {editingMapel
                  ? "Perbarui data mata pelajaran"
                  : "Tambahkan mata pelajaran baru"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="namaMapel">Nama Mata Pelajaran</Label>
                <Input
                  id="namaMapel"
                  value={formData.namaMapel}
                  onChange={(e) =>
                    setFormData({ ...formData, namaMapel: e.target.value })
                  }
                  placeholder="Contoh: Matematika"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="kkm">KKM (Kriteria Ketuntasan Minimal)</Label>
                <Input
                  id="kkm"
                  type="number"
                  value={formData.kkm}
                  onChange={(e) =>
                    setFormData({ ...formData, kkm: e.target.value })
                  }
                  placeholder="Nilai KKM"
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
          <CardTitle>Daftar Mata Pelajaran</CardTitle>
          <CardDescription>
            Total {mapelList.length} mata pelajaran terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Mata Pelajaran</TableHead>
                <TableHead>KKM</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8">
                    Memuat data...
                  </TableCell>
                </TableRow>
              ) : mapelList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8">
                    Belum ada data mata pelajaran
                  </TableCell>
                </TableRow>
              ) : (
                mapelList.map((mapel) => (
                  <TableRow key={mapel.id}>
                    <TableCell className="font-medium">
                      {mapel.namaMapel}
                    </TableCell>
                    <TableCell>{mapel.kkm}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(mapel)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(mapel.id)}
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
