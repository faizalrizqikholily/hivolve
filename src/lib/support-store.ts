import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const supportMessageSchema = z.object({
  id: z.string().uuid(),
  message: z.string().trim().min(2).max(280),
  author: z.literal("Anonim"),
  createdAt: z.string().datetime(),
});

export type CommunitySupportMessage = z.infer<typeof supportMessageSchema>;

export function getSupportStore() {
  return getStore("hivolve-support", { region: "ap-southeast-1" });
}

export function isModeratorRequest(request: Request) {
  const expectedToken = process.env.SUPPORT_MODERATION_TOKEN;
  const authorization = request.headers.get("authorization");
  if (!expectedToken || !authorization?.startsWith("Bearer ")) return false;

  const submittedToken = authorization.slice("Bearer ".length);
  const expectedHash = createHash("sha256").update(expectedToken).digest();
  const submittedHash = createHash("sha256").update(submittedToken).digest();
  return timingSafeEqual(expectedHash, submittedHash);
}

export async function listSupportMessages(prefix: "approved/" | "pending/") {
  const store = getSupportStore();
  const keys: string[] = [];

  for await (const page of store.list({ prefix, paginate: true })) {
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
