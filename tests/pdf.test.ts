import { describe, expect, it } from "vitest";

import { buildConfirmationPdf } from "@/lib/pdf";

const base = {
  appName: "Course Enrollment System",
  referenceCode: "CE-ABCDEFGH",
  statusLabel: "Pending review",
  fullName: "Somchai Jaidee",
  email: "somchai@example.com",
  phone: "0812345678",
  courseLabel: "React & Next.js",
  educationLevelLabel: "Bachelor's Degree",
  submittedAt: new Date("2026-05-27T00:00:00.000Z"),
};

describe("buildConfirmationPdf", () => {
  it("produces a valid PDF without a photo", async () => {
    const pdf = await buildConfirmationPdf({ ...base, photo: null });
    expect(pdf.length).toBeGreaterThan(500);
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });

  it("skips an unembeddable (webp) photo instead of crashing", async () => {
    const pdf = await buildConfirmationPdf({
      ...base,
      photo: { buffer: Buffer.from([0x00, 0x01, 0x02]), mimeType: "image/webp" },
    });
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });

  it("tolerates a corrupt jpeg buffer", async () => {
    const pdf = await buildConfirmationPdf({
      ...base,
      photo: { buffer: Buffer.from([0xff, 0xd8, 0x00]), mimeType: "image/jpeg" },
    });
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
});
