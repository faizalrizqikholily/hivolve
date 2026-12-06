import { NextResponse } from "next/server";
import { z } from "zod";
import type { Store } from "@netlify/blobs";
import { getSupportStore, isModeratorRequest, listSupportMessages } from "../../../../lib/support-store";

const moderationSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
});

export async function GET(request: Request) {
  if (!isModeratorRequest(request)) {
    return NextResponse.json({ error: "Akses moderasi tidak diizinkan." }, { status: 401 });
  }

  try {
    const messages = await listSupportMessages("pending/");
    return NextResponse.json({ messages }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to read pending support messages.", error);
    return NextResponse.json({ error: "Antrean moderasi belum dapat dimuat." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!isModeratorRequest(request)) {
    return NextResponse.json({ error: "Akses moderasi tidak diizinkan." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = moderationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Tindakan moderasi tidak valid." }, { status: 400 });
  }

  let store: Store;
  let value: unknown;
  try {
    store = getSupportStore();
    value = await store.get(`pending/${parsed.data.id}`, { type: "json" });
  } catch (error) {
    console.error("Unable to retrieve a pending support message.", error);
    return NextResponse.json({ error: "Pesan belum dapat diperbarui." }, { status: 503 });
  }

  if (value === null) {
    return NextResponse.json({ error: "Pesan tidak ditemukan atau sudah dimoderasi." }, { status: 404 });
  }

  const message = z.object({
    id: z.string().uuid(),
    message: z.string().trim().min(2).max(280),
    author: z.literal("Anonim"),
    createdAt: z.string().datetime(),
  }).safeParse(value);
  if (!message.success || message.data.id !== parsed.data.id) {
    console.error("Stored support message has an invalid shape.", { messageId: parsed.data.id });
    return NextResponse.json({ error: "Data pesan tidak valid." }, { status: 500 });
  }

  try {
    if (parsed.data.action === "approve") {
      await store.setJSON(`approved/${message.data.id}`, message.data, { onlyIfNew: true });
    }

    await store.delete(`pending/${parsed.data.id}`);
    return NextResponse.json({ updated: true });
  } catch (error) {
    console.error("Unable to update a support message.", error);
    return NextResponse.json({ error: "Pesan belum dapat diperbarui." }, { status: 503 });
  }
}
