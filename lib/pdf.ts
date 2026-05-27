import PDFDocument from "pdfkit";

/**
 * Builds the enrollment-confirmation PDF (returned as a Buffer so it can be
 * streamed from a Route Handler). The applicant's profile photo is embedded
 * when available. pdfkit only understands JPEG/PNG, so other formats (e.g.
 * webp) are skipped gracefully rather than crashing the download.
 */

export interface PdfPhoto {
  buffer: Buffer;
  mimeType: string;
}

export interface ConfirmationPdfData {
  appName: string;
  referenceCode: string;
  statusLabel: string;
  fullName: string;
  email: string;
  phone: string;
  courseLabel: string;
  educationLevelLabel: string;
  submittedAt: Date;
  reviewedAt?: string;
  adminNote?: string;
  photo?: PdfPhoto | null;
}

const EMBEDDABLE_IMAGE_TYPES = ["image/jpeg", "image/png"];

function fieldRow(
  doc: PDFKit.PDFDocument,
  label: string,
  value: string,
): void {
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#555").text(label);
  doc.font("Helvetica").fontSize(13).fillColor("#111").text(value || "-");
  doc.moveDown(0.6);
}

export function buildConfirmationPdf(
  data: ConfirmationPdfData,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Header
      doc
        .font("Helvetica-Bold")
        .fontSize(20)
        .fillColor("#111")
        .text(data.appName);
      doc
        .font("Helvetica")
        .fontSize(13)
        .fillColor("#444")
        .text("Enrollment Confirmation");
      doc
        .moveTo(50, doc.y + 6)
        .lineTo(545, doc.y + 6)
        .strokeColor("#ddd")
        .stroke();
      doc.moveDown(1.2);

      // Profile photo (top-right) + reference code
      const topY = doc.y;
      if (data.photo && EMBEDDABLE_IMAGE_TYPES.includes(data.photo.mimeType)) {
        try {
          doc.image(data.photo.buffer, 415, topY, {
            fit: [130, 130],
            align: "right",
          });
        } catch {
          // Unsupported/corrupt image — skip silently.
        }
      }

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#555")
        .text("Reference Code");
      doc
        .font("Helvetica-Bold")
        .fontSize(22)
        .fillColor("#1d4ed8")
        .text(data.referenceCode);
      doc.moveDown(0.4);
      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .fillColor("#111")
        .text(`Status: ${data.statusLabel}`);
      doc.moveDown(1.2);

      // Applicant details
      fieldRow(doc, "Full Name", data.fullName);
      fieldRow(doc, "Email", data.email);
      fieldRow(doc, "Phone", data.phone);
      fieldRow(doc, "Course", data.courseLabel);
      fieldRow(doc, "Education Level", data.educationLevelLabel);
      fieldRow(doc, "Submitted At", data.submittedAt.toUTCString());
      if (data.reviewedAt) {
        fieldRow(doc, "Reviewed At", data.reviewedAt);
      }
      if (data.adminNote) {
        fieldRow(doc, "Admin Note", data.adminNote);
      }

      doc.moveDown(1);
      doc
        .font("Helvetica-Oblique")
        .fontSize(9)
        .fillColor("#888")
        .text(
          "This document was generated automatically. Keep your reference code and password to access your enrollment.",
          { align: "left" },
        );

      doc.end();
    } catch (err) {
      reject(err as Error);
    }
  });
}
