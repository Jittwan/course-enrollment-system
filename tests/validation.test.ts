import { describe, expect, it } from "vitest";

import { COURSES, EDUCATION_LEVELS } from "@/lib/courses";
import {
  adminLoginSchema,
  enrollmentCreateSchema,
  enrollmentEditSchema,
  loginSchema,
} from "@/lib/validation";

const validEnrollment = {
  fullName: "Somchai Jaidee",
  email: "Somchai@Example.com",
  phone: "081-234-5678",
  course: COURSES[0].id,
  educationLevel: EDUCATION_LEVELS[0].id,
  password: "supersecret",
};

describe("enrollmentCreateSchema", () => {
  it("accepts a valid enrollment and normalizes email + phone", () => {
    const parsed = enrollmentCreateSchema.parse(validEnrollment);
    expect(parsed.email).toBe("somchai@example.com");
    expect(parsed.phone).toBe("0812345678"); // dashes stripped
    expect(parsed.course).toBe(COURSES[0].id);
  });

  it("rejects an invalid email", () => {
    const r = enrollmentCreateSchema.safeParse({
      ...validEnrollment,
      email: "not-an-email",
    });
    expect(r.success).toBe(false);
  });

  it("rejects a short password", () => {
    const r = enrollmentCreateSchema.safeParse({
      ...validEnrollment,
      password: "short",
    });
    expect(r.success).toBe(false);
  });

  it("rejects an unknown course", () => {
    const r = enrollmentCreateSchema.safeParse({
      ...validEnrollment,
      course: "underwater-basket-weaving",
    });
    expect(r.success).toBe(false);
  });

  it("rejects an unknown education level", () => {
    const r = enrollmentCreateSchema.safeParse({
      ...validEnrollment,
      educationLevel: "space-academy",
    });
    expect(r.success).toBe(false);
  });

  it("rejects a too-short name", () => {
    const r = enrollmentCreateSchema.safeParse({
      ...validEnrollment,
      fullName: "A",
    });
    expect(r.success).toBe(false);
  });

  it("rejects a non-numeric phone", () => {
    const r = enrollmentCreateSchema.safeParse({
      ...validEnrollment,
      phone: "call-me-maybe",
    });
    expect(r.success).toBe(false);
  });
});

describe("enrollmentEditSchema", () => {
  it("does not require a password", () => {
    const { password: _password, ...rest } = validEnrollment;
    void _password;
    expect(enrollmentEditSchema.safeParse(rest).success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("uppercases and trims the reference code", () => {
    const parsed = loginSchema.parse({
      referenceCode: " ce-abcdefgh ",
      password: "whatever",
    });
    expect(parsed.referenceCode).toBe("CE-ABCDEFGH");
  });

  it("requires a password", () => {
    const r = loginSchema.safeParse({ referenceCode: "CE-ABCDEFGH", password: "" });
    expect(r.success).toBe(false);
  });
});

describe("adminLoginSchema", () => {
  it("requires both fields", () => {
    expect(adminLoginSchema.safeParse({ username: "", password: "x" }).success).toBe(
      false,
    );
    expect(
      adminLoginSchema.safeParse({ username: "admin", password: "x" }).success,
    ).toBe(true);
  });
});
