import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdminSession())) redirect("/admin/login"); // second check besides middleware
  return (
    <>
      <AdminNav />
      <main className="container-page py-10">{children}</main>
    </>
  );
}
