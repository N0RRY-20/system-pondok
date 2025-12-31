import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSantriList, getPoinMasterList } from "@/actions/master-data";
import { LaporPelanggaranForm } from "./form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function LaporPelanggaranPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const santriList = await getSantriList("aktif");
  const pelanggaranList = await getPoinMasterList("pelanggaran");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Lapor Pelanggaran</h1>
        <p className="text-muted-foreground">
          Catat pelanggaran santri untuk mengurangi poin kesantrian
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Form Pelanggaran</CardTitle>
          <CardDescription>
            Pilih santri dan jenis pelanggaran yang dilakukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LaporPelanggaranForm
            santriList={santriList}
            pelanggaranList={pelanggaranList}
            petugasId={session?.user.id || ""}
          />
        </CardContent>
      </Card>
    </div>
  );
}
