/**
 * Course catalog and applicant taxonomy for the enrollment system.
 *
 * Courses and education levels are stored by their `id` (a stable string) so
 * they survive label changes. Helpers turn ids back into human labels for the
 * UI and the PDF.
 */

import { SubmissionStatus } from "@/app/generated/prisma/enums";

export type Option = { id: string; label: string };

export const COURSES: Option[] = [
  { id: "web-fundamentals", label: "Web Development Fundamentals" },
  { id: "react-nextjs", label: "React & Next.js" },
  { id: "nodejs-backend", label: "Node.js Backend Engineering" },
  { id: "data-science", label: "Data Science with Python" },
  { id: "ui-ux-design", label: "UI/UX Design" },
  { id: "devops-cloud", label: "DevOps & Cloud" },
];

export const EDUCATION_LEVELS: Option[] = [
  { id: "high-school", label: "High School" },
  { id: "vocational", label: "Vocational Certificate" },
  { id: "bachelor", label: "Bachelor's Degree" },
  { id: "master", label: "Master's Degree" },
  { id: "doctorate", label: "Doctorate" },
  { id: "other", label: "Other" },
];

export const COURSE_IDS = COURSES.map((c) => c.id) as [string, ...string[]];
export const EDUCATION_LEVEL_IDS = EDUCATION_LEVELS.map((l) => l.id) as [
  string,
  ...string[],
];

export function courseLabel(id: string): string {
  return COURSES.find((c) => c.id === id)?.label ?? id;
}

export function educationLevelLabel(id: string): string {
  return EDUCATION_LEVELS.find((l) => l.id === id)?.label ?? id;
}

export const STATUS_LABELS: Record<SubmissionStatus, string> = {
  [SubmissionStatus.PENDING]: "Pending review",
  [SubmissionStatus.APPROVED]: "Approved",
  [SubmissionStatus.REJECTED]: "Rejected",
};

export function statusLabel(status: SubmissionStatus): string {
  return STATUS_LABELS[status] ?? status;
}
