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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Building2, Users } from "lucide-react";
import { toast } from "sonner";
import { getAsramaList, getSantriList } from "@/actions/master-data";

type Asrama = {
  id: string;
  name: string;
  capacity: number | null;
};

type Santri = {
  id: string;
  nis: string;
  namaLengkap: string;
  jenisKelamin: "laki_laki" | "perempuan";
  idAsrama: string | null;
  poinKesantrianCurrent: number;
  status: "aktif" | "skorsing" | "do" | "lulus";
};

export default function SantriAsramaPage() {
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [selectedAsrama, setSelectedAsrama] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [asrama, santri] = await Promise.all([
        getAsramaList(),
        getSantriList("aktif"),
      ]);
      setAsramaList(asrama);
      setSantriList(santri);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setIsLoading(false);
    }
  }

  const filteredSantri =
    selectedAsrama === "all"
      ? santriList
      : santriList.filter((s) => s.idAsrama === selectedAsrama);

  const getAsramaName = (id: string | null) => {
    if (!id) return "Belum Ditetapkan";
    return asramaList.find((a) => a.id === id)?.name || "-";
  };

  const getPoinBadge = (poin: number) => {
    if (poin >= 80) return <Badge variant="default">{poin}</Badge>;
    if (poin >= 50)
      return <Badge className="bg-yellow-500 text-white">{poin}</Badge>;
    return <Badge variant="destructive">{poin}</Badge>;
  };

  const asramaStats = asramaList.map((asrama) => {
    const count = santriList.filter((s) => s.idAsrama === asrama.id).length;
    return {
      ...asrama,
      jumlahSantri: count,
    };
  });

  const unassignedCount = santriList.filter((s) => !s.idAsrama).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Santri per Asrama</h1>
        <p className="text-muted-foreground">
          Daftar santri berdasarkan asrama
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {asramaStats.map((asrama) => (
          <Card
            key={asrama.id}
            className={`cursor-pointer transition-colors ${
              selectedAsrama === asrama.id ? "border-primary" : ""
            }`}
            onClick={() => setSelectedAsrama(asrama.id)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                {asrama.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">
                    {asrama.jumlahSantri}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  / {asrama.capacity || 0}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
        <Card
          className={`cursor-pointer transition-colors ${
            selectedAsrama === "unassigned" ? "border-primary" : ""
          }`}
          onClick={() => setSelectedAsrama("unassigned")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Belum Ditetapkan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-2xl font-bold">{unassignedCount}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Santri</CardTitle>
              <CardDescription>
                {selectedAsrama === "all"
                  ? `Total ${filteredSantri.length} santri`
                  : selectedAsrama === "unassigned"
                  ? `${unassignedCount} santri belum ditetapkan asrama`
                  : `${filteredSantri.length} santri di ${getAsramaName(
                      selectedAsrama
                    )}`}
              </CardDescription>
            </div>
            <div className="w-48">
              <Select value={selectedAsrama} onValueChange={setSelectedAsrama}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter asrama" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Asrama</SelectItem>
                  <SelectItem value="unassigned">Belum Ditetapkan</SelectItem>
                  {asramaList.map((asrama) => (
                    <SelectItem key={asrama.id} value={asrama.id}>
                      {asrama.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Memuat data...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>NIS</TableHead>
                  <TableHead>Nama Lengkap</TableHead>
                  <TableHead>Jenis Kelamin</TableHead>
                  <TableHead>Asrama</TableHead>
                  <TableHead>Poin Kesantrian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(selectedAsrama === "unassigned"
                  ? santriList.filter((s) => !s.idAsrama)
                  : filteredSantri
                ).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      Tidak ada data santri
                    </TableCell>
                  </TableRow>
                ) : (
                  (selectedAsrama === "unassigned"
                    ? santriList.filter((s) => !s.idAsrama)
                    : filteredSantri
                  ).map((santri) => (
                    <TableRow key={santri.id}>
                      <TableCell className="font-medium">
                        {santri.nis}
                      </TableCell>
                      <TableCell>{santri.namaLengkap}</TableCell>
                      <TableCell>
                        {santri.jenisKelamin === "laki_laki"
                          ? "Laki-laki"
                          : "Perempuan"}
                      </TableCell>
                      <TableCell>{getAsramaName(santri.idAsrama)}</TableCell>
                      <TableCell>
                        {getPoinBadge(santri.poinKesantrianCurrent)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
