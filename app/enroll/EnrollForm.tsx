"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Alert, Button, Card, Field, Input, Select } from "@/components/ui";
import type { Option } from "@/lib/courses";

type FieldErrors = Record<string, string[] | undefined>;

export function EnrollForm({
  courses,
  educationLevels,
}: {
  courses: Option[];
  educationLevels: Option[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  // Revoke the object URL when the preview changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formRef.current) return;
    setFormError(null);
    setErrors({});

    const fd = new FormData(formRef.current);
    const password = String(fd.get("password") ?? "");
    const confirm = String(fd.get("confirmPassword") ?? "");
    if (password !== confirm) {
      setErrors({ confirmPassword: ["Passwords do not match"] });
      return;
    }
    fd.delete("confirmPassword"); // not part of the API contract

    setSubmitting(true);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error ?? "Something went wrong. Please try again.");
        setErrors(data.fieldErrors ?? {});
        return;
      }
      setReferenceCode(data.referenceCode);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceCode) {
    return (
      <Card>
        <Alert tone="success">Your enrollment has been submitted.</Alert>
        <p className="mt-4 text-sm text-slate-600">
          Save your reference code. You will need it together with your password
          to log in and track your application.
        </p>
        <p className="mt-3 rounded-lg bg-slate-100 px-4 py-3 text-center text-2xl font-bold tracking-widest text-blue-700">
          {referenceCode}
        </p>
        <div className="mt-5 flex gap-3">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to login
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-5">
        {formError ? <Alert tone="error">{formError}</Alert> : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="fullName" error={errors.fullName?.[0]}>
            <Input id="fullName" name="fullName" autoComplete="name" required />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email?.[0]}>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </Field>
          <Field label="Phone" htmlFor="phone" error={errors.phone?.[0]}>
            <Input id="phone" name="phone" inputMode="tel" required />
          </Field>
          <Field label="Course" htmlFor="course" error={errors.course?.[0]}>
            <Select id="course" name="course" defaultValue="" required>
              <option value="" disabled>
                Select a course
              </option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Education level"
            htmlFor="educationLevel"
            error={errors.educationLevel?.[0]}
          >
            <Select id="educationLevel" name="educationLevel" defaultValue="" required>
              <option value="" disabled>
                Select your education level
              </option>
              {educationLevels.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Password"
            htmlFor="password"
            error={errors.password?.[0]}
            hint="At least 8 characters"
          >
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
            />
          </Field>
          <Field
            label="Confirm password"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.[0]}
          >
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field
            label="Profile photo"
            htmlFor="profilePhoto"
            error={errors.profilePhoto?.[0]}
            hint="JPG, PNG or WebP, up to 5 MB"
          >
            <input
              id="profilePhoto"
              name="profilePhoto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPhotoChange}
              required
              className="text-sm"
            />
            {photoPreview ? (
              // Local object URL preview before upload.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreview}
                alt="Profile photo preview"
                className="mt-2 h-28 w-28 rounded-lg border border-slate-200 object-cover"
              />
            ) : null}
          </Field>
          <Field
            label="Payment slip"
            htmlFor="paymentSlip"
            error={errors.paymentSlip?.[0]}
            hint="Image or PDF, up to 10 MB"
          >
            <input
              id="paymentSlip"
              name="paymentSlip"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              required
              className="text-sm"
            />
          </Field>
          <Field
            label="Student ID"
            htmlFor="studentId"
            error={errors.studentId?.[0]}
            hint="Image or PDF, up to 10 MB"
          >
            <input
              id="studentId"
              name="studentId"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              required
              className="text-sm"
            />
          </Field>
        </div>

        <div>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit enrollment"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
