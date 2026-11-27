"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STATUSES = ["NEW", "CONTACTED", "CONVERTED", "CLOSED"] as const;
const label = (s: string) => s[0] + s.slice(1).toLowerCase();

export function StatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  async function change(next: string) {
    const prev = value;
    setValue(next);
    setBusy(true);
    const res = await fetch(`/api/admin/enquiries/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: next }) }).catch(() => null);
    if (!res?.ok) { setValue(prev); window.alert("Could not update status."); }
    setBusy(false);
    router.refresh();
  }
  return (
    <select aria-label="Enquiry status" value={value} disabled={busy} onChange={(e) => change(e.target.value)} className="field w-36 py-1.5 text-sm">
      {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
    </select>
  );
}

export function ResendButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function resend() {
    setBusy(true);
    const res = await fetch(`/api/admin/enquiries/${id}/notify`, { method: "POST" }).catch(() => null);
    if (!res?.ok) window.alert("Could not retry notifications.");
    setBusy(false);
    router.refresh();
  }
  return <button onClick={resend} disabled={busy} className="mt-1 text-xs underline hover:text-accent disabled:opacity-50">{busy ? "Retrying…" : "Retry failed"}</button>;
}
