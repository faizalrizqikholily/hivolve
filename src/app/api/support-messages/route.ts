import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupportStore, listSupportMessages, supportMessageSchema } from "../../../lib/support-store";

const submissionSchema = z.object({
  message: z.string().trim().min(2).max(280),
  consent: z.literal(true),
});

const privateInformationPattern = /(?:\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b(?:\+?62|0)8\d{7,12}\b|https?:\/\/\S+)/i;

export async function GET() {
  try {
    const messages = await listSupportMessages("approved/");
    return NextResponse.json({ messages }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to read public support messages.", error);
    return NextResponse.json({ error: "Pesan dukungan belum dapat dimuat. Coba lagi nanti." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Pesan wajib diisi (2–280 karakter) dan persetujuan harus dicentang." }, { status: 400 });
  }

  if (privateInformationPattern.test(parsed.data.message)) {
    return NextResponse.json({
      error: "Demi privasi, pesan tidak boleh memuat email, nomor telepon, atau tautan.",
    }, { status: 400 });
  }

  const message = supportMessageSchema.parse({
    id: crypto.randomUUID(),
    message: parsed.data.message,
    author: "Anonim",
    createdAt: new Date().toISOString(),
  });

  try {
    await getSupportStore().setJSON(`pending/${message.id}`, message, { onlyIfNew: true });
    return NextResponse.json({ submitted: true, message: "Pesan terkirim dan menunggu moderasi." }, { status: 201 });
  } catch (error) {
    console.error("Unable to store a pending support message.", error);
    return NextResponse.json({ error: "Pesan belum dapat disimpan. Coba lagi nanti." }, { status: 503 });
  }
}
