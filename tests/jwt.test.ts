import { describe, expect, it } from "vitest";

import { signSession, verifySession } from "@/lib/jwt";

const SECRET = "test-secret-please-ignore-0123456789";

describe("session JWT", () => {
  it("round-trips applicant claims", async () => {
    const token = await signSession(
      { role: "applicant", sub: "sub_123" },
      { secret: SECRET },
    );
    const claims = await verifySession(token, { secret: SECRET });
    expect(claims).toEqual({ role: "applicant", sub: "sub_123" });
  });

  it("round-trips admin claims", async () => {
    const token = await signSession(
      { role: "admin", sub: "admin" },
      { secret: SECRET },
    );
    const claims = await verifySession(token, { secret: SECRET });
    expect(claims?.role).toBe("admin");
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signSession(
      { role: "applicant", sub: "sub_123" },
      { secret: SECRET },
    );
    expect(await verifySession(token, { secret: "another-secret" })).toBeNull();
  });

  it("rejects a tampered token", async () => {
    const token = await signSession(
      { role: "applicant", sub: "sub_123" },
      { secret: SECRET },
    );
    const tampered = token.slice(0, -2) + (token.endsWith("a") ? "bb" : "aa");
    expect(await verifySession(tampered, { secret: SECRET })).toBeNull();
  });

  it("rejects an expired token", async () => {
    const past = Math.floor(Date.now() / 1000) - 60;
    const token = await signSession(
      { role: "applicant", sub: "sub_123" },
      { secret: SECRET, expiresIn: past },
    );
    expect(await verifySession(token, { secret: SECRET })).toBeNull();
  });

  it("rejects garbage input", async () => {
    expect(await verifySession("not.a.jwt", { secret: SECRET })).toBeNull();
  });
});
