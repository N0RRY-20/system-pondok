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
  getAsramaList,
  createAsrama,
  updateAsrama,
  deleteAsrama,
} from "@/actions/master-data";

type Asrama = {
  id: string;
  name: string;
  capacity: number | null;
  idMusyrif: string | null;
};

export default function AsramaPage() {
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAsrama, setEditingAsrama] = useState<Asrama | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    capacity: "20",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const data = await getAsramaList();
      setAsramaList(data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!formData.name) {
      toast.error("Nama asrama wajib diisi");
      return;
    }

    try {
      if (editingAsrama) {
        await updateAsrama(editingAsrama.id, {
          name: formData.name,
          capacity: parseInt(formData.capacity),
        });
        toast.success("Asrama berhasil diperbarui");
      } else {
        await createAsrama({
          name: formData.name,
          capacity: parseInt(formData.capacity),
        });
        toast.success("Asrama berhasil ditambahkan");
      }
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch {
      toast.error("Gagal menyimpan asrama");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus asrama ini?")) return;
    try {
      await deleteAsrama(id);
      toast.success("Asrama berhasil dihapus");
      loadData();
    } catch {
      toast.error("Gagal menghapus asrama");
    }
  }

  function resetForm() {
    setFormData({ name: "", capacity: "20" });
    setEditingAsrama(null);
  }

  function openEditDialog(asrama: Asrama) {
    setEditingAsrama(asrama);
    setFormData({
      name: asrama.name,
      capacity: asrama.capacity?.toString() || "20",
    });
    setIsDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Data Asrama</h1>
          <p className="text-muted-foreground">
            Kelola data asrama di pondok pesantren
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Asrama
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingAsrama ? "Edit Asrama" : "Tambah Asrama"}
              </DialogTitle>
              <DialogDescription>
                {editingAsrama
                  ? "Perbarui data asrama"
                  : "Tambahkan asrama baru"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nama Asrama</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: Asrama Al-Fatih"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="capacity">Kapasitas</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) =>
                    setFormData({ ...formData, capacity: e.target.value })
                  }
                  placeholder="Jumlah maksimal santri"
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
          <CardTitle>Daftar Asrama</CardTitle>
          <CardDescription>
            Total {asramaList.length} asrama terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Asrama</TableHead>
                <TableHead>Kapasitas</TableHead>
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
              ) : asramaList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8">
                    Belum ada data asrama
                  </TableCell>
                </TableRow>
              ) : (
                asramaList.map((asrama) => (
                  <TableRow key={asrama.id}>
                    <TableCell className="font-medium">{asrama.name}</TableCell>
                    <TableCell>{asrama.capacity || 0} santri</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(asrama)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(asrama.id)}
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
