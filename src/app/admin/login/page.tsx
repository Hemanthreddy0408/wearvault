import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/auth";
import { store } from "@/config/store";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return (
    <div className="grid min-h-svh place-items-center px-5">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-5xl">{store.name}</h1>
        <p className="mb-8 text-muted">Store admin</p>
        <LoginForm />
      </div>
    </div>
  );
}
