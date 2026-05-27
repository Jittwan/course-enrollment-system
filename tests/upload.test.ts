import { describe, expect, it } from "vitest";

import { DocumentType } from "@/app/generated/prisma/enums";
import {
  PHOTO_MAX_BYTES,
  DOCUMENT_MAX_BYTES,
} from "@/lib/config";
import {
  buildStoragePath,
  extensionForMime,
  validateUpload,
} from "@/lib/upload";

describe("validateUpload", () => {
  it("accepts a valid profile photo", () => {
    expect(
      validateUpload(DocumentType.PROFILE_PHOTO, {
        type: "image/jpeg",
        size: 1024,
        name: "me.jpg",
      }),
    ).toBeNull();
  });

  it("rejects a missing/empty file as required", () => {
    expect(
      validateUpload(DocumentType.PROFILE_PHOTO, {
        type: "",
        size: 0,
        name: "",
      }),
    ).toMatch(/required/i);
  });

  it("rejects a PDF as a profile photo (wrong mime)", () => {
    expect(
      validateUpload(DocumentType.PROFILE_PHOTO, {
        type: "application/pdf",
        size: 1024,
        name: "scan.pdf",
      }),
    ).toMatch(/must be one of/i);
  });

  it("accepts a PDF as a payment slip", () => {
    expect(
      validateUpload(DocumentType.PAYMENT_SLIP, {
        type: "application/pdf",
        size: 1024,
        name: "slip.pdf",
      }),
    ).toBeNull();
  });

  it("rejects an oversized photo", () => {
    expect(
      validateUpload(DocumentType.PROFILE_PHOTO, {
        type: "image/png",
        size: PHOTO_MAX_BYTES + 1,
        name: "huge.png",
      }),
    ).toMatch(/smaller than/i);
  });

  it("rejects an oversized document", () => {
    expect(
      validateUpload(DocumentType.STUDENT_ID, {
        type: "image/png",
        size: DOCUMENT_MAX_BYTES + 1,
        name: "huge.png",
      }),
    ).toMatch(/smaller than/i);
  });
});

describe("storage path + extension helpers", () => {
  it("maps mime types to extensions", () => {
    expect(extensionForMime("image/jpeg")).toBe("jpg");
    expect(extensionForMime("application/pdf")).toBe("pdf");
    expect(extensionForMime("application/x-unknown")).toBe("bin");
  });

  it("namespaces storage paths by submission id and type", () => {
    const path = buildStoragePath("sub_42", DocumentType.PROFILE_PHOTO, "image/png");
    expect(path).toMatch(/^sub_42\/profile-photo-\d+\.png$/);
  });
});
