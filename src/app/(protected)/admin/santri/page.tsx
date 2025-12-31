import { getSantriList, getAsramaList } from "@/actions/master-data";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function SantriPage() {
  const santriList = await getSantriList();
  const asramaList = await getAsramaList();

  const getAsramaName = (id: string | null) => {
    if (!id) return "-";
    return asramaList.find((a) => a.id === id)?.name || "-";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "aktif":
        return <Badge variant="default">Aktif</Badge>;
      case "skorsing":
        return <Badge variant="secondary">Skorsing</Badge>;
      case "do":
        return <Badge variant="destructive">DO</Badge>;
      case "lulus":
        return <Badge variant="outline">Lulus</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPoinBadge = (poin: number) => {
    if (poin <= 0) {
      return <Badge variant="destructive">{poin}</Badge>;
    } else if (poin < 50) {
      return (
        <Badge variant="secondary" className="bg-yellow-500 text-white">
          {poin}
        </Badge>
      );
    }
    return <Badge variant="default">{poin}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Data Santri</h1>
          <p className="text-muted-foreground">
            Kelola data santri di pondok pesantren
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/santri/tambah">
            <Plus className="mr-2 h-4 w-4" />
            Tambah Santri
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Santri</CardTitle>
          <CardDescription>
            Total {santriList.length} santri terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NIS</TableHead>
                <TableHead>Nama Lengkap</TableHead>
                <TableHead>Jenis Kelamin</TableHead>
                <TableHead>Asrama</TableHead>
                <TableHead>Poin</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {santriList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    Belum ada data santri
                  </TableCell>
                </TableRow>
              ) : (
                santriList.map((santri) => (
                  <TableRow key={santri.id}>
                    <TableCell className="font-medium">{santri.nis}</TableCell>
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
                    <TableCell>{getStatusBadge(santri.status)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/santri/${santri.id}`}>Detail</Link>
                      </Button>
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
