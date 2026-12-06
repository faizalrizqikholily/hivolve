import { getStore } from "@netlify/blobs";
import { z } from "zod";

export const supportMessageSchema = z.object({
  id: z.string().uuid(),
  message: z.string().trim().min(2).max(280),
  author: z.literal("Anonim"),
  createdAt: z.string().datetime(),
});

export type CommunitySupportMessage = z.infer<typeof supportMessageSchema>;

export function getSupportStore() {
  return getStore("hivolve-support", { region: "ap-southeast-1", consistency: "strong" });
}

export async function listSupportMessages() {
  const store = getSupportStore();
  const keys: string[] = [];

  for await (const page of store.list({ prefix: "approved/", paginate: true })) {
    keys.push(...page.blobs.map((blob) => blob.key));
  }

  const messages = await Promise.all(
    keys.map(async (key) => {
      const value: unknown = await store.get(key, { type: "json" });
      return supportMessageSchema.parse(value);
    }),
  );

  return messages.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}
