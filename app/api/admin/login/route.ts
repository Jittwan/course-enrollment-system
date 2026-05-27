import { startAdminSession, verifyAdminCredentials } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { adminLoginSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Enter your username and password", 422);
  }

  const { username, password } = parsed.data;
  if (!verifyAdminCredentials(username, password)) {
    return jsonError("Invalid username or password", 401);
  }

  await startAdminSession(username);
  return jsonOk({ ok: true });
}
