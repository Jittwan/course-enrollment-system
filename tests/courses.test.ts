import { describe, expect, it } from "vitest";

import { SubmissionStatus } from "@/app/generated/prisma/enums";
import {
  COURSE_IDS,
  EDUCATION_LEVEL_IDS,
  courseLabel,
  educationLevelLabel,
  statusLabel,
} from "@/lib/courses";

describe("course / level / status labels", () => {
  it("returns human labels for known course ids", () => {
    expect(courseLabel(COURSE_IDS[0])).not.toBe(COURSE_IDS[0]);
    expect(courseLabel("react-nextjs")).toBe("React & Next.js");
  });

  it("falls back to the id for unknown courses", () => {
    expect(courseLabel("nope")).toBe("nope");
  });

  it("returns labels for education levels", () => {
    expect(educationLevelLabel(EDUCATION_LEVEL_IDS[0])).not.toBe(
      EDUCATION_LEVEL_IDS[0],
    );
  });

  it("labels every submission status", () => {
    expect(statusLabel(SubmissionStatus.PENDING)).toBe("Pending review");
    expect(statusLabel(SubmissionStatus.APPROVED)).toBe("Approved");
    expect(statusLabel(SubmissionStatus.REJECTED)).toBe("Rejected");
  });
});
