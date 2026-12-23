"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleLogout() {
    setSaving(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={saving}
      className="h-12 rounded-full border border-white/15 px-8 text-sm font-medium text-white transition-colors hover:border-white/40 disabled:opacity-50"
    >
      {saving ? "Signing out…" : "Sign out"}
    </button>
  );
}
