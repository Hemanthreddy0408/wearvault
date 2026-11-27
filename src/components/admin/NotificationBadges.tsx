import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  SENT: "bg-accent-tint text-accent-dark",
  FAILED: "bg-danger/15 text-danger",
  PENDING: "bg-sand-200 text-charcoal-700",
  SKIPPED: "bg-sand-200 text-charcoal-700",
};

export function NotificationBadges({ logs }: { logs: { notificationType: string; deliveryStatus: string; providerResponse?: string | null }[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {(["EMAIL", "SMS"] as const).map((t) => {
        const log = logs.find((l) => l.notificationType === t);
        const status = log?.deliveryStatus ?? "PENDING";
        return <span key={t} title={log?.providerResponse ?? "Not attempted yet"} className={cn("px-2 py-0.5 text-xs font-semibold", tone[status])}>{t === "EMAIL" ? "Email" : "SMS"}: {status.toLowerCase()}</span>;
      })}
    </div>
  );
}
