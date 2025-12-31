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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  getPoinMasterList,
  createPoinMaster,
  updatePoinMaster,
  deletePoinMaster,
} from "@/actions/master-data";

type PoinMaster = {
  id: string;
  jenis: "pelanggaran" | "prestasi";
  nama: string;
  bobotPoin: number;
  kategori: "ringan" | "sedang" | "berat";
};

export default function PoinMasterPage() {
  const [poinList, setPoinList] = useState<PoinMaster[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPoin, setEditingPoin] = useState<PoinMaster | null>(null);
  const [activeTab, setActiveTab] = useState<"pelanggaran" | "prestasi">(
    "pelanggaran"
  );
  const [formData, setFormData] = useState({
    jenis: "pelanggaran" as "pelanggaran" | "prestasi",
    nama: "",
    bobotPoin: "",
    kategori: "ringan" as "ringan" | "sedang" | "berat",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const data = await getPoinMasterList();
      setPoinList(data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!formData.nama || !formData.bobotPoin) {
      toast.error("Nama dan bobot poin wajib diisi");
      return;
    }

    try {
      const bobotPoin =
        formData.jenis === "pelanggaran"
          ? -Math.abs(parseInt(formData.bobotPoin))
          : Math.abs(parseInt(formData.bobotPoin));

      if (editingPoin) {
        await updatePoinMaster(editingPoin.id, {
          nama: formData.nama,
          bobotPoin,
          kategori: formData.kategori,
        });
        toast.success("Data poin berhasil diperbarui");
      } else {
        await createPoinMaster({
          jenis: formData.jenis,
          nama: formData.nama,
          bobotPoin,
          kategori: formData.kategori,
        });
        toast.success("Data poin berhasil ditambahkan");
      }
      setIsDialogOpen(false);
      resetForm();
      loadData();
    } catch {
      toast.error("Gagal menyimpan data poin");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus data poin ini?")) return;
    try {
      await deletePoinMaster(id);
      toast.success("Data poin berhasil dihapus");
      loadData();
    } catch {
      toast.error("Gagal menghapus data poin");
    }
  }

  function resetForm() {
    setFormData({
      jenis: activeTab,
      nama: "",
      bobotPoin: "",
      kategori: "ringan",
    });
    setEditingPoin(null);
  }

  function openEditDialog(poin: PoinMaster) {
    setEditingPoin(poin);
    setFormData({
      jenis: poin.jenis,
      nama: poin.nama,
      bobotPoin: Math.abs(poin.bobotPoin).toString(),
      kategori: poin.kategori,
    });
    setIsDialogOpen(true);
  }

  function openAddDialog() {
    resetForm();
    setFormData((prev) => ({ ...prev, jenis: activeTab }));
    setIsDialogOpen(true);
  }

  const filteredPoin = poinList.filter((p) => p.jenis === activeTab);

  const getKategoriBadge = (kategori: string) => {
    switch (kategori) {
      case "ringan":
        return <Badge variant="secondary">Ringan</Badge>;
      case "sedang":
        return <Badge className="bg-yellow-500">Sedang</Badge>;
      case "berat":
        return <Badge variant="destructive">Berat</Badge>;
      default:
        return <Badge variant="outline">{kategori}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Daftar Poin</h1>
          <p className="text-muted-foreground">
            Kelola daftar pelanggaran dan prestasi santri
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Poin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingPoin ? "Edit Data Poin" : "Tambah Data Poin"}
              </DialogTitle>
              <DialogDescription>
                {editingPoin
                  ? "Perbarui data poin"
                  : `Tambahkan ${
                      activeTab === "pelanggaran" ? "pelanggaran" : "prestasi"
                    } baru`}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {!editingPoin && (
                <div className="grid gap-2">
                  <Label>Jenis</Label>
                  <Select
                    value={formData.jenis}
                    onValueChange={(value: "pelanggaran" | "prestasi") =>
                      setFormData({ ...formData, jenis: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pelanggaran">Pelanggaran</SelectItem>
                      <SelectItem value="prestasi">Prestasi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="nama">Nama</Label>
                <Input
                  id="nama"
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value })
                  }
                  placeholder={
                    formData.jenis === "pelanggaran"
                      ? "Contoh: Tidak sholat berjamaah"
                      : "Contoh: Juara 1 lomba tahfidz"
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bobotPoin">
                  Bobot Poin{" "}
                  {formData.jenis === "pelanggaran"
                    ? "(pengurangan)"
                    : "(penambahan)"}
                </Label>
                <Input
                  id="bobotPoin"
                  type="number"
                  value={formData.bobotPoin}
                  onChange={(e) =>
                    setFormData({ ...formData, bobotPoin: e.target.value })
                  }
                  placeholder="Jumlah poin"
                />
              </div>
              <div className="grid gap-2">
                <Label>Kategori</Label>
                <Select
                  value={formData.kategori}
                  onValueChange={(value: "ringan" | "sedang" | "berat") =>
                    setFormData({ ...formData, kategori: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ringan">Ringan</SelectItem>
                    <SelectItem value="sedang">Sedang</SelectItem>
                    <SelectItem value="berat">Berat</SelectItem>
                  </SelectContent>
                </Select>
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

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "pelanggaran" | "prestasi")}
      >
        <TabsList>
          <TabsTrigger value="pelanggaran">Pelanggaran</TabsTrigger>
          <TabsTrigger value="prestasi">Prestasi</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <Card>
            <CardHeader>
              <CardTitle>
                Daftar{" "}
                {activeTab === "pelanggaran" ? "Pelanggaran" : "Prestasi"}
              </CardTitle>
              <CardDescription>
                Total {filteredPoin.length} item terdaftar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Bobot Poin</TableHead>
                    <TableHead>Kategori</TableHead>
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
                  ) : filteredPoin.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8">
                        Belum ada data{" "}
                        {activeTab === "pelanggaran"
                          ? "pelanggaran"
                          : "prestasi"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPoin.map((poin) => (
                      <TableRow key={poin.id}>
                        <TableCell className="font-medium">
                          {poin.nama}
                        </TableCell>
                        <TableCell>
                          <span
                            className={
                              poin.bobotPoin < 0
                                ? "text-red-600"
                                : "text-green-600"
                            }
                          >
                            {poin.bobotPoin > 0 ? "+" : ""}
                            {poin.bobotPoin}
                          </span>
                        </TableCell>
                        <TableCell>{getKategoriBadge(poin.kategori)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(poin)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(poin.id)}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
