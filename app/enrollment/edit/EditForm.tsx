"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Alert, Button, ButtonLink, Field, Input, Select } from "@/components/ui";
import type { Option } from "@/lib/courses";

type FieldErrors = Record<string, string[] | undefined>;

export interface EditInitial {
  fullName: string;
  email: string;
  phone: string;
  course: string;
  educationLevel: string;
}

export function EditForm({
  initial,
  courses,
  educationLevels,
  currentPhotoUrl,
  documentNames,
}: {
  initial: EditInitial;
  courses: Option[];
  educationLevels: Option[];
  currentPhotoUrl: string | null;
  documentNames: { paymentSlip?: string; studentId?: string };
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [newPhotoPreview, setNewPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (newPhotoPreview) URL.revokeObjectURL(newPhotoPreview);
    };
  }, [newPhotoPreview]);

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setNewPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formRef.current) return;
    setFormError(null);
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/enrollments/me", {
        method: "PATCH",
        body: new FormData(formRef.current),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error ?? "Could not save your changes.");
        setErrors(data.fieldErrors ?? {});
        return;
      }
      router.push("/enrollment");
      router.refresh();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const previewSrc = newPhotoPreview ?? currentPhotoUrl;

  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-5">
      {formError ? <Alert tone="error">{formError}</Alert> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="fullName" error={errors.fullName?.[0]}>
          <Input id="fullName" name="fullName" defaultValue={initial.fullName} required />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.[0]}>
          <Input id="email" name="email" type="email" defaultValue={initial.email} required />
        </Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone?.[0]}>
          <Input id="phone" name="phone" inputMode="tel" defaultValue={initial.phone} required />
        </Field>
        <Field label="Course" htmlFor="course" error={errors.course?.[0]}>
          <Select id="course" name="course" defaultValue={initial.course} required>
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
          <Select
            id="educationLevel"
            name="educationLevel"
            defaultValue={initial.educationLevel}
            required
          >
            {educationLevels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <fieldset className="rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-medium text-slate-600">
          Replace files (optional)
        </legend>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field
            label="Profile photo"
            htmlFor="profilePhoto"
            error={errors.profilePhoto?.[0]}
            hint="Leave empty to keep current"
          >
            {previewSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc}
                alt="Profile photo preview"
                className="mb-2 h-24 w-24 rounded-lg border border-slate-200 object-cover"
              />
            ) : null}
            <input
              id="profilePhoto"
              name="profilePhoto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPhotoChange}
              className="text-sm"
            />
          </Field>
          <Field
            label="Payment slip"
            htmlFor="paymentSlip"
            error={errors.paymentSlip?.[0]}
            hint={documentNames.paymentSlip ?? "Leave empty to keep current"}
          >
            <input
              id="paymentSlip"
              name="paymentSlip"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="text-sm"
            />
          </Field>
          <Field
            label="Student ID"
            htmlFor="studentId"
            error={errors.studentId?.[0]}
            hint={documentNames.studentId ?? "Leave empty to keep current"}
          >
            <input
              id="studentId"
              name="studentId"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="text-sm"
            />
          </Field>
        </div>
      </fieldset>

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save changes"}
        </Button>
        <ButtonLink href="/enrollment" variant="secondary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
