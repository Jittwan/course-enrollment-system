import { z } from "zod";

import { COURSE_IDS, EDUCATION_LEVEL_IDS } from "@/lib/courses";
import { normalizeReferenceCode } from "@/lib/reference";

/**
 * Zod schemas for every form in the system. These run on the server (API route
 * handlers) and define the shapes the client forms submit. File uploads are
 * validated separately in lib/upload.ts because they are not JSON-friendly.
 */

const fullName = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(100, "Name is too long");

const email = z.preprocess(
  (v) => (typeof v === "string" ? v.trim().toLowerCase() : v),
  z.email("Enter a valid email address"),
);

const phone = z
  .string()
  .trim()
  .min(9, "Phone number is too short")
  .max(20, "Phone number is too long")
  .regex(/^[+\d][\d\s-]*$/, "Enter a valid phone number")
  .transform((v) => v.replace(/[\s-]/g, ""));

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password is too long");

const course = z.enum(COURSE_IDS, { error: "Please choose a course" });
const educationLevel = z.enum(EDUCATION_LEVEL_IDS, {
  error: "Please choose your education level",
});

/** New enrollment (form fields only; files handled separately). */
export const enrollmentCreateSchema = z.object({
  fullName,
  email,
  phone,
  course,
  educationLevel,
  password,
});
export type EnrollmentCreateInput = z.infer<typeof enrollmentCreateSchema>;

/** Editing personal data after enrollment (no password / no files here). */
export const enrollmentEditSchema = z.object({
  fullName,
  email,
  phone,
  course,
  educationLevel,
});
export type EnrollmentEditInput = z.infer<typeof enrollmentEditSchema>;

/** Applicant login with reference code + password. */
export const loginSchema = z.object({
  referenceCode: z
    .string()
    .min(1, "Enter your reference code")
    .transform(normalizeReferenceCode),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

/** Admin login with username + password from .env. */
export const adminLoginSchema = z.object({
  username: z.string().min(1, "Enter your username"),
  password: z.string().min(1, "Enter your password"),
});
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
