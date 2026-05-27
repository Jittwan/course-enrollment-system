"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui";

/** Posts to a logout endpoint then navigates away. */
export function LogoutButton({
  endpoint,
  redirectTo,
  label = "Log out",
}: {
  endpoint: string;
  redirectTo: string;
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await fetch(endpoint, { method: "POST" });
      router.push(redirectTo);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="secondary" onClick={logout} disabled={busy}>
      {busy ? "Logging out…" : label}
    </Button>
  );
}
