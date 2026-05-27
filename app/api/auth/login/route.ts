import { startApplicantSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Enter your reference code and password", 422);
  }

  const { referenceCode, password } = parsed.data;
  const submission = await prisma.submission.findUnique({
    where: { referenceCode },
    select: { id: true, passwordHash: true },
  });

  // Generic message so we don't reveal whether a reference code exists.
  const ok =
    submission && (await verifyPassword(password, submission.passwordHash));
  if (!submission || !ok) {
    return jsonError("Invalid reference code or password", 401);
  }

  await startApplicantSession(submission.id);
  return jsonOk({ ok: true });
}
