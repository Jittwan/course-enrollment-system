"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { SubmissionStatus } from "@/app/generated/prisma/enums";
import { Alert, Button } from "@/components/ui";

export function ReviewActions({
  submissionId,
  currentNote,
}: {
  submissionId: string;
  currentNote?: string;
}) {
  const router = useRouter();
  const [note, setNote] = useState(currentNote ?? "");
  const [busy, setBusy] = useState<SubmissionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function review(status: SubmissionStatus) {
    setError(null);
    setBusy(status);
    try {
      const res = await fetch(
        `/api/admin/enrollments/${submissionId}/status`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, note: note.trim() || undefined }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not update status");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <label htmlFor="note" className="text-sm font-medium text-slate-700">
        Note (shown to applicant on rejection)
      </label>
      <textarea
        id="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        maxLength={500}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        placeholder="Optional note / reason"
      />
      <div className="flex gap-3">
        <Button
          variant="success"
          disabled={busy !== null}
          onClick={() => review(SubmissionStatus.APPROVED)}
        >
          {busy === SubmissionStatus.APPROVED ? "Approving…" : "Approve"}
        </Button>
        <Button
          variant="danger"
          disabled={busy !== null}
          onClick={() => review(SubmissionStatus.REJECTED)}
        >
          {busy === SubmissionStatus.REJECTED ? "Rejecting…" : "Reject"}
        </Button>
      </div>
    </div>
  );
}
