import Link from "next/link";
import { formatDateTimeIST } from "@/lib/utils";
import { dashboardStats } from "@/server/admin-queries";
import { NotificationBadges } from "@/components/admin/NotificationBadges";

export default async function DashboardPage() {
  const s = await dashboardStats();
  const stats = [
    { label: "Total products", value: s.totalProducts },
    { label: "Available", value: s.availableProducts },
    { label: "Unavailable", value: s.unavailableProducts },
    { label: "Total enquiries", value: s.totalEnquiries },
    { label: "New enquiries", value: s.newEnquiries },
  ];
  return (
    <>
      <h1 className="mb-8 text-5xl">Dashboard</h1>
      <dl className="grid grid-cols-2 gap-px border border-sand-200 bg-sand-200 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((x) => <div key={x.label} className="bg-paper p-5"><dt className="text-sm text-muted">{x.label}</dt><dd className="mt-1 font-display text-5xl">{x.value}</dd></div>)}
      </dl>

      <div className="mt-12 mb-4 flex items-end justify-between"><h2 className="text-3xl">Recent enquiries</h2><Link href="/admin/enquiries" className="text-sm underline underline-offset-4 hover:text-accent">View all</Link></div>
      {s.recent.length === 0 ? <p className="text-muted">No enquiries yet.</p> : (
        <div className="overflow-x-auto border border-sand-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-sand-100"><tr><th className="p-3">Customer</th><th className="p-3">Product</th><th className="p-3">Received</th><th className="p-3">Status</th><th className="p-3">Email / SMS</th></tr></thead>
            <tbody>{s.recent.map((e) => (
              <tr key={e.id} className="border-t border-sand-200">
                <td className="p-3"><p className="font-semibold">{e.customerName}</p><a href={`tel:${e.customerMobile}`} className="text-muted hover:text-accent">{e.customerMobile}</a></td>
                <td className="p-3">{e.productName}</td><td className="p-3 whitespace-nowrap">{formatDateTimeIST(e.createdAt)}</td>
                <td className="p-3">{e.enquiryStatus.charAt(0) + e.enquiryStatus.slice(1).toLowerCase()}</td>
                <td className="p-3"><NotificationBadges logs={e.notifications} /></td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
