import { describe, expect, it } from "vitest";

import {
  generateReferenceCode,
  isValidReferenceCode,
  normalizeReferenceCode,
} from "@/lib/reference";

describe("reference codes", () => {
  it("generates codes in the CE-XXXXXXXX format", () => {
    for (let i = 0; i < 100; i++) {
      const code = generateReferenceCode();
      expect(code).toMatch(/^CE-[A-Z2-9]{8}$/);
      expect(isValidReferenceCode(code)).toBe(true);
    }
  });

  it("never uses ambiguous characters (0,O,1,I)", () => {
    for (let i = 0; i < 100; i++) {
      const body = generateReferenceCode().slice(3);
      expect(body).not.toMatch(/[01OI]/);
    }
  });

  it("produces unique codes across many draws", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i++) seen.add(generateReferenceCode());
    // Collisions over 1000 draws on a 32^8 space should not happen.
    expect(seen.size).toBe(1000);
  });

  it("normalizes user input (trim + uppercase)", () => {
    expect(normalizeReferenceCode("  ce-abcdefgh ")).toBe("CE-ABCDEFGH");
  });

  it("rejects malformed codes", () => {
    expect(isValidReferenceCode("ABC-12345678")).toBe(false);
    expect(isValidReferenceCode("CE-1234")).toBe(false);
    expect(isValidReferenceCode("CE-0OI11111")).toBe(false);
    expect(isValidReferenceCode("")).toBe(false);
  });
});
