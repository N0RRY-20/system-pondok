import { getPendingSidang, getSidangList } from "@/actions/sidang";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

export default async function SidangPage() {
  const pendingSidang = await getPendingSidang();
  const allSidang = await getSidangList();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "menunggu_sidang":
        return <Badge variant="destructive">Menunggu Sidang</Badge>;
      case "dalam_pembinaan":
        return (
          <Badge variant="secondary" className="bg-yellow-500 text-white">
            Dalam Pembinaan
          </Badge>
        );
      case "selesai":
        return <Badge variant="default">Selesai</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Sidang</h1>
        <p className="text-muted-foreground">
          Kelola kasus santri yang memerlukan penanganan
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Menunggu Sidang
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {pendingSidang.filter((s) => s.status === "menunggu_sidang").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Dalam Pembinaan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">
              {pendingSidang.filter((s) => s.status === "dalam_pembinaan").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Kasus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allSidang.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Perlu Ditangani</TabsTrigger>
          <TabsTrigger value="all">Semua Kasus</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Kasus Perlu Ditangani</CardTitle>
              <CardDescription>
                Santri dengan status menunggu sidang atau dalam pembinaan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>NIS</TableHead>
                    <TableHead>Nama Santri</TableHead>
                    <TableHead>Poin Saat Ini</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal Masuk</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingSidang.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Tidak ada kasus yang perlu ditangani
                      </TableCell>
                    </TableRow>
                  ) : (
                    pendingSidang.map((kasus) => (
                      <TableRow key={kasus.id}>
                        <TableCell className="font-medium">
                          {kasus.santri.nis}
                        </TableCell>
                        <TableCell>{kasus.santri.namaLengkap}</TableCell>
                        <TableCell>
                          <Badge variant="destructive">
                            {kasus.santri.poinKesantrianCurrent}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(kasus.status)}</TableCell>
                        <TableCell>
                          {formatDate(kasus.createdAt?.toString() || null)}
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/kesantrian/sidang/${kasus.id}`}>
                              Proses
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>Semua Kasus</CardTitle>
              <CardDescription>
                Riwayat semua kasus sidang tahun ajaran ini
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>NIS</TableHead>
                    <TableHead>Nama Santri</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal Sidang</TableHead>
                    <TableHead>Keputusan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allSidang.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        Belum ada data sidang
                      </TableCell>
                    </TableRow>
                  ) : (
                    allSidang.map((kasus) => (
                      <TableRow key={kasus.id}>
                        <TableCell className="font-medium">
                          {kasus.santri.nis}
                        </TableCell>
                        <TableCell>{kasus.santri.namaLengkap}</TableCell>
                        <TableCell>{getStatusBadge(kasus.status)}</TableCell>
                        <TableCell>
                          {formatDate(kasus.tanggalSidang)}
                        </TableCell>
                        <TableCell>
                          {kasus.aksi ? (
                            <Badge variant="outline">
                              {kasus.aksi === "reset_poin"
                                ? `Reset ke ${kasus.poinResetKe}`
                                : kasus.aksi === "skorsing"
                                ? `Skorsing ${kasus.durasiSkorsingHari} hari`
                                : "DO"}
                            </Badge>
                          ) : (
                            "-"
                          )}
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
