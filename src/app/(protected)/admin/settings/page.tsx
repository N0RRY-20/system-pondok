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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Settings } from "lucide-react";
import { toast } from "sonner";
import { getSettings, updateSetting } from "@/actions/master-data";

type Setting = {
  id: string;
  key: string;
  value: string;
  description: string | null;
};

export default function SettingsPage() {
  const [settingsList, setSettingsList] = useState<Setting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null);
  const [formValue, setFormValue] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const data = await getSettings();
      setSettingsList(data);
    } catch {
      toast.error("Gagal memuat pengaturan");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!editingSetting) return;

    try {
      await updateSetting(editingSetting.key, formValue);
      toast.success("Pengaturan berhasil diperbarui");
      setIsDialogOpen(false);
      setEditingSetting(null);
      loadData();
    } catch {
      toast.error("Gagal menyimpan pengaturan");
    }
  }

  function openEditDialog(setting: Setting) {
    setEditingSetting(setting);
    setFormValue(setting.value);
    setIsDialogOpen(true);
  }

  const formatKey = (key: string) => {
    return key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Settings className="h-8 w-8" />
        <div>
          <h1 className="text-2xl font-bold">Pengaturan Sistem</h1>
          <p className="text-muted-foreground">Konfigurasi umum sistem</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Konfigurasi</CardTitle>
          <CardDescription>
            Pengaturan yang berlaku untuk seluruh sistem
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Memuat pengaturan...
            </div>
          ) : settingsList.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Belum ada pengaturan yang dikonfigurasi
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pengaturan</TableHead>
                  <TableHead>Nilai</TableHead>
                  <TableHead>Deskripsi</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settingsList.map((setting) => (
                  <TableRow key={setting.id}>
                    <TableCell className="font-medium">
                      {formatKey(setting.key)}
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-sm">
                        {setting.value}
                      </code>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {setting.description || "-"}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(setting)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Pengaturan</DialogTitle>
            <DialogDescription>
              {editingSetting && formatKey(editingSetting.key)}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {editingSetting?.description && (
              <p className="text-sm text-muted-foreground">
                {editingSetting.description}
              </p>
            )}
            <div className="grid gap-2">
              <Label htmlFor="value">Nilai</Label>
              {formValue.length > 50 ? (
                <Textarea
                  id="value"
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  rows={4}
                />
              ) : (
                <Input
                  id="value"
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                />
              )}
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
  );
}
