import type { Metadata } from "next";
import Link from "next/link";
import { NotificationBadges } from "@/components/admin/NotificationBadges";
import { ResendButton, StatusSelect } from "@/components/admin/EnquiryControls";
import { formatDateTimeIST } from "@/lib/utils";
import { listEnquiries } from "@/server/admin-queries";

export const metadata: Metadata = { title: "Enquiries" };

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const sp = await searchParams;
  const { enquiries, total, page, pageSize } = await listEnquiries({ q: sp.q?.trim().slice(0, 80), status: sp.status, page: Number(sp.page) || 1 });
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => `/admin/enquiries?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.status ? { status: sp.status } : {}), page: String(p) })}`;

  return (
    <>
      <h1 className="mb-8 text-5xl">Enquiries</h1>
      <form className="mb-6 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Search name, mobile, product or ID" aria-label="Search enquiries" className="field max-w-sm" />
        <select name="status" defaultValue={sp.status ?? ""} aria-label="Filter by status" className="field w-44">
          <option value="">All statuses</option>
          {["NEW", "CONTACTED", "CONVERTED", "CLOSED"].map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}
        </select>
        <button className="btn btn-dark">Search</button>
        {(sp.q || sp.status) && <Link href="/admin/enquiries" className="btn btn-line">Clear</Link>}
      </form>

      {enquiries.length === 0 ? <p className="text-muted">{sp.q || sp.status ? "No enquiries match those filters." : "No enquiries yet. They will appear here when customers tap Interested."}</p> : (
        <div className="overflow-x-auto border border-sand-200">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-sand-100"><tr><th className="p-3">Enquiry</th><th className="p-3">Customer</th><th className="p-3">Product</th><th className="p-3">Notifications</th><th className="p-3">Status</th></tr></thead>
            <tbody>{enquiries.map((e) => {
              const failed = e.notifications.some((n) => n.deliveryStatus === "FAILED") || e.notifications.length < 2;
              return (
                <tr key={e.id} className="border-t border-sand-200 align-top">
                  <td className="p-3"><p className="font-mono text-xs">{e.id}</p><p className="mt-1 whitespace-nowrap text-muted">{formatDateTimeIST(e.createdAt)}</p></td>
                  <td className="p-3"><p className="font-semibold">{e.customerName}</p><a href={`tel:${e.customerMobile}`} className="text-accent hover:underline">{e.customerMobile}</a></td>
                  <td className="p-3">{e.productName}</td>
                  <td className="p-3"><NotificationBadges logs={e.notifications} />{failed && <ResendButton id={e.id} />}</td>
                  <td className="p-3"><StatusSelect id={e.id} status={e.enquiryStatus} /></td>
                </tr>);
            })}</tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center gap-4 text-sm">
          {page > 1 && <Link href={href(page - 1)} className="underline">Previous</Link>}
          <span className="text-muted">Page {page} of {pages}</span>
          {page < pages && <Link href={href(page + 1)} className="underline">Next</Link>}
        </nav>
      )}
    </>
  );
}
