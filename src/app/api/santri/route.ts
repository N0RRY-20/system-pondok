import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { createSantri, getSantriList } from "@/actions/master-data";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const santriList = await getSantriList();
    return NextResponse.json({ santriList });
  } catch (error) {
    console.error("Error fetching santri:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { nis, namaLengkap, jenisKelamin, tanggalLahir, alamat } = body;

    if (!nis || !namaLengkap || !jenisKelamin) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 }
      );
    }

    const result = await createSantri({
      nis,
      namaLengkap,
      jenisKelamin,
      tanggalLahir,
      alamat,
    });

    return NextResponse.json({ success: true, id: result.id });
  } catch (error) {
    console.error("Error creating santri:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
