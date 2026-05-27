import { z } from "zod";

import { SubmissionStatus } from "@/app/generated/prisma/enums";
import { getAdminUser } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import { readMetadata, toJsonInput } from "@/lib/metadata";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const statusSchema = z.object({
  status: z.enum([SubmissionStatus.APPROVED, SubmissionStatus.REJECTED]),
  note: z.string().trim().max(500).optional(),
});

export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser();
  if (!admin) {
    return jsonError("Please log in", 401);
  }

  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Choose approve or reject", 422);
  }

  const existing = await prisma.submission.findUnique({ where: { id } });
  if (!existing) {
    return jsonError("Enrollment not found", 404);
  }

  const metadata = readMetadata(existing.metadata);
  const updated = await prisma.submission.update({
    where: { id },
    data: {
      status: parsed.data.status,
      metadata: toJsonInput({
        ...metadata,
        adminNote: parsed.data.note || undefined,
        reviewedAt: new Date().toISOString(),
        reviewedBy: admin,
      }),
    },
    select: { id: true, status: true },
  });

  return jsonOk({ ok: true, status: updated.status });
}
