import { NextResponse } from "next/server";
import { z } from "zod";

/** Small helpers for consistent JSON responses from route handlers. */

export function jsonOk<T extends Record<string, unknown>>(
  data: T,
  status = 200,
): NextResponse {
  return NextResponse.json(data, { status });
}

export function jsonError(
  message: string,
  status = 400,
  fieldErrors?: Record<string, string[] | undefined>,
): NextResponse {
  return NextResponse.json({ error: message, fieldErrors }, { status });
}

/** Turn a ZodError into a flat field-errors map for the client forms. */
export function zodFieldErrors(
  error: z.ZodError,
): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
}

/** Read a required `File` from multipart form data, or return null. */
export function fileFromForm(form: FormData, key: string): File | null {
  const value = form.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

export async function fileToBuffer(file: File): Promise<Buffer> {
  return Buffer.from(await file.arrayBuffer());
}
