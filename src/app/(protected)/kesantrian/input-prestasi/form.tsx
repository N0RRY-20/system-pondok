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
  idPoinMaster: z.string().min(1, "Pilih jenis prestasi"),
  keterangan: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface InputPrestasiFormProps {
  santriList: Array<{
    id: string;
    nis: string;
    namaLengkap: string;
    poinKesantrianCurrent: number;
  }>;
  prestasiList: Array<{
    id: string;
    nama: string;
    bobotPoin: number;
    kategori: string;
  }>;
  petugasId: string;
}

export function InputPrestasiForm({
  santriList,
  prestasiList,
  petugasId,
}: InputPrestasiFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSantri, setSelectedSantri] = useState<string | null>(null);
  const [selectedPrestasi, setSelectedPrestasi] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      idSantri: "",
      idPoinMaster: "",
      keterangan: "",
    },
  });

  const currentSantri = santriList.find((s) => s.id === selectedSantri);
  const currentPrestasi = prestasiList.find((p) => p.id === selectedPrestasi);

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
        `Prestasi berhasil dicatat. Poin saat ini: ${result.poinSesudah}`
      );
      form.reset();
      setSelectedSantri(null);
      setSelectedPrestasi(null);
    } catch {
      toast.error("Gagal mencatat prestasi");
    } finally {
      setIsLoading(false);
    }
  }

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
              <FormLabel>Jenis Prestasi *</FormLabel>
              <Select
                onValueChange={(value) => {
                  field.onChange(value);
                  setSelectedPrestasi(value);
                }}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis prestasi" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {prestasiList.map((prestasi) => (
                    <SelectItem key={prestasi.id} value={prestasi.id}>
                      {prestasi.nama} (+{prestasi.bobotPoin} poin)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentPrestasi && (
                <FormDescription className="flex items-center gap-2">
                  Penambahan:{" "}
                  <span className="font-semibold text-green-500">
                    +{currentPrestasi.bobotPoin} poin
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

        {currentSantri && currentPrestasi && (
          <div className="rounded-lg border p-4 bg-muted/50">
            <p className="text-sm font-medium">Pratinjau:</p>
            <p className="text-sm text-muted-foreground mt-1">
              Poin {currentSantri.namaLengkap} akan berubah dari{" "}
              <span className="font-semibold">
                {currentSantri.poinKesantrianCurrent}
              </span>{" "}
              menjadi{" "}
              <span className="font-semibold text-green-500">
                {currentSantri.poinKesantrianCurrent +
                  currentPrestasi.bobotPoin}
              </span>
            </p>
          </div>
        )}

        <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
          {isLoading ? "Menyimpan..." : "Simpan Prestasi"}
        </Button>
      </form>
    </Form>
  );
}
