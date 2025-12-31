import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSantriList, getPoinMasterList } from "@/actions/master-data";
import { InputPrestasiForm } from "./form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function InputPrestasiPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const santriList = await getSantriList("aktif");
  const prestasiList = await getPoinMasterList("prestasi");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Input Prestasi</h1>
        <p className="text-muted-foreground">
          Catat prestasi santri untuk menambah poin kesantrian
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Form Prestasi</CardTitle>
          <CardDescription>
            Pilih santri dan jenis prestasi yang diraih
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InputPrestasiForm
            santriList={santriList}
            prestasiList={prestasiList}
            petugasId={session?.user.id || ""}
          />
        </CardContent>
      </Card>
    </div>
  );
}
