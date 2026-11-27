"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) }).catch(() => null);
    if (res?.ok) { router.replace("/admin"); router.refresh(); return; }
    setError(res ? ((await res.json().catch(() => ({}))).error ?? "Could not sign in") : "Could not reach the server");
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div><label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label><input id="email" name="email" type="email" autoComplete="username" required className="field" /></div>
      <div><label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className="field" /></div>
      {error && <p role="alert" className="border-l-4 border-danger bg-danger/10 px-3 py-2 text-sm">{error}</p>}
      <button disabled={busy} className="btn btn-dark w-full">{busy ? <Loader2 size={18} className="animate-spin" /> : "Sign in"}</button>
    </form>
  );
}
