import { describe, expect, it } from "vitest";

import { readMetadata, toJsonInput } from "@/lib/metadata";

describe("submission metadata", () => {
  it("reads phone and education level out of the json column", () => {
    const meta = readMetadata({ phone: "0812345678", educationLevel: "bachelor" });
    expect(meta.phone).toBe("0812345678");
    expect(meta.educationLevel).toBe("bachelor");
  });

  it("returns safe defaults for null / wrong-shaped values", () => {
    expect(readMetadata(null)).toEqual({
      phone: "",
      educationLevel: "",
      adminNote: undefined,
      reviewedAt: undefined,
      reviewedBy: undefined,
    });
    expect(readMetadata("garbage").phone).toBe("");
    expect(readMetadata(["a", "b"]).phone).toBe("");
  });

  it("preserves review fields and round-trips through toJsonInput", () => {
    const meta = readMetadata({
      phone: "0812345678",
      educationLevel: "master",
      adminNote: "Looks good",
      reviewedAt: "2026-05-27T00:00:00.000Z",
      reviewedBy: "admin",
    });
    const json = toJsonInput(meta);
    expect(readMetadata(json as Record<string, unknown>)).toEqual(meta);
  });
});
