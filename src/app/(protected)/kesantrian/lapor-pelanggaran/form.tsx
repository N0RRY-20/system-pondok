"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { inputPoin } from "@/actions/kesantrian";

const formSchema = z.object({
  idSantri: z.string().min(1, "Pilih santri"),
  idPoinMaster: z.string().min(1, "Pilih jenis pelanggaran"),
  keterangan: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface LaporPelanggaranFormProps {
  santriList: Array<{
    id: string;
    nis: string;
    namaLengkap: string;
    poinKesantrianCurrent: number;
  }>;
  pelanggaranList: Array<{
    id: string;
    nama: string;
    bobotPoin: number;
    kategori: string;
  }>;
  petugasId: string;
}

export function LaporPelanggaranForm({
  santriList,
  pelanggaranList,
  petugasId,
}: LaporPelanggaranFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSantri, setSelectedSantri] = useState<string | null>(null);
  const [selectedPelanggaran, setSelectedPelanggaran] = useState<string | null>(
    null
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      idSantri: "",
      idPoinMaster: "",
      keterangan: "",
    },
  });

  const currentSantri = santriList.find((s) => s.id === selectedSantri);
  const currentPelanggaran = pelanggaranList.find(
    (p) => p.id === selectedPelanggaran
  );

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    try {
      const result = await inputPoin({
        idSantri: values.idSantri,
        idPetugas: petugasId,
        idPoinMaster: values.idPoinMaster,
        keterangan: values.keterangan,
      });

      toast.success(
        `Pelanggaran berhasil dicatat. Poin saat ini: ${result.poinSesudah}`
      );
      form.reset();
      setSelectedSantri(null);
      setSelectedPelanggaran(null);
    } catch {
      toast.error("Gagal mencatat pelanggaran");
    } finally {
      setIsLoading(false);
    }
  }

  const getKategoriBadge = (kategori: string) => {
    switch (kategori) {
      case "ringan":
        return <Badge variant="secondary">Ringan</Badge>;
      case "sedang":
        return (
          <Badge variant="secondary" className="bg-yellow-500 text-white">
            Sedang
          </Badge>
        );
      case "berat":
        return <Badge variant="destructive">Berat</Badge>;
      default:
        return <Badge>{kategori}</Badge>;
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="idSantri"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pilih Santri *</FormLabel>
              <Select
                onValueChange={(value) => {
                  field.onChange(value);
                  setSelectedSantri(value);
                }}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Cari dan pilih santri" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {santriList.map((santri) => (
                    <SelectItem key={santri.id} value={santri.id}>
                      {santri.nis} - {santri.namaLengkap} (Poin:{" "}
                      {santri.poinKesantrianCurrent})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentSantri && (
                <FormDescription>
                  Poin saat ini:{" "}
                  <span className="font-semibold">
                    {currentSantri.poinKesantrianCurrent}
                  </span>
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="idPoinMaster"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Jenis Pelanggaran *</FormLabel>
              <Select
                onValueChange={(value) => {
                  field.onChange(value);
                  setSelectedPelanggaran(value);
                }}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis pelanggaran" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {pelanggaranList.map((pelanggaran) => (
                    <SelectItem key={pelanggaran.id} value={pelanggaran.id}>
                      {pelanggaran.nama} ({pelanggaran.bobotPoin} poin)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentPelanggaran && (
                <FormDescription className="flex items-center gap-2">
                  Kategori: {getKategoriBadge(currentPelanggaran.kategori)} |
                  Pengurangan:{" "}
                  <span className="font-semibold text-red-500">
                    {currentPelanggaran.bobotPoin} poin
                  </span>
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="keterangan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Keterangan</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Keterangan tambahan (opsional)"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {currentSantri && currentPelanggaran && (
          <div className="rounded-lg border p-4 bg-muted/50">
            <p className="text-sm font-medium">Pratinjau:</p>
            <p className="text-sm text-muted-foreground mt-1">
              Poin {currentSantri.namaLengkap} akan berubah dari{" "}
              <span className="font-semibold">
                {currentSantri.poinKesantrianCurrent}
              </span>{" "}
              menjadi{" "}
              <span className="font-semibold text-red-500">
                {Math.max(
                  0,
                  currentSantri.poinKesantrianCurrent +
                    currentPelanggaran.bobotPoin
                )}
              </span>
            </p>
          </div>
        )}

        <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
          {isLoading ? "Menyimpan..." : "Simpan Pelanggaran"}
        </Button>
      </form>
    </Form>
  );
}
